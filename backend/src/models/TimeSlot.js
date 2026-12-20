const mongoose = require('mongoose');
const timeSlotSchema = new mongoose.Schema({
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true },
  date: { type: String, required: true, index: true },
  time: { type: String, required: true },
  capacity: { type: Number, required: true, min: 1 },
  available: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
}, { timestamps: true });
timeSlotSchema.index({ site: 1, date: 1, time: 1 }, { unique: true });
module.exports = mongoose.models.TimeSlot || mongoose.model('TimeSlot', timeSlotSchema);
