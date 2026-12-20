const mongoose = require('mongoose');
const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  slot: { type: mongoose.Schema.Types.ObjectId, ref: 'TimeSlot', required: true, index: true },
  quantity: { type: Number, required: true, min: 1, max: 10 },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed', index: true },
  reference: { type: String, required: true, unique: true },
}, { timestamps: true });
module.exports = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);
