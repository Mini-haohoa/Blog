/**
 * 上传控制器
 */
import fs from 'fs';
import path from 'path';
import config from '../config/index.js';

export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file || !req.file.url) {
      return res.status(400).json({ code: 400, message: '未收到文件', data: null });
    }
    return res.json({
      code: 0,
      message: '上传成功',
      data: { url: req.file.url, filename: path.basename(req.file.url) },
    });
  } catch (err) { next(err); }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file || !req.file.url) {
      return res.status(400).json({ code: 400, message: '未收到文件', data: null });
    }
    return res.json({
      code: 0,
      message: '头像上传成功',
      data: { url: req.file.url },
    });
  } catch (err) { next(err); }
};

export const uploadCover = async (req, res, next) => {
  try {
    if (!req.file || !req.file.url) {
      return res.status(400).json({ code: 400, message: '未收到文件', data: null });
    }
    return res.json({
      code: 0,
      message: '封面上传成功',
      data: { url: req.file.url },
    });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    const { filename } = req.params;
    // 安全：仅允许删除 uploads 下的文件，防止路径穿越
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ code: 400, message: '非法文件名', data: null });
    }
    // 找到文件实际位置
    const subDirs = ['avatar', 'cover', 'content'];
    let removed = false;
    for (const sub of subDirs) {
      const filepath = path.resolve(config.upload.dir, sub, filename);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        removed = true;
        break;
      }
    }
    return res.json({ code: 0, message: removed ? '已删除' : '文件不存在', data: null });
  } catch (err) { next(err); }
};