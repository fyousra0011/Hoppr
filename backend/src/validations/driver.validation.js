'use strict';

const Joi = require('joi');

const registerVehicleSchema = Joi.object({
  type: Joi.string().valid('MOTORCYCLE', 'CAR', 'VAN').required(),
  brand: Joi.string().required(),
  model: Joi.string().required(),
  color: Joi.string().required(),
  plateNumber: Joi.string().required(),
  year: Joi.number().integer().min(2010).required(),
});

const updateLocationSchema = Joi.object({
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
  speed: Joi.number().optional(),
  bearing: Joi.number().optional(),
});

const toggleOnlineSchema = Joi.object({
  isOnline: Joi.boolean().required(),
});

module.exports = { registerVehicleSchema, updateLocationSchema, toggleOnlineSchema };
