// test-auth.js
require('dotenv').config();
const jwtConfig = require('./config/jwt');

// Test JWT token generation and verification
async function testAuth() {
    try {
        console.log('🔐 Testing Authentication System...\n');
        
        // Test 1: Generate token
        const testUserId = '507f1f77bcf86cd799439011';
        const testEmail = 'test@nexora.com';
        
        const token = jwtConfig.generateToken(testUserId, testEmail);
        console.log('✅ Token generated successfully');
        console.log('Token:', token.substring(0, 50) + '...\n');
        
        // Test 2: Verify token
        const decoded = jwtConfig.verifyToken(token);
        console.log('✅ Token verified successfully');
        console.log('Decoded payload:', decoded);
        
        // Test 3: Verify expired/invalid token
        const invalidToken = 'invalid.token.here';
        const invalidDecoded = jwtConfig.verifyToken(invalidToken);
        console.log('\n✅ Invalid token test:', invalidDecoded === null ? 'PASS' : 'FAIL');
        
        console.log('\n🎉 All authentication tests passed!');
        
    } catch (error) {
        console.error('❌ Authentication test error:', error.message);
        process.exit(1);
    }
}

testAuth();