const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/ai-code-reviewer-test';
process.env.GEMINI_API_KEY = 'test-gemini-key';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-with-more-than-32-characters';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-with-more-than-32-characters';
process.env.CLIENT_URL = 'http://localhost:5173';
<<<<<<< HEAD
process.env.CORS_ORIGINS = 'http://localhost:5173';
=======
process.env.CORS_ORIGINS = 'http://localhost:5173,http://localhost:5174';
>>>>>>> secondcommit
process.env.BCRYPT_COST = '4';

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  await mongoose.connect(process.env.MONGO_URI);
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});
