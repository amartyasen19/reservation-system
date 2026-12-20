require('dotenv').config();
const connectDatabase = require('../config/database');
const mongoose = require('mongoose');
const { seed } = require('./seed');

(async () => {
  try { await connectDatabase(); await seed(); console.log('Seed complete.'); }
  catch (error) { console.error(error); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
