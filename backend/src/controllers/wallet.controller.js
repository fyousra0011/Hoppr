'use strict';

const walletService = require('../services/wallet.service');
const { success, created } = require('../utils/response');

async function getWallet(req, res, next) {
  try {
    const wallet = await walletService.getWallet(req.user.id);
    success(res, wallet, 'Wallet retrieved successfully');
  } catch (error) {
    next(error);
  }
}

async function topUp(req, res, next) {
  try {
    const result = await walletService.topUp(req.user.id, req.body.amount);
    created(res, result, 'Wallet topped up successfully');
  } catch (error) {
    next(error);
  }
}

async function transfer(req, res, next) {
  try {
    const result = await walletService.transfer(req.user.id, req.body);
    success(res, result, 'Transfer completed successfully');
  } catch (error) {
    next(error);
  }
}

async function getTransactionHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const type = req.query.type;
    const result = await walletService.getHistory(req.user.id, page, limit, type);
    success(res, result, 'Transaction history retrieved');
  } catch (error) {
    next(error);
  }
}

module.exports = { getWallet, topUp, transfer, getTransactionHistory };
