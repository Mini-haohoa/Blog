/**
 * 标签控制器
 */
import * as tagService from '../services/tag.service.js';
import * as articleService from '../services/article.service.js';
import { success } from '../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const list = await tagService.list();
    return success(res, list);
  } catch (err) { next(err); }
};

export const detail = async (req, res, next) => {
  try {
    const tag = await tagService.getBySlug(req.params.slug);
    return success(res, tag);
  } catch (err) { next(err); }
};

export const articles = async (req, res, next) => {
  try {
    const data = await articleService.list({
      ...req.query,
      tag: req.params.slug,
    });
    return success(res, data);
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const tag = await tagService.create(req.body);
    return success(res, tag, '创建成功');
  } catch (err) { next(err); }
};

export const update = async (req, res, next) => {
  try {
    const tag = await tagService.update(req.params.id, req.body);
    return success(res, tag, '更新成功');
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await tagService.remove(req.params.id);
    return success(res, null, '已删除');
  } catch (err) { next(err); }
};