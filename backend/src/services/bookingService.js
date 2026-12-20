const mongoose = require('mongoose');
const TimeSlot = require('../models/TimeSlot');
const Reservation = require('../models/Reservation');

async function createReservation(userId, slotId, quantity) {
  const session = await mongoose.startSession();
  let reservationId;
  try {
    await session.withTransaction(async () => {
      const slot = await TimeSlot.findOneAndUpdate(
        { _id: slotId, available: { $gte: quantity } },
        { $inc: { available: -quantity } },
        { new: true, session },
      );
      if (!slot) {
        const exists = await TimeSlot.exists({ _id: slotId }).session(session);
        const error = new Error(exists ? 'Not enough tickets remain for this time.' : 'That time slot could not be found.');
        error.status = exists ? 409 : 404;
        throw error;
      }
      const [reservation] = await Reservation.create([{
        user: userId,
        slot: slot._id,
        quantity,
        reference: `RSV-${require('crypto').randomBytes(5).toString('hex').toUpperCase()}`,
      }], { session });
      reservationId = reservation._id;
    });
  } finally {
    await session.endSession();
  }
  return { reservationId, slotId };
}

async function cancelReservation(reservationId, user) {
  const session = await mongoose.startSession();
  let slotId;
  try {
    await session.withTransaction(async () => {
      const filter = { _id: reservationId, status: 'confirmed' };
      if (user.role !== 'admin') filter.user = user._id;
      const reservation = await Reservation.findOne(filter).session(session);
      if (!reservation) {
        const error = new Error('Reservation not found or already cancelled.');
        error.status = 404;
        throw error;
      }
      slotId = reservation.slot;
      await TimeSlot.updateOne({ _id: slotId }, { $inc: { available: reservation.quantity } }, { session });
      reservation.status = 'cancelled';
      await reservation.save({ session });
    });
  } finally {
    await session.endSession();
  }
  return slotId;
}

module.exports = { createReservation, cancelReservation };
