"use strict";

// Database layer over libSQL (SQLite-compatible).
// - Locally / on a server with a disk: a plain SQLite file.
// - On Vercel (serverless, no persistent disk): Turso, the hosted libSQL
//   service, selected by setting TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.

const fs = require("fs");
const path = require("path");

const projectRoot = path.join(__dirname, "..");

// Environment values are often pasted with surrounding quotes or spaces,
// and a Turso URL copied without its scheme makes createClient throw at
// startup — which on Vercel is a FUNCTION_INVOCATION_FAILED on every
// route. Normalise defensively, and never let database configuration
// crash the whole function: fall back to a temporary database and report
// the problem through /api/health instead.
function cleanEnvValue(value) {
    if (!value) return "";
    return value.trim().replace(/^["']|["']$/g, "").trim();
}

const tursoUrlRaw = cleanEnvValue(process.env.TURSO_DATABASE_URL);
const tursoAuthToken = cleanEnvValue(process.env.TURSO_AUTH_TOKEN);
const tursoConfigured = Boolean(tursoUrlRaw);

function normalizeTursoUrl(value) {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return value;
    return "libsql://" + value;
}

let usingTurso = false;
let databaseConfigError = false;

function createTursoClient() {
    // Pure-JavaScript HTTP client: no native binary to bundle, which
    // is what serverless platforms like Vercel need.
    const { createClient } = require("@libsql/client/http");
    return createClient({
        url: normalizeTursoUrl(tursoUrlRaw),
        authToken: tursoAuthToken || undefined
    });
}

function createLocalClient() {
    const { createClient } = require("@libsql/client");
    let databasePath = process.env.DATABASE_PATH
        ? path.resolve(projectRoot, process.env.DATABASE_PATH)
        : path.join(projectRoot, "data", "trainer.db");
    if (process.env.VERCEL && !process.env.DATABASE_PATH) {
        // Serverless filesystem is read-only apart from /tmp. This keeps
        // the site loading (data will not persist) until Turso is set up.
        console.error(
            "WARNING: TURSO_DATABASE_URL is not set; using a temporary " +
                "database that will not persist."
        );
        databasePath = "/tmp/trainer.db";
    }
    if (databasePath !== ":memory:") {
        try {
            fs.mkdirSync(path.dirname(databasePath), { recursive: true });
        } catch (error) {
            console.error("Could not create database directory:", error);
        }
    }
    return createClient({ url: "file:" + databasePath });
}

function createDatabaseClient() {
    if (tursoConfigured) {
        try {
            const tursoClient = createTursoClient();
            usingTurso = true;
            return tursoClient;
        } catch (error) {
            databaseConfigError = true;
            console.error(
                "WARNING: TURSO_DATABASE_URL is set but invalid (" +
                    error.message +
                    "); falling back to a temporary database. " +
                    "Fix the value in the deployment environment variables."
            );
        }
    }
    try {
        return createLocalClient();
    } catch (error) {
        databaseConfigError = true;
        console.error(
            "WARNING: local database could not be opened (" +
                error.message +
                "); using an in-memory database."
        );
        const { createClient } = require("@libsql/client");
        return createClient({ url: ":memory:" });
    }
}

const client = createDatabaseClient();

let schemaReady = null;
function ensureSchema() {
    if (!schemaReady) {
        schemaReady = client.executeMultiple(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE COLLATE NOCASE,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                snippet_id TEXT NOT NULL,
                language TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                category TEXT NOT NULL,
                title TEXT NOT NULL,
                time_ms INTEGER NOT NULL,
                wpm REAL NOT NULL,
                accuracy REAL NOT NULL,
                correct_chars INTEGER NOT NULL,
                total_keystrokes INTEGER NOT NULL,
                correct_keystrokes INTEGER NOT NULL,
                missed_json TEXT NOT NULL DEFAULT '{}',
                local_date TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE INDEX IF NOT EXISTS idx_results_user_date
                ON results(user_id, local_date);
            CREATE INDEX IF NOT EXISTS idx_results_user_snippet
                ON results(user_id, snippet_id);
        `).catch((error) => {
            // Do not cache a failure forever: a fixed environment
            // variable or a transient Turso error should recover on
            // the next request instead of failing until restart.
            schemaReady = null;
            throw error;
        });
    }
    return schemaReady;
}

async function query(sql, args) {
    await ensureSchema();
    const result = await client.execute({ sql, args: args || [] });
    return result.rows;
}

async function queryOne(sql, args) {
    const rows = await query(sql, args);
    return rows[0] || null;
}

function publicUser(row) {
    if (!row) return null;
    return {
        id: Number(row.id),
        username: row.username,
        email: row.email,
        createdAt: row.created_at
    };
}

async function createUser(username, email, passwordHash) {
    await ensureSchema();
    const result = await client.execute({
        sql: "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
        args: [username, email, passwordHash]
    });
    return findUserById(Number(result.lastInsertRowid));
}

function findUserById(id) {
    return queryOne("SELECT * FROM users WHERE id = ?", [id]);
}

function findUserByLogin(login) {
    return queryOne(
        "SELECT * FROM users WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE",
        [login, login]
    );
}

async function personalBest(userId, snippetId) {
    const row = await queryOne(
        `SELECT MAX(wpm) AS best_wpm, MIN(time_ms) AS best_time_ms,
                COUNT(*) AS attempts
         FROM results WHERE user_id = ? AND snippet_id = ?`,
        [userId, snippetId]
    );
    if (!row || Number(row.attempts) === 0) return null;
    return {
        bestWpm: row.best_wpm,
        bestTimeMs: Number(row.best_time_ms),
        attempts: Number(row.attempts)
    };
}

async function insertResult(userId, result) {
    const previousBest = await personalBest(userId, result.snippetId);
    await ensureSchema();
    const inserted = await client.execute({
        sql: `INSERT INTO results (
                user_id, snippet_id, language, difficulty, category, title,
                time_ms, wpm, accuracy, correct_chars, total_keystrokes,
                correct_keystrokes, missed_json, local_date
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
            userId,
            result.snippetId,
            result.language,
            result.difficulty,
            result.category,
            result.title,
            result.timeMs,
            result.wpm,
            result.accuracy,
            result.correctChars,
            result.totalKeystrokes,
            result.correctKeystrokes,
            JSON.stringify(result.missed || {}),
            result.localDate
        ]
    });
    return {
        id: Number(inserted.lastInsertRowid),
        isPersonalBest: !previousBest || result.wpm > previousBest.bestWpm,
        personalBest: await personalBest(userId, result.snippetId)
    };
}

function dateToDayNumber(dateString) {
    const parts = dateString.split("-").map(Number);
    return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
}

// dates: array of YYYY-MM-DD strings (may repeat). today: YYYY-MM-DD in the
// user's own timezone, sent by the browser so streaks follow their midnight.
function computeStreaks(dates, today) {
    const days = new Set(dates.map(dateToDayNumber));
    if (days.size === 0) {
        return { currentStreak: 0, longestStreak: 0, activeDays: 0 };
    }

    let longest = 0;
    for (const day of days) {
        if (!days.has(day - 1)) {
            let length = 1;
            while (days.has(day + length)) length++;
            longest = Math.max(longest, length);
        }
    }

    const todayNumber = dateToDayNumber(today);
    let cursor = days.has(todayNumber) ? todayNumber : todayNumber - 1;
    let current = 0;
    while (days.has(cursor)) {
        current++;
        cursor--;
    }

    return {
        currentStreak: current,
        longestStreak: longest,
        activeDays: days.size
    };
}

async function profileData(userId, today) {
    const summary = await queryOne(
        `SELECT COUNT(*) AS total,
                COALESCE(MAX(wpm), 0) AS best_wpm,
                COALESCE(AVG(wpm), 0) AS avg_wpm,
                COALESCE(AVG(accuracy), 0) AS avg_accuracy,
                COALESCE(SUM(time_ms), 0) AS total_time_ms
         FROM results WHERE user_id = ?`,
        [userId]
    );

    const byLanguage = (
        await query(
            `SELECT language, COUNT(*) AS total,
                    MAX(wpm) AS best_wpm, AVG(wpm) AS avg_wpm,
                    AVG(accuracy) AS avg_accuracy
             FROM results WHERE user_id = ?
             GROUP BY language ORDER BY total DESC`,
            [userId]
        )
    ).map((row) => ({
        language: row.language,
        total: Number(row.total),
        bestWpm: row.best_wpm,
        avgWpm: row.avg_wpm,
        avgAccuracy: row.avg_accuracy
    }));

    const activity = (
        await query(
            `SELECT local_date AS date, COUNT(*) AS count
             FROM results
             WHERE user_id = ? AND local_date >= date(?, '-364 days')
             GROUP BY local_date ORDER BY local_date`,
            [userId, today]
        )
    ).map((row) => ({ date: row.date, count: Number(row.count) }));

    const allDates = (
        await query("SELECT local_date FROM results WHERE user_id = ?", [
            userId
        ])
    ).map((row) => row.local_date);

    const recent = (
        await query(
            `SELECT snippet_id, language, difficulty, category, title,
                    time_ms, wpm, accuracy, local_date, created_at
             FROM results WHERE user_id = ?
             ORDER BY id DESC LIMIT 20`,
            [userId]
        )
    ).map((row) => ({
        snippetId: row.snippet_id,
        language: row.language,
        difficulty: row.difficulty,
        category: row.category,
        title: row.title,
        timeMs: Number(row.time_ms),
        wpm: row.wpm,
        accuracy: row.accuracy,
        localDate: row.local_date,
        createdAt: row.created_at
    }));

    return {
        summary: {
            total: Number(summary.total),
            bestWpm: summary.best_wpm,
            avgWpm: summary.avg_wpm,
            avgAccuracy: summary.avg_accuracy,
            totalTimeMs: Number(summary.total_time_ms),
            ...computeStreaks(allDates, today)
        },
        byLanguage,
        activity,
        recent
    };
}

module.exports = {
    client,
    usingTurso,
    tursoConfigured,
    databaseConfigError,
    publicUser,
    createUser,
    findUserById,
    findUserByLogin,
    insertResult,
    personalBest,
    profileData,
    computeStreaks
};
