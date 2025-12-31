// config/jwt.js
const jwt = require('jsonwebtoken');

const jwtConfig = {
    // Generate token
    generateToken: (userId, email) => {
        return jwt.sign(
            { userId, email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
    },
    
    // Verify token
    verifyToken: (token) => {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return null;
        }
    },
    
    // Middleware to protect routes
    authenticate: (req, res, next) => {
        const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.redirect('/login');
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.redirect('/login');
        }
        
        req.userId = decoded.userId;
        next();
    }
};

module.exports = jwtConfig;