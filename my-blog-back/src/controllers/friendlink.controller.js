/**
 * 友链控制器
 */
import * as friendlinkService from '../services/friendlink.service.js';
import { success } from '../utils/response.js';

export const listPublic = async (req, res, next) => {
  try {
    const list = await friendlinkService.listPublic();
    return success(res, list);
  } catch (err) { next(err); }
};

export const listAll = async (req, res, next) => {
  try {
    const list = await friendlinkService.listAll({ status: req.query.status });
    return success(res, list);
  } catch (err) { next(err); }
};

export const apply = async (req, res, next) => {
  try {
    const link = await friendlinkService.apply(req.body);
    return success(res, link, '申请已提交，等待审核');
  } catch (err) { next(err); }
};

export const audit = async (req, res, next) => {
  try {
    const link = await friendlinkService.audit(req.params.id, req.body);
    return success(res, link, '已审核');
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await friendlinkService.remove(req.params.id);
    return success(res, null, '已删除');
  } catch (err) { next(err); }
};