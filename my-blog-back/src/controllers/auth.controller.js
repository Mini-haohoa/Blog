/**
 * 认证控制器
 */
import * as authService from '../services/auth.service.js';
import { success } from '../utils/response.js';

export const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);
    const tokens = authService.generateTokens({ id: user.id, role: user.role });
    return success(res, { user, ...tokens }, '注册成功');
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return success(res, result, '登录成功');
  } catch (err) { next(err); }
};

export const refresh = async (req, res, next) => {
  try {
    const result = await authService.refresh(req.body.refreshToken);
    return success(res, result);
  } catch (err) { next(err); }
};

export const logout = async (req, res, next) => {
  // JWT 是无状态的，前端清掉 token 即可
  // 进阶版可加入 token 黑名单
  return success(res, null, '已退出登录');
};