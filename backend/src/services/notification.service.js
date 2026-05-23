'use strict';

const { Expo } = require('expo-server-sdk');
const prisma = require('../../config/database');
const { AppError } = require('../utils/response');

const expo = new Expo();

async function sendPushNotification(userId, title, body, data = {}) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { expoPushToken: true } });
  if (!user || !user.expoPushToken) return null;

  if (!Expo.isExpoPushToken(user.expoPushToken)) {
    await prisma.user.update({ where: { id: userId }, data: { expoPushToken: null } });
    return null;
  }

  const message = {
    to: user.expoPushToken,
    sound: 'default',
    title,
    body,
    data,
  };

  const tickets = await expo.sendPushNotificationsAsync([message]);
  return tickets;
}

async function saveNotification(userId, type, title, body, data = {}) {
  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      body,
      data: JSON.stringify(data),
    },
  });
  return notification;
}

async function sendAndSave(userId, type, title, body, data = {}) {
  return Promise.all([
    sendPushNotification(userId, title, body, data),
    saveNotification(userId, type, title, body, data),
  ]);
}

async function markAsRead(notificationId, userId) {
  const notification = await prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { isRead: true, readAt: new Date() },
  });
  if (!notification.count) throw new AppError('Notification not found', 404);
  return notification;
}

module.exports = { sendPushNotification, saveNotification, sendAndSave, markAsRead };
