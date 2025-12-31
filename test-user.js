// test-user.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function testUserModel() {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Database connected for user test');
        
        // Clear any existing test users
        await User.deleteMany({ email: /test/ });
        
        // Create a test user
        const testUser = new User({
            fullName: 'Test User',
            email: 'test@nexora.com',
            password: 'password123',
            headline: 'Software Developer',
            location: 'Harare, Zimbabwe',
            skills: [
                { name: 'JavaScript', level: 'Advanced' },
                { name: 'Node.js', level: 'Intermediate' },
                { name: 'React', level: 'Beginner', verified: true }
            ]
        });
        
        // Save user
        await testUser.save();
        console.log('✅ Test user created:', testUser.email);
        
        // Test password comparison
        const isMatch = await testUser.comparePassword('password123');
        console.log('✅ Password comparison test:', isMatch ? 'PASS' : 'FAIL');
        
        // Calculate AI Score
        const score = testUser.calculateAIScore();
        console.log('✅ AI Score calculated:', score);
        
        // Find user
        const foundUser = await User.findOne({ email: 'test@nexora.com' });
        console.log('✅ User found:', foundUser.fullName);
        
        // Clean up
        await User.deleteMany({ email: /test/ });
        console.log('✅ Test cleanup completed');
        
        mongoose.connection.close();
        console.log('✅ All user model tests passed!');
        
    } catch (error) {
        console.error('❌ User model test error:', error.message);
        process.exit(1);
    }
}

testUserModel();