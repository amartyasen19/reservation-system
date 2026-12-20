const Joi = require('joi');
const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const { createReservation, cancelReservation } = require('../services/bookingService');
const { emitCapacity } = require('../sockets/socketHandler');

async function listReservations(req, res) {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  const reservations = await Reservation.find(filter)
    .populate({ path: 'slot', populate: { path: 'site', select: 'name location' } })
    .populate('user', 'name email').sort({ createdAt: -1 });
  return res.json(reservations);
}

async function create(req, res) {
  const { error, value } = Joi.object({ slotId: Joi.string().hex().length(24).required(), quantity: Joi.number().integer().min(1).max(10).required() }).validate(req.body);
  if (error) return res.status(400).json({ error: 'Choose a valid time slot and between 1 and 10 tickets.' });
  const { reservationId, slotId } = await createReservation(req.user._id, value.slotId, value.quantity);
  await emitCapacity(req.app.get('io'), slotId);
  const reservation = await Reservation.findById(reservationId).populate({ path: 'slot', populate: { path: 'site', select: 'name location' } });
  return res.status(201).json(reservation);
}

async function cancel(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Reservation not found.' });
  const slotId = await cancelReservation(req.params.id, req.user);
  await emitCapacity(req.app.get('io'), slotId);
  return res.json({ message: 'Reservation cancelled and tickets returned.' });
}

module.exports = { listReservations, create, cancel };
