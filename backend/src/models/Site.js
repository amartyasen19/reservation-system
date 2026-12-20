const mongoose = require('mongoose');
const siteSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: '', maxlength: 500 },
  image: { type: String, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.Site || mongoose.model('Site', siteSchema);
