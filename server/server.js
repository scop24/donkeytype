"use strict";

const path = require("path");
const express = require("express");
const db = require("./db");
const auth = require("./auth");
const snippets = require("../public/js/snippets.js");
const engine = require("../public/js/app.js");

const snippetById = new Map(snippets.map((snippet) => [snippet.id, snippet]));

const app = express();
const projectRoot = path.join(__dirname, "..");

app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "same-origin");
    next();
});

// Serve only the frontend. Server code, the database and .env stay private.
app.get("/", (req, res) => {
    res.sendFile(path.join(projectRoot, "public", "index.html"));
});
app.use("/css", express.static(path.join(projectRoot, "public", "css")));
app.use("/js", express.static(path.join(projectRoot, "public", "js")));

function fail(res, status, message) {
    return res.status(status).json({ error: message });
}

// Simple in-memory rate limit for auth attempts: 30 per 15 minutes per IP.
const authAttempts = new Map();
function rateLimitAuth(req, res, next) {
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const attempts = (authAttempts.get(req.ip) || []).filter(
        (time) => now - time < windowMs
    );
    if (attempts.length >= 30) {
        return fail(res, 429, "Too many attempts. Try again in a few minutes.");
    }
    attempts.push(now);
    authAttempts.set(req.ip, attempts);
    if (authAttempts.size > 10000) {
        for (const [ip, times] of authAttempts) {
            if (times.every((time) => now - time >= windowMs)) {
                authAttempts.delete(ip);
            }
        }
    }
    next();
}

async function requireAuth(req, res, next) {
    try {
        const token = auth.parseCookies(req).auth_token;
        const payload = auth.verifyToken(token);
        if (!payload) {
            return fail(res, 401, "Please log in first.");
        }
        const user = await db.findUserById(payload.sub);
        if (!user) {
            return fail(res, 401, "Please log in first.");
        }
        req.user = user;
        return next();
    } catch (error) {
        return next(error);
    }
}

function validDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime());
}

app.get("/api/health", (req, res) => {
    // Booleans only — never environment values.
    res.json({
        ok: true,
        database: db.usingTurso ? "turso" : "local-file",
        tursoConfigured: db.tursoConfigured,
        databaseConfigError: db.databaseConfigError,
        jwtSecretConfigured: auth.secretConfigured
    });
});

app.post("/api/auth/register", rateLimitAuth, async (req, res, next) => {
    const { username, email, password } = req.body || {};
    if (
        typeof username !== "string" ||
        !/^[A-Za-z0-9_]{3,30}$/.test(username)
    ) {
        return fail(
            res,
            400,
            "Username must be 3-30 letters, numbers or underscores."
        );
    }
    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254
    ) {
        return fail(res, 400, "Enter a valid email address.");
    }
    if (
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 128
    ) {
        return fail(res, 400, "Password must be at least 8 characters.");
    }

    try {
        const user = await db.createUser(
            username,
            email.toLowerCase(),
            auth.hashPassword(password)
        );
        auth.setAuthCookie(res, auth.signToken(user));
        return res.status(201).json({ user: db.publicUser(user) });
    } catch (error) {
        if (String(error.message).includes("UNIQUE")) {
            return fail(res, 409, "That username or email is already taken.");
        }
        return next(error);
    }
});

const dummyPasswordHash = auth.hashPassword("dummy-password-for-timing");

app.post("/api/auth/login", rateLimitAuth, async (req, res, next) => {
    const { login, password } = req.body || {};
    if (typeof login !== "string" || typeof password !== "string") {
        return fail(res, 400, "Enter your email or username and password.");
    }
    let user;
    try {
        user = await db.findUserByLogin(login.trim());
    } catch (error) {
        return next(error);
    }
    const passwordOk = auth.verifyPassword(
        password,
        user ? user.password_hash : dummyPasswordHash
    );
    if (!user || !passwordOk) {
        return fail(res, 401, "Wrong email/username or password.");
    }
    auth.setAuthCookie(res, auth.signToken(user));
    return res.json({ user: db.publicUser(user) });
});

app.post("/api/auth/logout", (req, res) => {
    auth.clearAuthCookie(res);
    res.json({ ok: true });
});

app.get("/api/me", requireAuth, (req, res) => {
    res.json({ user: db.publicUser(req.user) });
});

app.post("/api/results", requireAuth, async (req, res, next) => {
    const body = req.body || {};
    const languages = ["cpp", "java", "python"];
    const difficulties = ["beginner", "intermediate", "hard"];

    if (!languages.includes(body.language)) {
        return fail(res, 400, "Unknown language.");
    }
    if (!difficulties.includes(body.difficulty)) {
        return fail(res, 400, "Unknown difficulty.");
    }
    if (
        typeof body.snippetId !== "string" ||
        !/^[a-z0-9-]{1,80}$/.test(body.snippetId)
    ) {
        return fail(res, 400, "Unknown snippet.");
    }
    if (!validDateString(body.localDate)) {
        return fail(res, 400, "Invalid date.");
    }
    const snippet = snippetById.get(body.snippetId);
    if (
        !snippet ||
        snippet.language !== body.language ||
        snippet.difficulty !== body.difficulty
    ) {
        return fail(res, 400, "Unknown snippet.");
    }
    // Results are saved right after finishing, so the user's local date
    // must be close to today (small window for timezone differences).
    const dayMs = 24 * 60 * 60 * 1000;
    const resultDay = Date.parse(`${body.localDate}T00:00:00Z`);
    const todayUtc = Math.floor(Date.now() / dayMs) * dayMs;
    if (resultDay < todayUtc - 2 * dayMs || resultDay > todayUtc + dayMs) {
        return fail(res, 400, "Invalid date.");
    }

    const numbers = {
        timeMs: [body.timeMs, 100, 60 * 60 * 1000],
        wpm: [body.wpm, 0, 300],
        accuracy: [body.accuracy, 0, 100],
        correctChars: [body.correctChars, 1, 10000],
        totalKeystrokes: [body.totalKeystrokes, 1, 20000],
        correctKeystrokes: [body.correctKeystrokes, 0, 20000]
    };
    for (const [name, [value, min, max]] of Object.entries(numbers)) {
        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < min ||
            value > max
        ) {
            return fail(res, 400, `Invalid ${name}.`);
        }
    }
    if (body.correctKeystrokes > body.totalKeystrokes) {
        return fail(res, 400, "Invalid keystroke counts.");
    }

    // Cross-check the reported stats against each other and the snippet,
    // so a tampered request cannot invent a 299 WPM personal best.
    const session = engine.createSession(snippet.code);
    const expectedCorrectChars =
        session.chars.filter((char) => char.status !== "auto").length -
        Object.keys(session.matches.openToClose).length;
    if (Math.round(body.correctChars) !== expectedCorrectChars) {
        return fail(res, 400, "Result does not match the snippet.");
    }
    if (body.correctKeystrokes < expectedCorrectChars) {
        return fail(res, 400, "Invalid keystroke counts.");
    }
    const expectedWpm = body.correctChars / 5 / (body.timeMs / 60000);
    if (Math.abs(body.wpm - expectedWpm) > Math.max(1, expectedWpm * 0.02)) {
        return fail(res, 400, "WPM does not match the result.");
    }
    const expectedAccuracy =
        (body.correctKeystrokes / body.totalKeystrokes) * 100;
    if (Math.abs(body.accuracy - expectedAccuracy) > 0.6) {
        return fail(res, 400, "Accuracy does not match the result.");
    }

    const missed = {};
    if (body.missed && typeof body.missed === "object") {
        for (const [char, count] of Object.entries(body.missed).slice(0, 50)) {
            if (
                char.length === 1 &&
                Number.isInteger(count) &&
                count > 0 &&
                count <= 10000
            ) {
                missed[char] = count;
            }
        }
    }

    let saved;
    try {
        saved = await db.insertResult(req.user.id, {
        snippetId: body.snippetId,
        language: body.language,
        difficulty: body.difficulty,
        category: snippet.category,
        title: snippet.title,
        timeMs: Math.round(body.timeMs),
        wpm: body.wpm,
        accuracy: body.accuracy,
        correctChars: Math.round(body.correctChars),
        totalKeystrokes: Math.round(body.totalKeystrokes),
        correctKeystrokes: Math.round(body.correctKeystrokes),
            missed,
            localDate: body.localDate
        });
    } catch (error) {
        return next(error);
    }

    return res.status(201).json(saved);
});

app.get("/api/profile", requireAuth, async (req, res, next) => {
    try {
        const today = validDateString(req.query.today)
            ? req.query.today
            : new Date().toISOString().slice(0, 10);
        return res.json({
            user: db.publicUser(req.user),
            ...(await db.profileData(req.user.id, today))
        });
    } catch (error) {
        return next(error);
    }
});

app.use("/api", (req, res) => fail(res, 404, "Not found."));

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed" || error instanceof SyntaxError) {
        return fail(res, 400, "Invalid JSON.");
    }
    if (error.type === "entity.too.large") {
        return fail(res, 413, "Request too large.");
    }
    console.error(error);
    return fail(res, 500, "Something went wrong on the server.");
});

if (require.main === module) {
    const port = Number(process.env.PORT) || 3000;
    const server = app.listen(port, () => {
        console.log(
            `Code Typing Trainer running at http://localhost:${server.address().port}`
        );
    });
}

module.exports = app;
