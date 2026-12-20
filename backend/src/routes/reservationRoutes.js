const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const controller = require('../controllers/reservationController');
const router = express.Router();
router.get('/reservations', requireAuth, asyncHandler(controller.listReservations));
router.post('/reservations', requireAuth, asyncHandler(controller.create));
router.delete('/reservations/:id', requireAuth, asyncHandler(controller.cancel));
module.exports = router;
