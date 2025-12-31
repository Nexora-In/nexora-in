// config/session.js - SIMPLE VERSION (memory-based)
const session = require('express-session');

const sessionConfig = session({
    secret: process.env.SESSION_SECRET || 'nexora-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        httpOnly: true,
        secure: false, // Set to true in production with HTTPS
        sameSite: 'lax'
    }
});

module.exports = sessionConfig;