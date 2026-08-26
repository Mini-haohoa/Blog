/**
 * 用户控制器
 */
import * as userService from '../services/user.service.js';
import { success } from '../utils/response.js';

export const getMe = async (req, res, next) => {
  try {
    const user = await userService.getById(req.user.id);
    return success(res, user);
  } catch (err) { next(err); }
};

export const updateMe = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user.id, req.body);
    return success(res, user, '更新成功');
  } catch (err) { next(err); }
};

export const changePassword = async (req, res, next) => {
  try {
    await userService.changePassword(req.user.id, req.body.oldPassword, req.body.newPassword);
    return success(res, null, '密码已修改');
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const user = await userService.getById(Number(req.params.id));
    return success(res, user);
  } catch (err) { next(err); }
};

export const listByUser = async (req, res, next) => {
  try {
    const { page, pageSize } = req.query;
    const data = await userService.listByUser(Number(req.params.id), { page, pageSize });
    return success(res, data);
  } catch (err) { next(err); }
};