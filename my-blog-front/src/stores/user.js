/**
 * 用户状态管理
 */
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, userApi } from '@/api';

const TOKEN_KEY = 'blog_token';
const REFRESH_KEY = 'blog_refresh';
const USER_KEY = 'blog_user';

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '');
  const refreshToken = ref(localStorage.getItem(REFRESH_KEY) || '');
  const user = ref(JSON.parse(localStorage.getItem(USER_KEY) || 'null'));

  const isLogged = computed(() => !!token.value);
  const isAdmin = computed(() => user.value?.role === 'admin');

  const setAuth = ({ accessToken, refreshToken: rt, user: u }) => {
    token.value = accessToken;
    refreshToken.value = rt;
    user.value = u;
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, rt);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  };

  const setUser = (u) => {
    user.value = u;
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  };

  const logout = () => {
    token.value = '';
    refreshToken.value = '';
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  };

  const refreshProfile = async () => {
    try {
      const u = await userApi.getMe();
      setUser(u);
      return u;
    } catch (e) {
      // 忽略错误
    }
  };

  return {
    token, refreshToken, user,
    isLogged, isAdmin,
    setAuth, setUser, logout, refreshProfile,
  };
});