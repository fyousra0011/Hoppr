'use strict';

const foodService = require('../services/food.service');
const { success, created } = require('../utils/response');

async function getRestaurants(req, res, next) {
  try {
    const query = {
      userLat: req.query.lat ? parseFloat(req.query.lat) : undefined,
      userLng: req.query.lng ? parseFloat(req.query.lng) : undefined,
      cuisineType: req.query.cuisineType,
      page: parseInt(req.query.page, 10) || 1,
      limit: parseInt(req.query.limit, 10) || 20,
    };
    const restaurants = await foodService.listRestaurants(query);
    success(res, restaurants, 'Restaurants retrieved successfully');
  } catch (error) {
    next(error);
  }
}

async function getRestaurantById(req, res, next) {
  try {
    const restaurant = await foodService.getRestaurant(req.params.restaurantId);
    success(res, restaurant, 'Restaurant details retrieved');
  } catch (error) {
    next(error);
  }
}

async function placeOrder(req, res, next) {
  try {
    const order = await foodService.placeOrder(req.user.id, req.body);
    created(res, order, 'Order placed successfully');
  } catch (error) {
    next(error);
  }
}

async function getOrderStatus(req, res, next) {
  try {
    const order = await foodService.getOrder(req.params.orderId, req.user.id);
    success(res, order, 'Order status retrieved');
  } catch (error) {
    next(error);
  }
}

async function getOrderHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await foodService.listOrders(req.user.id, page, limit);
    success(res, result, 'Order history retrieved');
  } catch (error) {
    next(error);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const order = await foodService.cancelOrder(req.params.orderId, req.user.id);
    success(res, order, 'Order cancelled successfully');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getRestaurants,
  getRestaurantById,
  placeOrder,
  getOrderStatus,
  getOrderHistory,
  cancelOrder,
};
