// routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwtConfig = require('../config/jwt');

// ========== REGISTRATION ==========
// GET register page
router.get('/register', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('pages/auth/register', {
        title: 'Join NexOra-In',
        page: 'register',
        error: null,
        formData: {}
    });
});

// POST register
router.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, confirmPassword, headline, location } = req.body;
        
        // Validation
        if (password !== confirmPassword) {
            return res.render('pages/auth/register', {
                title: 'Join NexOra-In',
                page: 'register',
                error: 'Passwords do not match',
                formData: { fullName, email, headline, location }
            });
        }
        
        if (password.length < 6) {
            return res.render('pages/auth/register', {
                title: 'Join NexOra-In',
                page: 'register',
                error: 'Password must be at least 6 characters',
                formData: { fullName, email, headline, location }
            });
        }
        
        // Check if user exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.render('pages/auth/register', {
                title: 'Join NexOra-In',
                page: 'register',
                error: 'Email already registered',
                formData: { fullName, email, headline, location }
            });
        }
        
        // Create new user
        const user = new User({
            fullName,
            email: email.toLowerCase(),
            password,
            headline: headline || 'Talented individual ready for opportunities',
            location,
            skills: [], // Start with empty skills
            aiScore: 0
        });
        
        // Calculate initial AI score
        user.calculateAIScore();
        
        // Save user
        await user.save();
        
        // Create session
        req.session.user = {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            headline: user.headline,
            profileImage: user.profileImage,
            aiScore: user.aiScore
        };
        
        // Generate JWT token
        const token = jwtConfig.generateToken(user._id, user.email);
        
        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            secure: process.env.NODE_ENV === 'production'
        });
        
        // Redirect to dashboard
        res.redirect('/dashboard');
        
    } catch (error) {
        console.error('Registration error:', error);
        res.render('pages/auth/register', {
            title: 'Join NexOra-In',
            page: 'register',
            error: 'An error occurred. Please try again.',
            formData: req.body
        });
    }
});

// ========== LOGIN ==========
// GET login page
router.get('/login', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('pages/auth/login', {
        title: 'Sign In to NexOra-In',
        page: 'login',
        error: null,
        email: ''
    });
});

// POST login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.render('pages/auth/login', {
                title: 'Sign In to NexOra-In',
                page: 'login',
                error: 'Invalid email or password',
                email
            });
        }
        
        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.render('pages/auth/login', {
                title: 'Sign In to NexOra-In',
                page: 'login',
                error: 'Invalid email or password',
                email
            });
        }
        
        // Update last login
        user.lastLogin = new Date();
        await user.save();
        
        // Create session
        req.session.user = {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            headline: user.headline,
            profileImage: user.profileImage,
            aiScore: user.aiScore,
            location: user.location
        };
        
        // Generate JWT token
        const token = jwtConfig.generateToken(user._id, user.email);
        
        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            secure: process.env.NODE_ENV === 'production'
        });
        
        // Redirect to dashboard
        res.redirect('/dashboard');
        
    } catch (error) {
        console.error('Login error:', error);
        res.render('pages/auth/login', {
            title: 'Sign In to NexOra-In',
            page: 'login',
            error: 'An error occurred. Please try again.',
            email: req.body.email
        });
    }
});

// ========== LOGOUT ==========
router.get('/logout', (req, res) => {
    // Destroy session
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
    });
    
    // Clear cookie
    res.clearCookie('token');
    res.clearCookie('connect.sid');
    
    // Redirect to home
    res.redirect('/');
});

// ========== FORGOT PASSWORD ==========
router.get('/forgot-password', (req, res) => {
    res.render('pages/auth/forgot-password', {
        title: 'Reset Password',
        page: 'forgot-password',
        error: null,
        success: null
    });
});

// ========== MIDDLEWARE ==========
// Check if user is authenticated
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

// Check if user is guest (not authenticated)
const requireGuest = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    next();
};

// ========== FORGOT PASSWORD ==========
router.get('/forgot-password', (req, res) => {
    res.render('pages/auth/forgot-password', {
        title: 'Reset Password',
        page: 'forgot-password',
        error: null,
        success: null
    });
});

router.post('/forgot-password', async (req, res) => {
    // This is a placeholder - you'll implement email sending later
    const { email } = req.body;
    
    // For now, just show a success message
    res.render('pages/auth/forgot-password', {
        title: 'Reset Password',
        page: 'forgot-password',
        error: null,
        success: 'If an account exists with this email, you will receive a password reset link shortly.'
    });
});

// Apply middleware
router.get('/register', requireGuest);
router.get('/login', requireGuest);

module.exports = router;