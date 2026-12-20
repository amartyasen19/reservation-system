const Joi = require('joi');
const mongoose = require('mongoose');
const Site = require('../models/Site');
const TimeSlot = require('../models/TimeSlot');
const { emitCapacity } = require('../sockets/socketHandler');

async function listSites(_req, res) { return res.json(await Site.find().sort({ name: 1 })); }
async function listCapacity(req, res) {
  const filter = {};
  if (req.query.date) filter.date = req.query.date;
  if (req.query.site && mongoose.isValidObjectId(req.query.site)) filter.site = req.query.site;
  return res.json(await TimeSlot.find(filter).populate('site', 'name location').sort({ date: 1, time: 1 }));
}
async function createSite(req, res) {
  const { error, value } = Joi.object({ name: Joi.string().trim().min(2).max(120).required(), location: Joi.string().trim().min(2).max(160).required(), description: Joi.string().max(500).allow(''), image: Joi.string().uri().allow('') }).validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  return res.status(201).json(await Site.create(value));
}
async function createSlot(req, res) {
  const schema = Joi.object({ site: Joi.string().hex().length(24).required(), date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(), time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).required(), capacity: Joi.number().integer().min(1).max(10000).required(), price: Joi.number().min(0).max(100000).required() });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  if (!(await Site.exists({ _id: value.site }))) return res.status(404).json({ error: 'Site not found.' });
  const slot = await TimeSlot.create({ ...value, available: value.capacity });
  await emitCapacity(req.app.get('io'), slot._id);
  return res.status(201).json(slot);
}
module.exports = { listSites, listCapacity, createSite, createSlot };
