/**
 * Axios 封装
 * - 统一 baseURL
 * - 请求拦截：注入 JWT
 * - 响应拦截：统一错误处理
 */
import axios from 'axios';
import { useUserStore } from '@/stores/user';
import router from '@/router';

// 开发环境走 Vite proxy(/api/* → http://localhost:4000)
// 生产环境可通过 VITE_API_BASE_URL 配置绝对地址
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
});

// 请求拦截
http.interceptors.request.use((config) => {
  const userStore = useUserStore();
  if (userStore.token) {
    config.headers.Authorization = `Bearer ${userStore.token}`;
  }
  console.log('[http]', config.method?.toUpperCase(), config.url, 'token=', userStore.token ? userStore.token.slice(0, 20) + '...' : '(empty)');
  return config;
});

// 响应拦截
http.interceptors.response.use(
  (response) => {
    const data = response.data;
    // 后端统一格式：{ code, message, data }
    if (data && typeof data === 'object' && 'code' in data) {
      if (data.code === 0) {
        return data.data;
      }
      // 业务错误
      const err = new Error(data.message || '请求失败');
      err.code = data.code;
      err.data = data.data;
      throw err;
    }
    return data;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const url = error.config?.url || '';
      console.log('[http-resp]', status, url, 'msg=', data?.message);
      if (status === 401) {
        // 只在「已登录状态」的请求 401 时才认为是登录态失效
        // 登录/注册接口本身的 401（用户名或密码错误）保持原样抛出
        const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');
        // 评论列表/某些接口允许未登录访问查看,401 时不强制跳转,留给业务层处理
        const allowGuest401 = url.includes('/comments');
        if (!isAuthEndpoint && !allowGuest401) {
          const userStore = useUserStore();
          userStore.logout();
          if (router.currentRoute.value.path !== '/login') {
            router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } });
          }
          error.message = '请先登录';
        }
        // 登录/注册/允许游客接口的 401：保留后端返回的真实 message
      } else if (status === 403) {
        error.message = data?.message || '无权限访问';
      } else if (status === 404) {
        error.message = data?.message || '资源不存在';
      } else if (status === 429) {
        error.message = '请求过于频繁，请稍后再试';
      } else if (status >= 500) {
        error.message = '服务器错误，请稍后重试';
      } else {
        error.message = data?.message || `请求失败 (${status})`;
      }
    } else if (error.request) {
      error.message = '网络连接失败';
    }
    return Promise.reject(error);
  }
);

export default http;