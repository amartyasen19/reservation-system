const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/reservations?replicaSet=rs0';
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDatabase;
