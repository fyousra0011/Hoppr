'use strict';

const Joi = require('joi');

const topUpSchema = Joi.object({
  amount: Joi.number().min(1).max(5000).required(),
});

const transferSchema = Joi.object({
  recipientPhone: Joi.string().required(),
  amount: Joi.number().min(0.5).required(),
  description: Joi.string().max(100).optional().allow(''),
});

const paySchema = Joi.object({
  amount: Joi.number().min(0.5).required(),
  referenceId: Joi.string().required(),
  referenceType: Joi.string().valid('RIDE', 'FOOD_ORDER', 'PARCEL').required(),
});

module.exports = { topUpSchema, transferSchema, paySchema };
