// server.js - UPDATED VERSION
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Import configurations
const sessionConfig = require('./config/session');
const jwtConfig = require('./config/jwt');

// Import routes
const authRoutes = require('./routes/auth');

// Create Express application
const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// ========== MIDDLEWARE (ORDER IS IMPORTANT) ==========
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(sessionConfig); // ← SESSION MUST COME BEFORE ROUTES

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Global middleware to make user available to all views
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.isAuthenticated = !!req.session.user;
    next();
});

// ========== ROUTES ==========
app.use('/', authRoutes);

// In server.js, after: app.use('/', authRoutes);
const dashboardRoutes = require('./routes/dashboard');
app.use('/dashboard', dashboardRoutes);

// Basic routes
app.get('/', (req, res) => {
    res.render('pages/home', {
        title: 'NexOra-In',
        tagline: 'Where talent meets opportunity',
        page: 'home'
    });
});

app.get('/about', (req, res) => {
    res.render('pages/about', {
        title: 'About NexOra-In',
        page: 'about'
    });
});

// Test routes
app.get('/test', (req, res) => {
    res.json({
        message: 'NexOra-In server is running!',
        status: 'success',
        timestamp: new Date().toISOString(),
        session: req.sessionID,
        user: req.session.user || 'Not logged in'
    });
});

// Protected route example
app.get('/profile', jwtConfig.authenticate, (req, res) => {
    res.json({
        message: 'This is a protected route',
        userId: req.userId
    });
});

// Dashboard route (temporary)
app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('pages/dashboard', {
        title: 'Dashboard',
        page: 'dashboard',
        user: req.session.user
    });
});

// Start the server
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 NexOra-In Server Started`);
    console.log(`📍 Local: http://localhost:${PORT}`);
    console.log(`🔐 Authentication: Enabled`);
    console.log(`📁 Environment: ${process.env.NODE_ENV}`);
    console.log('='.repeat(50));
});

// In server.js, update the home route:
app.get('/', (req, res) => {
    res.render('pages/home', {
        title: 'NexOra-In',
        tagline: 'Where talent meets opportunity',
        page: 'home',
        user: req.session.user || null,
        isAuthenticated: !!req.session.user
    });

    // Add this at the END of server.js, before app.listen():

// ========== ERROR HANDLING ==========

// 404 Error - Page not found
app.use((req, res, next) => {
    res.status(404).render('pages/404', {
        title: 'Page Not Found',
        page: '404'
    });
});

// 500 Error - Server error
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    
    res.status(500).render('pages/500', {
        title: 'Server Error',
        page: '500',
        error: process.env.NODE_ENV === 'development' ? err : null
    });
});

// ========== START SERVER ==========
// (Keep your existing app.listen() code here)

});