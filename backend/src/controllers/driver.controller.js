'use strict';

const prisma = require('../../config/database');
const { success, created } = require('../utils/response');

async function getDriverProfile(req, res, next) {
  try {
    const profile = await prisma.driver.findUnique({
      where: { userId: req.user.id },
      include: { vehicles: true },
    });
    success(res, profile, 'Driver profile retrieved successfully');
  } catch (error) {
    next(error);
  }
}

async function registerVehicle(req, res, next) {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user.id } });
    if (!driver) throw new Error('Driver profile not found');

    const vehicle = await prisma.vehicle.create({
      data: {
        driverId: driver.id,
        type: req.body.type,
        brand: req.body.brand,
        model: req.body.model,
        color: req.body.color,
        plateNumber: req.body.plateNumber,
        year: req.body.year,
      },
    });
    created(res, vehicle, 'Vehicle registered successfully');
  } catch (error) {
    next(error);
  }
}

async function toggleOnline(req, res, next) {
  try {
    const updated = await prisma.driver.update({
      where: { userId: req.user.id },
      data: {
        isOnline: req.body.isOnline,
        lastLocationUpdate: new Date(),
      },
    });
    success(res, updated, 'Driver online status updated');
  } catch (error) {
    next(error);
  }
}

async function updateLocation(req, res, next) {
  try {
    const updated = await prisma.driver.update({
      where: { userId: req.user.id },
      data: {
        currentLatitude: req.body.latitude,
        currentLongitude: req.body.longitude,
        speed: req.body.speed,
        bearing: req.body.bearing,
        lastLocationUpdate: new Date(),
      },
    });
    success(res, updated, 'Driver location updated');
  } catch (error) {
    next(error);
  }
}

async function getEarnings(req, res, next) {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user.id }, select: { id: true } });
    if (!driver) throw new Error('Driver profile not found');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const earnings = await prisma.driverEarning.findMany({
      where: { driverId: driver.id, createdAt: { gte: thirtyDaysAgo } },
      orderBy: { createdAt: 'asc' },
    });

    const total = earnings.reduce((sum, earn) => sum + (earn.amount || 0), 0);
    const daily = earnings.reduce((acc, earn) => {
      const day = earn.createdAt.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + (earn.amount || 0);
      return acc;
    }, {});

    success(res, { total, daily, earnings }, 'Driver earnings retrieved');
  } catch (error) {
    next(error);
  }
}

module.exports = { getDriverProfile, registerVehicle, toggleOnline, updateLocation, getEarnings };
