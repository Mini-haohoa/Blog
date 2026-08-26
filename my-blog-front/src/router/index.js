/**
 * 路由配置
 */
import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useToast } from '@/composables/useToast';

const routes = [
  // 前台
  { path: '/', component: () => import('@/views/home/HomeView.vue'), meta: { title: '首页' } },
  { path: '/p/:idOrSlug', component: () => import('@/views/article/ArticleDetail.vue'), meta: { title: '文章' } },
  { path: '/c/:slug', component: () => import('@/views/category/CategoryView.vue'), meta: { title: '分类' } },
  { path: '/t/:slug', component: () => import('@/views/tag/TagView.vue'), meta: { title: '标签' } },
  { path: '/search', component: () => import('@/views/search/SearchView.vue'), meta: { title: '搜索' } },
  { path: '/archive', component: () => import('@/views/archive/ArchiveView.vue'), meta: { title: '归档' } },
  { path: '/about', component: () => import('@/views/about/AboutView.vue'), meta: { title: '关于我' } },
  { path: '/friends', component: () => import('@/views/friends/FriendsView.vue'), meta: { title: '友链' } },
  { path: '/u/:id', component: () => import('@/views/user/UserHome.vue'), meta: { title: '用户' } },

  // 认证
  { path: '/login', component: () => import('@/views/user/LoginView.vue'), meta: { title: '登录', guest: true } },
  { path: '/register', component: () => import('@/views/user/RegisterView.vue'), meta: { title: '注册', guest: true } },

  // 后台（嵌套路由）
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', component: () => import('@/views/admin/Dashboard.vue'), meta: { title: '数据看板' } },
      { path: 'articles', component: () => import('@/views/admin/ArticleList.vue'), meta: { title: '文章管理' } },
      { path: 'articles/new', component: () => import('@/views/admin/ArticleEdit.vue'), meta: { title: '写文章' } },
      { path: 'articles/:id/edit', component: () => import('@/views/admin/ArticleEdit.vue'), meta: { title: '编辑文章' } },
      { path: 'categories', component: () => import('@/views/admin/CategoryMgr.vue'), meta: { title: '分类管理' } },
      { path: 'tags', component: () => import('@/views/admin/TagMgr.vue'), meta: { title: '标签管理' } },
      { path: 'comments', component: () => import('@/views/admin/CommentMgr.vue'), meta: { title: '评论管理' } },
      { path: 'users', component: () => import('@/views/admin/UserMgr.vue'), meta: { title: '用户管理' } },
      { path: 'friend-links', component: () => import('@/views/admin/FriendLinkMgr.vue'), meta: { title: '友链审核' } },
      { path: 'settings', component: () => import('@/views/admin/Settings.vue'), meta: { title: '站点设置' } },
    ],
  },

  // 404
  { path: '/:pathMatch(.*)*', component: () => import('@/views/NotFound.vue'), meta: { title: '404' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0, behavior: 'smooth' };
  },
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const toast = useToast();

  // 设置标题（动态从 siteStore 取站点名）
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 我的个人博客`;
  }

  // 后台权限
  if (to.matched.some((r) => r.meta?.requiresAdmin)) {
    if (!userStore.isLogged) {
      return next({ path: '/login', query: { redirect: to.fullPath } });
    }
    if (!userStore.isAdmin) {
      toast.error('无权限访问后台');
      return next('/');
    }
  }

  // 游客页（已登录用户跳首页）
  if (to.meta?.guest && userStore.isLogged) {
    return next('/');
  }

  next();
});

export default router;