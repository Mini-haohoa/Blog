<template>
  <main id="main-content" class="auth-page" tabindex="-1">
    <div class="back-home">
      <router-link to="/" class="back-home-btn" aria-label="返回首页">
        <Icon name="home" :size="16" />
        <span>返回首页</span>
      </router-link>
    </div>

    <div class="card auth-card">
      <div class="auth-header">
        <div class="auth-icon" aria-hidden="true">
          <Icon name="sparkles" :size="22" />
        </div>
        <h2 class="auth-title">注册账号</h2>
        <p class="auth-sub">加入社区,开启你的博客之旅</p>
      </div>

      <form @submit.prevent="submit" class="auth-form" novalidate>
        <div class="field" :class="{ 'has-error': errors.username }">
          <label for="reg-username">用户名 <span class="req">*</span></label>
          <input
            id="reg-username"
            v-model="form.username"
            class="input"
            placeholder="3-20 位字母/数字/下划线"
            autocomplete="username"
            required
            :aria-invalid="!!errors.username"
            :aria-describedby="errors.username ? 'reg-err-username' : undefined"
          />
          <p v-if="errors.username" id="reg-err-username" class="field-error" role="alert">
            {{ errors.username }}
          </p>
        </div>

        <div class="field" :class="{ 'has-error': errors.email }">
          <label for="reg-email">邮箱 <span class="req">*</span></label>
          <input
            id="reg-email"
            v-model="form.email"
            type="email"
            class="input"
            placeholder="you@example.com"
            autocomplete="email"
            required
            :aria-invalid="!!errors.email"
            :aria-describedby="errors.email ? 'reg-err-email' : undefined"
          />
          <p v-if="errors.email" id="reg-err-email" class="field-error" role="alert">
            {{ errors.email }}
          </p>
        </div>

        <div class="field">
          <label for="reg-nickname">昵称（可选）</label>
          <input
            id="reg-nickname"
            v-model="form.nickname"
            class="input"
            placeholder="留空将使用用户名"
            autocomplete="nickname"
          />
        </div>

        <div class="field" :class="{ 'has-error': errors.password }">
          <label for="reg-password">密码 <span class="req">*</span></label>
          <input
            id="reg-password"
            v-model="form.password"
            type="password"
            class="input"
            placeholder="至少 6 位"
            autocomplete="new-password"
            required
            :aria-invalid="!!errors.password"
            :aria-describedby="errors.password ? 'reg-err-password' : undefined"
          />
          <p v-if="errors.password" id="reg-err-password" class="field-error" role="alert">
            {{ errors.password }}
          </p>
        </div>

        <CaptchaInput ref="captchaRef" input-id="reg-captcha" @change="onCaptchaChange" />

        <button class="btn btn-submit" type="submit" :disabled="submitting">
          {{ submitting ? '注册中…' : '注册' }}
        </button>

        <p class="links">
          已有账号？
          <router-link to="/login">立即登录</router-link>
        </p>
      </form>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authApi } from '@/api';
import { useUserStore } from '@/stores/user';
import { useToast } from '@/composables/useToast';
import Icon from '@/components/Icon.vue';
import CaptchaInput from '@/components/CaptchaInput.vue';

const router = useRouter();
const userStore = useUserStore();
const toast = useToast();

const form = reactive({ username: '', email: '', nickname: '', password: '' });
const submitting = ref(false);
const errors = reactive({ username: '', email: '', password: '' });

const captchaRef = ref(null);
const captchaData = ref({ captchaId: '', code: '' });

const onCaptchaChange = (data) => {
  captchaData.value = data;
};

const submit = async () => {
  // 客户端验证
  errors.username = '';
  errors.email = '';
  errors.password = '';

  if (!/^[A-Za-z0-9_]{3,20}$/.test(form.username)) {
    errors.username = '用户名需为 3-20 位字母/数字/下划线';
  }
  if (!/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(form.email)) {
    errors.email = '请输入有效的邮箱地址';
  }
  if (form.password.length < 6) {
    errors.password = '密码至少 6 位';
  }
  if (errors.username || errors.email || errors.password) {
    toast.warning('请检查表单填写');
    return;
  }
  if (!captchaData.value.code) {
    toast.warning('请输入图形验证码');
    return;
  }

  submitting.value = true;
  try {
    await authApi.register({
      username: form.username,
      email: form.email,
      nickname: form.nickname || form.username,
      password: form.password,
      captchaId: captchaData.value.captchaId,
      code: captchaData.value.code,
    });
    toast.success('注册成功,请使用新账号登录');
    // 注册成功不自动登录,跳转到登录页让用户主动登录
    const username = form.username;
    router.push({
      path: '/login',
      query: { registered: 1, username },
    });
  } catch (e) {
    const msg = e.message || '注册失败';
    if (msg.includes('验证码')) {
      captchaRef.value?.refresh();
    }
    toast.error(msg);
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  position: relative;
}

.auth-page:focus { outline: none; }

.back-home {
  position: absolute;
  top: 24px;
  left: 24px;
}
.back-home-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 8px;
  background: var(--color-card);
  border: 1px solid var(--color-border);
  color: var(--color-text-soft);
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s ease;
}
.back-home-btn:hover {
  border-color: var(--color-border-strong);
  color: var(--color-primary);
  background: var(--color-card-hover);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px;
}

.auth-header {
  text-align: center;
  margin-bottom: 28px;
}

.auth-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  background: var(--color-card-hover);
  border: 1px solid var(--color-border-strong);
  border-radius: 50%;
  margin-bottom: 16px;
  color: var(--color-primary);
}

[data-theme='dark'] .auth-icon {
  color: var(--color-text-strong);
}

.auth-title {
  color: var(--color-text-strong);
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 6px;
}

.auth-sub {
  color: var(--color-text-mute);
  font-size: 13px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field label {
  display: block;
  margin-bottom: 6px;
  color: var(--color-text-soft);
  font-size: 13px;
  font-weight: 500;
}

.req {
  color: var(--color-danger);
}

.field.has-error .input {
  border-color: var(--color-danger);
}

.field.has-error .input:focus {
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.2);
}

.field-error {
  color: var(--color-danger);
  font-size: 12px;
  margin-top: 6px;
}

.btn-submit {
  margin-top: 6px;
  min-height: 44px;
  font-size: 15px;
  font-weight: 500;
}

.links {
  text-align: center;
  margin-top: 4px;
  font-size: 13px;
  color: var(--color-text-mute);
}

.links a {
  color: var(--color-text-strong);
  font-weight: 500;
}

.links a:hover {
  color: var(--color-accent);
}
</style>