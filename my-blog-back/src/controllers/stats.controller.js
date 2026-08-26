/**
 * 统计控制器
 */
import * as statsService from '../services/stats.service.js';
import { success } from '../utils/response.js';

export const site = async (req, res, next) => {
  try {
    const data = await statsService.siteStats();
    return success(res, data);
  } catch (err) { next(err); }
};

export const dashboard = async (req, res, next) => {
  try {
    const data = await statsService.dashboard();
    return success(res, data);
  } catch (err) { next(err); }
};

export const visit = async (req, res, next) => {
  try {
    const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0].trim()) || req.ip;
    await statsService.recordVisit({ path: req.body.path, ip });
    return success(res, null);
  } catch (err) { next(err); }
};