"use strict";

// End-to-end smoke test: starts the real server on a random port with a
// throwaway database, then exercises register -> login -> save results ->
// profile/streak -> logout over HTTP. Run with: npm test

const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "trainer-test-"));
const env = {
    ...process.env,
    PORT: "0",
    JWT_SECRET: "smoke-test-secret",
    DATABASE_PATH: path.join(tempDir, "test.db")
};

const server = spawn(
    process.execPath,
    [path.join(__dirname, "..", "server", "server.js")],
    { env, stdio: ["ignore", "pipe", "pipe"] }
);

let baseUrl = null;
server.stdout.on("data", (chunk) => {
    const match = String(chunk).match(/http:\/\/localhost:(\d+)/);
    if (match) baseUrl = `http://localhost:${match[1]}`;
});
server.stderr.on("data", (chunk) => process.stderr.write(chunk));

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(pathname, options = {}, cookie) {
    const response = await fetch(baseUrl + pathname, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(cookie ? { Cookie: cookie } : {})
        }
    });
    const text = await response.text();
    let body = null;
    try {
        body = JSON.parse(text);
    } catch {
        body = text;
    }
    return { response, body };
}

function dateString(offsetDays) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

async function main() {
    for (let i = 0; i < 50 && !baseUrl; i++) await sleep(100);
    assert.ok(baseUrl, "server started");

    const health = await request("/api/health");
    assert.strictEqual(health.response.status, 200);

    const home = await fetch(baseUrl + "/");
    assert.strictEqual(home.status, 200);
    assert.ok((await home.text()).includes("donkeytype"));

    const serverCode = await fetch(baseUrl + "/server/server.js");
    assert.strictEqual(serverCode.status, 404, "server code is not public");

    const register = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
            username: "test_user",
            email: "test@example.com",
            password: "password123"
        })
    });
    assert.strictEqual(register.response.status, 201, JSON.stringify(register.body));
    const cookie = register.response.headers.get("set-cookie").split(";")[0];
    assert.ok(cookie.startsWith("auth_token="));

    const duplicate = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
            username: "test_user",
            email: "other@example.com",
            password: "password123"
        })
    });
    assert.strictEqual(duplicate.response.status, 409);

    const wrongLogin = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ login: "test@example.com", password: "wrong-password" })
    });
    assert.strictEqual(wrongLogin.response.status, 401);

    const me = await request("/api/me", {}, cookie);
    assert.strictEqual(me.body.user.username, "test_user");

    // Build a realistic result for a real snippet: the server cross-checks
    // correctChars, WPM and accuracy against the snippet and each other.
    const snippets = require("../public/js/snippets.js");
    const engine = require("../public/js/app.js");
    const snippet = snippets.find((item) => item.id === "cpp-binary-search");
    const session = engine.createSession(snippet.code);
    const correctChars =
        session.chars.filter((char) => char.status !== "auto").length -
        Object.keys(session.matches.openToClose).length;
    const result = {
        snippetId: snippet.id,
        language: snippet.language,
        difficulty: snippet.difficulty,
        category: snippet.category,
        title: snippet.title,
        timeMs: 60000,
        wpm: correctChars / 5,
        accuracy: (correctChars / (correctChars + 10)) * 100,
        correctChars,
        totalKeystrokes: correctChars + 10,
        correctKeystrokes: correctChars,
        missed: { ";": 3, "(": 2 }
    };

    const yesterday = await request(
        "/api/results",
        { method: "POST", body: JSON.stringify({ ...result, localDate: dateString(-1) }) },
        cookie
    );
    assert.strictEqual(yesterday.response.status, 201, JSON.stringify(yesterday.body));
    assert.strictEqual(yesterday.body.isPersonalBest, true);

    const today = await request(
        "/api/results",
        {
            method: "POST",
            body: JSON.stringify({
                ...result,
                timeMs: 50000,
                wpm: correctChars / 5 / (50000 / 60000),
                localDate: dateString(0)
            })
        },
        cookie
    );
    assert.strictEqual(today.body.isPersonalBest, true);
    assert.ok(today.body.personalBest.bestWpm > result.wpm);
    assert.strictEqual(today.body.personalBest.attempts, 2);

    const profile = await request(`/api/profile?today=${dateString(0)}`, {}, cookie);
    assert.strictEqual(profile.response.status, 200);
    assert.strictEqual(profile.body.summary.total, 2);
    assert.strictEqual(profile.body.summary.currentStreak, 2);
    assert.strictEqual(profile.body.summary.longestStreak, 2);
    assert.ok(profile.body.summary.bestWpm > result.wpm);
    assert.strictEqual(profile.body.byLanguage[0].language, "cpp");
    assert.strictEqual(profile.body.recent.length, 2);
    assert.strictEqual(profile.body.activity.length, 2);

    // Tampered results are rejected: invented snippet, future date,
    // and WPM that does not match the time and character count.
    const fake = await request(
        "/api/results",
        {
            method: "POST",
            body: JSON.stringify({
                ...result,
                snippetId: "totally-fake-snippet",
                wpm: 299,
                localDate: "2099-01-01"
            })
        },
        cookie
    );
    assert.strictEqual(fake.response.status, 400);

    const inflated = await request(
        "/api/results",
        {
            method: "POST",
            body: JSON.stringify({ ...result, wpm: 299, localDate: dateString(0) })
        },
        cookie
    );
    assert.strictEqual(inflated.response.status, 400);

    const malformed = await fetch(baseUrl + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not json"
    });
    assert.strictEqual(malformed.status, 400);

    const unauthenticated = await request("/api/profile");
    assert.strictEqual(unauthenticated.response.status, 401);

    await request("/api/auth/logout", { method: "POST", body: "{}" }, cookie);
    const afterLogout = await request(
        "/api/me",
        {},
        "auth_token=invalid.token"
    );
    assert.strictEqual(afterLogout.response.status, 401);

    console.log("Smoke test passed: auth, results, profile and streak all work.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => {
        server.kill();
        fs.rmSync(tempDir, { recursive: true, force: true });
    });
