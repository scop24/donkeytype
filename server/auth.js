"use strict";

const crypto = require("crypto");

const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const secretConfigured = Boolean(process.env.JWT_SECRET);
const secret =
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
        ? require("crypto").randomBytes(32).toString("hex")
        : "dev-only-secret-change-me-in-production");

if (!secretConfigured && process.env.NODE_ENV === "production") {
    // Do not crash the whole site: fall back to a per-instance secret so
    // pages still load. Sessions will not survive restarts until
    // JWT_SECRET is set in the deployment environment.
    console.error(
        "WARNING: JWT_SECRET is not set. Set it in your deployment " +
            "environment variables; sessions will reset on restart."
    );
}

// Passwords are hashed with scrypt (built into Node) and a random salt.
// The stored value looks like: scrypt:<salt hex>:<hash hex>
function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(password, salt, 64);
    return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

function verifyPassword(password, stored) {
    const parts = String(stored).split(":");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const actual = crypto.scryptSync(password, salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
}

// A small signed token (same idea as a JWT): base64url(payload).base64url(hmac)
function signToken(user) {
    const payload = {
        sub: user.id,
        username: user.username,
        exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS
    };
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = crypto
        .createHmac("sha256", secret)
        .update(body)
        .digest("base64url");
    return `${body}.${signature}`;
}

function verifyToken(token) {
    if (!token || typeof token !== "string") return null;
    const [body, signature] = token.split(".");
    if (!body || !signature) return null;
    const expected = crypto
        .createHmac("sha256", secret)
        .update(body)
        .digest("base64url");
    const given = Buffer.from(signature);
    const wanted = Buffer.from(expected);
    if (given.length !== wanted.length) return null;
    if (!crypto.timingSafeEqual(given, wanted)) return null;
    try {
        const payload = JSON.parse(
            Buffer.from(body, "base64url").toString("utf8")
        );
        if (!payload.sub || payload.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return payload;
    } catch {
        return null;
    }
}

function parseCookies(req) {
    const cookies = {};
    const header = req.headers.cookie;
    if (!header) return cookies;
    for (const part of header.split(";")) {
        const index = part.indexOf("=");
        if (index > 0) {
            cookies[part.slice(0, index).trim()] = decodeURIComponent(
                part.slice(index + 1).trim()
            );
        }
    }
    return cookies;
}

function setAuthCookie(res, token) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    res.setHeader(
        "Set-Cookie",
        `auth_token=${encodeURIComponent(token)}; HttpOnly; Path=/; ` +
            `Max-Age=${TOKEN_TTL_SECONDS}; SameSite=Lax${secure}`
    );
}

function clearAuthCookie(res) {
    res.setHeader(
        "Set-Cookie",
        "auth_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax"
    );
}

module.exports = {
    secretConfigured,
    hashPassword,
    verifyPassword,
    signToken,
    verifyToken,
    parseCookies,
    setAuthCookie,
    clearAuthCookie
};
