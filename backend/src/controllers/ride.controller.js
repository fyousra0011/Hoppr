'use strict';

const rideService = require('../services/ride.service');
const { success, created } = require('../utils/response');

async function bookRide(req, res, next) {
  try {
    const ride = await rideService.bookRide(req.user.id, req.body);
    created(res, ride, 'Ride booked successfully');
  } catch (error) {
    next(error);
  }
}

async function cancelRide(req, res, next) {
  try {
    const ride = await rideService.cancelRide(req.params.rideId, req.user.id, req.body.reason);
    success(res, ride, 'Ride cancelled successfully');
  } catch (error) {
    next(error);
  }
}

async function getRideStatus(req, res, next) {
  try {
    const ride = await rideService.getRide(req.params.rideId, req.user.id);
    success(res, ride, 'Ride status retrieved');
  } catch (error) {
    next(error);
  }
}

async function getRideHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await rideService.listRides(req.user.id, req.user.role, page, limit);
    success(res, result, 'Ride history retrieved');
  } catch (error) {
    next(error);
  }
}

async function rateRide(req, res, next) {
  try {
    const result = await rideService.rateRide(req.params.rideId, req.user.id, req.body);
    success(res, result, 'Ride rated successfully');
  } catch (error) {
    next(error);
  }
}

module.exports = { bookRide, cancelRide, getRideStatus, getRideHistory, rateRide };
