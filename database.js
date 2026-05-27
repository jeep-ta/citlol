const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log('  Database not configured; using local JSON files');
    return false;
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('  Connected to MongoDB');
  return true;
}

module.exports = { connectDatabase };
