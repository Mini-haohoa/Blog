/**
 * API 接口集合
 */
import http from './http';

export const authApi = {
  register: (data) => http.post('/auth/register', data),
  login: (data) => http.post('/auth/login', data),
  refresh: (refreshToken) => http.post('/auth/refresh', { refreshToken }),
  logout: () => http.post('/auth/logout'),
};

export const userApi = {
  getMe: () => http.get('/users/me'),
  updateMe: (data) => http.patch('/users/me', data),
  changePassword: (data) => http.patch('/users/me/password', data),
  getById: (id) => http.get(`/users/${id}`),
  getArticles: (id, params) => http.get(`/users/${id}/articles`, { params }),
};

export const articleApi = {
  list: (params) => http.get('/articles', { params }),
  hot: (params) => http.get('/articles/hot', { params }),
  recent: (params) => http.get('/articles/recent', { params }),
  detail: (idOrSlug) => http.get(`/articles/${idOrSlug}`),
  like: (id) => http.post(`/articles/${id}/like`),
  unlike: (id) => http.delete(`/articles/${id}/like`),
  create: (data) => http.post('/articles', data),
  update: (id, data) => http.patch(`/articles/${id}`, data),
  remove: (id) => http.delete(`/articles/${id}`),
  publish: (id) => http.post(`/articles/${id}/publish`),
};

export const categoryApi = {
  list: () => http.get('/categories'),
  detail: (slug) => http.get(`/categories/${slug}`),
  articles: (slug, params) => http.get(`/categories/${slug}/articles`, { params }),
  create: (data) => http.post('/categories', data),
  update: (id, data) => http.patch(`/categories/${id}`, data),
  remove: (id) => http.delete(`/categories/${id}`),
};

export const tagApi = {
  list: () => http.get('/tags'),
  detail: (slug) => http.get(`/tags/${slug}`),
  articles: (slug, params) => http.get(`/tags/${slug}/articles`, { params }),
  create: (data) => http.post('/tags', data),
  update: (id, data) => http.patch(`/tags/${id}`, data),
  remove: (id) => http.delete(`/tags/${id}`),
};

export const commentApi = {
  // 获取某篇文章的评论列表（公开接口，未登录也能用）
  comments: (articleId) => http.get(`/articles/${articleId}/comments`),
  // 发表评论
  create: (articleId, data) => http.post(`/articles/${articleId}/comments`, data),
  // 删除评论（自己/管理员）
  remove: (id) => http.delete(`/comments/${id}`),
  // 后台：评论列表 + 审核
  adminList: (params) => http.get('/comments', { params }),
  audit: (id, data) => http.patch(`/comments/${id}`, data),
};

export const friendlinkApi = {
  list: () => http.get('/friend-links'),
  apply: (data) => http.post('/friend-links/apply', data),
};

export const uploadApi = {
  image: (formData) => http.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  avatar: (formData) => http.post('/upload/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  cover: (formData) => http.post('/upload/cover', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const statsApi = {
  site: () => http.get('/stats/site'),
  dashboard: () => http.get('/stats/dashboard'),
};

export const adminApi = {
  articles: (params) => http.get('/admin/articles', { params }),
  users: (params) => http.get('/admin/users', { params }),
  updateUser: (id, data) => http.patch(`/admin/users/${id}`, data),
  resetPassword: (id, data) => http.post(`/admin/users/${id}/reset-password`, data),
  getConfig: () => http.get('/admin/config'),
  updateConfig: (data) => http.put('/admin/config', data),
  friendLinks: (params) => http.get('/friend-links/admin', { params }),
  auditFriendLink: (id, data) => http.patch(`/friend-links/${id}`, data),
  removeFriendLink: (id) => http.delete(`/friend-links/${id}`),
};

export const captchaApi = {
  // 获取图形验证码 (返回 { captchaId, svg })
  image: () => http.get('/captcha/image'),
  // 调试用：手动校验
  verify: (captchaId, code) => http.post('/captcha/verify', { captchaId, code }),
};