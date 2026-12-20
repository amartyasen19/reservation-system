const jwt = require('jsonwebtoken');
const User = require('../models/User');

function issueToken(user) {
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: String(user._id), algorithm: 'HS256', issuer: 'reservation-management',
    audience: 'reservation-client', expiresIn: '12h',
  });
}

async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Sign in to continue.' });
  let claims;
  try {
    claims = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'reservation-management', audience: 'reservation-client' });
  } catch {
    return res.status(401).json({ error: 'Your session is invalid or expired. Sign in again.' });
  }
  if (typeof claims.sub !== 'string' || !['user', 'admin'].includes(claims.role)) return res.status(401).json({ error: 'Your session is invalid or expired. Sign in again.' });
  const user = await User.findById(claims.sub).select('_id role name email');
  if (!user || user.role !== claims.role) return res.status(401).json({ error: 'Your account session is no longer valid.' });
  req.user = user;
  return next();
}

module.exports = { issueToken, requireAuth };
