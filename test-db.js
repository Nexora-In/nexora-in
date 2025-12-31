// test-db.js
const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
    try {
        console.log('🔌 Testing MongoDB connection...');
        console.log('Connecting to:', process.env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
        
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ MongoDB connected successfully!');
        console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
        console.log(`📍 Host: ${mongoose.connection.host}`);
        
        // List collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📁 Collections:');
        if (collections.length === 0) {
            console.log('   No collections yet (this is normal for a new database)');
        } else {
            collections.forEach(col => console.log(`   - ${col.name}`));
        }
        
        // Create a test collection
        const Test = mongoose.model('Test', new mongoose.Schema({ name: String }));
        await Test.create({ name: 'NexOra Test' });
        console.log('✅ Test document created successfully!');
        
        // Clean up
        await Test.deleteMany({});
        mongoose.connection.close();
        console.log('✅ All tests passed! Database is ready.');
        
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        console.log('\n💡 TROUBLESHOOTING:');
        console.log('1. Check if MongoDB Atlas cluster is created');
        console.log('2. Verify your username/password in .env file');
        console.log('3. Make sure IP is whitelisted in Atlas dashboard');
        console.log('4. Check if cluster is finished deploying (takes 1-3 minutes)');
        process.exit(1);
    }
}

testConnection();