/**
 * 文章控制器
 */
import * as articleService from '../services/article.service.js';
import { success } from '../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const data = await articleService.list(req.query);
    return success(res, data);
  } catch (err) { next(err); }
};

export const hot = async (req, res, next) => {
  try {
    const data = await articleService.list({
      ...req.query,
      sort: 'hot',
      pageSize: Math.min(parseInt(req.query.limit || '5', 10), 20),
    });
    return success(res, data.list);
  } catch (err) { next(err); }
};

export const recent = async (req, res, next) => {
  try {
    const data = await articleService.list({
      sort: 'latest',
      pageSize: Math.min(parseInt(req.query.limit || '5', 10), 20),
    });
    return success(res, data.list);
  } catch (err) { next(err); }
};

export const detail = async (req, res, next) => {
  try {
    const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0].trim()) || req.ip;
    const article = await articleService.detail(req.params.idOrSlug, {
      incrementView: true,
      userId: req.user?.id || null,
      ip,
    });
    return success(res, article);
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const article = await articleService.create(req.user.id, req.body);
    return success(res, article, '发布成功');
  } catch (err) { next(err); }
};

export const update = async (req, res, next) => {
  try {
    const article = await articleService.update(req.params.id, req.body);
    return success(res, article, '更新成功');
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await articleService.remove(req.params.id);
    return success(res, null, '已归档');
  } catch (err) { next(err); }
};

export const toggleLike = async (req, res, next) => {
  try {
    const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0].trim()) || req.ip;
    const result = await articleService.toggleLike(
      Number(req.params.id),
      { userId: req.user?.id, ip },
    );
    return success(res, result);
  } catch (err) { next(err); }
};

export const publish = async (req, res, next) => {
  try {
    const article = await articleService.publish(req.params.id);
    return success(res, article, '已发布');
  } catch (err) { next(err); }
};