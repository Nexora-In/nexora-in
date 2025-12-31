// routes/dashboard.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

// Apply middleware to all dashboard routes
router.use(requireAuth);

// ========== DASHBOARD HOME ==========
router.get('/', async (req, res) => {
    try {
        // Get fresh user data from database
        const user = await User.findById(req.session.user.id)
            .populate('connections', 'fullName headline profileImage')
            .select('-password');
        
        res.render('pages/dashboard/index', {
            title: 'Dashboard',
            page: 'dashboard',
            user: {
                ...user.toObject(),
                sessionData: req.session.user
            },
            stats: {
                connectionCount: user.connections.length,
                skillCount: user.skills.length,
                opportunityCount: 0, // We'll add this later
                aiScore: user.aiScore
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.redirect('/login');
    }
});

// ========== PROFILE ==========
router.get('/profile', async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id)
            .select('-password');
        
        res.render('pages/dashboard/profile', {
            title: 'My Profile',
            page: 'profile',
            user: user
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.redirect('/dashboard');
    }
});

// ========== EDIT PROFILE ==========
router.get('/profile/edit', async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id)
            .select('-password');
        
        res.render('pages/dashboard/edit-profile', {
            title: 'Edit Profile',
            page: 'edit-profile',
            user: user,
            success: req.query.success,
            error: req.query.error
        });
    } catch (error) {
        console.error('Edit profile error:', error);
        res.redirect('/dashboard/profile');
    }
});

router.post('/profile/edit', async (req, res) => {
    try {
        const { fullName, headline, location, bio } = req.body;
        
        const user = await User.findById(req.session.user.id);
        
        user.fullName = fullName || user.fullName;
        user.headline = headline || user.headline;
        user.location = location || user.location;
        user.bio = bio || user.bio;
        
        await user.save();
        
        // Update session
        req.session.user.fullName = user.fullName;
        req.session.user.headline = user.headline;
        req.session.user.location = user.location;
        
        res.redirect('/dashboard/profile/edit?success=Profile updated successfully');
        
    } catch (error) {
        console.error('Update profile error:', error);
        res.redirect('/dashboard/profile/edit?error=Failed to update profile');
    }
});

// ========== SKILLS MANAGEMENT ==========
router.get('/skills', async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id)
            .select('skills');
        
        res.render('pages/dashboard/skills', {
            title: 'My Skills',
            page: 'skills',
            skills: user.skills
        });
    } catch (error) {
        console.error('Skills error:', error);
        res.redirect('/dashboard');
    }
});

router.post('/skills/add', async (req, res) => {
    try {
        const { name, level } = req.body;
        
        const user = await User.findById(req.session.user.id);
        
        // Check if skill already exists
        const skillExists = user.skills.some(skill => 
            skill.name.toLowerCase() === name.toLowerCase()
        );
        
        if (skillExists) {
            return res.redirect('/dashboard/skills?error=Skill already exists');
        }
        
        // Add new skill
        user.skills.push({
            name,
            level: level || 'Intermediate',
            verified: false
        });
        
        // Recalculate AI score
        user.calculateAIScore();
        
        await user.save();
        
        // Update session AI score
        req.session.user.aiScore = user.aiScore;
        
        res.redirect('/dashboard/skills?success=Skill added successfully');
        
    } catch (error) {
        console.error('Add skill error:', error);
        res.redirect('/dashboard/skills?error=Failed to add skill');
    }
});

router.post('/skills/delete/:skillId', async (req, res) => {
    try {
        const { skillId } = req.params;
        
        const user = await User.findById(req.session.user.id);
        
        // Remove skill
        user.skills = user.skills.filter(skill => 
            skill._id.toString() !== skillId
        );
        
        // Recalculate AI score
        user.calculateAIScore();
        
        await user.save();
        
        // Update session AI score
        req.session.user.aiScore = user.aiScore;
        
        res.redirect('/dashboard/skills?success=Skill removed successfully');
        
    } catch (error) {
        console.error('Delete skill error:', error);
        res.redirect('/dashboard/skills?error=Failed to remove skill');
    }
});

// ========== OPPORTUNITIES (PLACEHOLDER) ==========
router.get('/opportunities', async (req, res) => {
    res.render('pages/dashboard/opportunities', {
        title: 'Opportunities',
        page: 'opportunities',
        message: 'Opportunity matching coming soon!'
    });
});

// ========== NETWORK (PLACEHOLDER) ==========
router.get('/network', async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id)
            .populate('connections', 'fullName headline profileImage location')
            .select('connections');
        
        res.render('pages/dashboard/network', {
            title: 'My Network',
            page: 'network',
            connections: user.connections
        });
    } catch (error) {
        console.error('Network error:', error);
        res.redirect('/dashboard');
    }
});

// ========== AI RECOMMENDATIONS (PLACEHOLDER) ==========
router.get('/ai-recommendations', (req, res) => {
    // Mock recommendations for now
    const recommendations = [
        {
            skill: 'React.js',
            reason: 'High demand in job market',
            learningResources: ['FreeCodeCamp', 'React Docs'],
            estimatedTime: '2-3 months'
        },
        {
            skill: 'Node.js',
            reason: 'Backend development opportunities',
            learningResources: ['Node.js Guides', 'Udemy'],
            estimatedTime: '1-2 months'
        },
        {
            skill: 'MongoDB',
            reason: 'Database skills needed for full-stack',
            learningResources: ['MongoDB University', 'YouTube'],
            estimatedTime: '1 month'
        }
    ];
    
    res.render('pages/dashboard/ai-recommendations', {
        title: 'AI Recommendations',
        page: 'ai-recommendations',
        recommendations: recommendations
    });
});

module.exports = router;