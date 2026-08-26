/**
 * 分类控制器
 */
import * as categoryService from '../services/category.service.js';
import * as articleService from '../services/article.service.js';
import { success } from '../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const list = await categoryService.list();
    return success(res, list);
  } catch (err) { next(err); }
};

export const detail = async (req, res, next) => {
  try {
    const cat = await categoryService.getBySlug(req.params.slug);
    return success(res, cat);
  } catch (err) { next(err); }
};

export const articles = async (req, res, next) => {
  try {
    const data = await articleService.list({
      ...req.query,
      category: req.params.slug,
    });
    return success(res, data);
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const cat = await categoryService.create(req.body);
    return success(res, cat, '创建成功');
  } catch (err) { next(err); }
};

export const update = async (req, res, next) => {
  try {
    const cat = await categoryService.update(req.params.id, req.body);
    return success(res, cat, '更新成功');
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await categoryService.remove(req.params.id);
    return success(res, null, '已删除');
  } catch (err) { next(err); }
};