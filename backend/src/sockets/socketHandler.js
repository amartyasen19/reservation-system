const TimeSlot = require('../models/TimeSlot');

async function emitCapacity(io, slotId) {
  if (!io) return;
  const slot = await TimeSlot.findById(slotId).populate('site', 'name location');
  if (slot) io.emit('capacity:update', slot.toJSON());
}

module.exports = { emitCapacity };
