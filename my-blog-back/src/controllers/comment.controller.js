/**
 * 评论控制器
 */
import * as commentService from '../services/comment.service.js';
import { success } from '../utils/response.js';

export const create = async (req, res, next) => {
  try {
    const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0].trim()) || req.ip;
    const comment = await commentService.create(
      Number(req.params.articleId),
      req.body,
      { userId: req.user?.id, ip, userAgent: req.headers['user-agent'] },
    );
    return success(res, comment, '评论成功');
  } catch (err) { next(err); }
};

export const listByArticle = async (req, res, next) => {
  try {
    const list = await commentService.listByArticle(Number(req.params.articleId));
    return success(res, list);
  } catch (err) { next(err); }
};

export const adminList = async (req, res, next) => {
  try {
    const data = await commentService.adminList(req.query);
    return success(res, data);
  } catch (err) { next(err); }
};

export const audit = async (req, res, next) => {
  try {
    const c = await commentService.audit(req.params.id, req.body.status);
    return success(res, c, '审核已更新');
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await commentService.remove(
      req.params.id,
      req.user?.id,
      req.user?.role === 'admin',
    );
    return success(res, null, '已删除');
  } catch (err) { next(err); }
};