'use strict';

const prisma = require('../../config/database');
const { success, created } = require('../utils/response');

async function getProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, fullName: true, phone: true, email: true, avatarUrl: true, expoPushToken: true, createdAt: true },
    });
    success(res, user, 'User profile retrieved successfully');
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: req.body.fullName,
        phone: req.body.phone,
        expoPushToken: req.body.expoPushToken,
      },
      select: { id: true, fullName: true, phone: true, email: true, avatarUrl: true, expoPushToken: true },
    });
    success(res, user, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
}

async function uploadAvatar(req, res, next) {
  try {
    if (!req.file) throw new Error('Avatar file is required');
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl: req.file.path },
      select: { id: true, avatarUrl: true },
    });
    success(res, user, 'Avatar uploaded successfully');
  } catch (error) {
    next(error);
  }
}

async function getSavedAddresses(req, res, next) {
  try {
    const addresses = await prisma.savedAddress.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
    success(res, addresses, 'Saved addresses retrieved successfully');
  } catch (error) {
    next(error);
  }
}

async function saveAddress(req, res, next) {
  try {
    const { isDefault, ...addressData } = req.body;
    if (isDefault) {
      await prisma.savedAddress.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    const address = await prisma.savedAddress.create({
      data: {
        userId: req.user.id,
        ...addressData,
        isDefault: Boolean(isDefault),
      },
    });
    created(res, address, 'Address saved successfully');
  } catch (error) {
    next(error);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const address = await prisma.savedAddress.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    success(res, address, 'Address deleted successfully');
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile, uploadAvatar, getSavedAddresses, saveAddress, deleteAddress };
