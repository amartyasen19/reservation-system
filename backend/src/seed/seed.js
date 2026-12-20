const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Site = require('../models/Site');
const TimeSlot = require('../models/TimeSlot');

async function seed() {
  if (await Site.countDocuments() === 0) {
    const sites = await Site.insertMany([
      { name: 'Amber Fort', location: 'Jaipur, Rajasthan', description: 'Explore the hilltop palace, mirror halls and historic courtyards.' },
      { name: 'Humayun’s Tomb', location: 'New Delhi', description: 'Discover the garden tomb that inspired Mughal architecture.' },
      { name: 'Ajanta Caves', location: 'Aurangabad, Maharashtra', description: 'Experience ancient Buddhist cave monuments and paintings.' },
    ]);
    const date = (offset) => { const value = new Date(); value.setUTCDate(value.getUTCDate() + offset); return value.toISOString().slice(0, 10); };
    const slots = [];
    for (const site of sites) for (let day = 0; day < 7; day += 1) for (const [time, price] of [['09:00', 18], ['11:00', 22], ['14:00', 20], ['16:00', 16]]) {
      slots.push({ site: site._id, date: date(day), time, capacity: 40, available: 40, price });
    }
    await TimeSlot.insertMany(slots);
  }
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  if (!(await User.exists({ email }))) {
    await User.create({ name: 'Site Administrator', email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'AdminPass123!', 12), role: 'admin' });
  }
}

module.exports = { seed };
