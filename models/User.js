// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Install bcrypt if not installed
// Run: npm install bcryptjs

const userSchema = new mongoose.Schema({
    // Basic Information
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    
    // Profile Information
    headline: {
        type: String,
        default: 'Talented individual ready for opportunities'
    },
    location: String,
    bio: {
        type: String,
        maxlength: [500, 'Bio cannot exceed 500 characters']
    },
    profileImage: {
        type: String,
        default: '/images/default-avatar.png'
    },
    
    // Skills & Expertise
    skills: [{
        name: {
            type: String,
            required: true,
            trim: true
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
            default: 'Intermediate'
        },
        verified: {
            type: Boolean,
            default: false
        },
        verifiedAt: Date
    }],
    
    // Experience
    experience: [{
        title: String,
        company: String,
        location: String,
        startDate: Date,
        endDate: Date,
        current: {
            type: Boolean,
            default: false
        },
        description: String
    }],
    
    // Education
    education: [{
        school: String,
        degree: String,
        fieldOfStudy: String,
        startYear: Number,
        endYear: Number,
        current: Boolean
    }],
    
    // NexOra Specific
    aiScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    verifiedSkills: [String],
    skillTags: [String],
    
    // Network
    connections: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    connectionRequests: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        sentAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending'
        }
    }],
    
    // Account Status
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    
    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: Date
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    // Only hash the password if it's modified (or new)
    if (!this.isModified('password')) return next();
    
    try {
        // Generate salt
        const salt = await bcrypt.genSalt(10);
        // Hash password
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Update updatedAt timestamp
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate AI Score method
userSchema.methods.calculateAIScore = function() {
    let score = 0;
    
    // Skills contribute to score
    score += this.skills.length * 5;
    
    // Verified skills get more points
    score += this.skills.filter(skill => skill.verified).length * 10;
    
    // Experience adds points
    score += this.experience.length * 8;
    
    // Education adds points
    score += this.education.length * 7;
    
    // Connections add points
    score += this.connections.length * 2;
    
    // Cap at 100
    this.aiScore = Math.min(score, 100);
    
    return this.aiScore;
};

// Virtual for full profile URL
userSchema.virtual('profileUrl').get(function() {
    return `/profile/${this._id}`;
});

// To JSON transformation (remove password)
userSchema.set('toJSON', {
    transform: function(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

const User = mongoose.model('User', userSchema);

module.exports = User;