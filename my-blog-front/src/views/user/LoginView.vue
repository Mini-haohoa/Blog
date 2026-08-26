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
          <Icon name="key" :size="22" />
        </div>
        <h2 class="auth-title">登录账号</h2>
        <p class="auth-sub">使用用户名或邮箱登录</p>
        <p v-if="registeredHint" class="auth-tip" role="status">
          ✅ {{ registeredHint }}
        </p>
      </div>

      <form @submit.prevent="submit" class="auth-form" novalidate>
        <div class="field" :class="{ 'has-error': errors.username }">
          <label for="login-username">用户名 / 邮箱</label>
          <input
            id="login-username"
            v-model="form.username"
            class="input"
            type="text"
            placeholder="请输入用户名或邮箱"
            autocomplete="username"
            required
            :aria-invalid="!!errors.username"
            :aria-describedby="errors.username ? 'err-username' : undefined"
            @blur="validateUsername"
          />
          <p v-if="errors.username" id="err-username" class="field-error" role="alert">
            {{ errors.username }}
          </p>
        </div>

        <div class="field" :class="{ 'has-error': errors.password }">
          <label for="login-password">密码</label>
          <div class="password-wrap">
            <input
              id="login-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="input"
              placeholder="请输入密码"
              autocomplete="current-password"
              required
              :aria-invalid="!!errors.password"
              :aria-describedby="errors.password ? 'err-password' : undefined"
            />
            <button
              type="button"
              class="toggle-pwd"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <Icon :name="showPassword ? 'close' : 'eye'" :size="16" />
            </button>
          </div>
          <p v-if="errors.password" id="err-password" class="field-error" role="alert">
            {{ errors.password }}
          </p>
        </div>

        <CaptchaInput ref="captchaRef" input-id="login-captcha" @change="onCaptchaChange" />

        <button class="btn btn-submit" type="submit" :disabled="submitting">
          <span v-if="!submitting">登录</span>
          <span v-else class="loading-dots">
            <span></span><span></span><span></span>
          </span>
        </button>

        <p class="links">
          还没有账号？
          <router-link to="/register">立即注册</router-link>
        </p>
      </form>
    </div>
  </main>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { authApi } from '@/api';
import { useUserStore } from '@/stores/user';
import { useToast } from '@/composables/useToast';
import Icon from '@/components/Icon.vue';
import CaptchaInput from '@/components/CaptchaInput.vue';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const toast = useToast();

const form = reactive({ username: '', password: '' });
const submitting = ref(false);
const showPassword = ref(false);
const errors = reactive({ username: '', password: '' });

const captchaRef = ref(null);
const captchaData = ref({ captchaId: '', code: '' });

// 如果从注册页跳转过来,提示用户并自动填充用户名
const registeredHint = computed(() => {
  if (route.query.registered === '1' && route.query.username) {
    return `账号 ${route.query.username} 已注册成功,请登录`;
  }
  return '';
});

onMounted(() => {
  // 自动填充从注册页带过来的用户名
  if (route.query.username) {
    form.username = String(route.query.username);
  }
});

const onCaptchaChange = (data) => {
  captchaData.value = data;
};

const validateUsername = () => {
  if (!form.username.trim()) {
    errors.username = '请输入用户名或邮箱';
    return false;
  }
  errors.username = '';
  return true;
};

const submit = async () => {
  // 客户端验证
  const ok1 = validateUsername();
  if (!form.password) {
    errors.password = '请输入密码';
  } else {
    errors.password = '';
  }
  if (!ok1 || errors.password) {
    toast.warning('请补全登录信息');
    return;
  }
  if (!captchaData.value.code) {
    toast.warning('请输入图形验证码');
    return;
  }

  submitting.value = true;
  try {
    const value = form.username.trim();
    const isEmail = value.includes('@');
    const payload = {
      [isEmail ? 'email' : 'username']: value,
      password: form.password,
      captchaId: captchaData.value.captchaId,
      code: captchaData.value.code,
    };
    const data = await authApi.login(payload);
    userStore.setAuth(data);
    toast.success(`欢迎回来,${data.user?.nickname || data.user?.username || '朋友'}`);
    const redirect = route.query.redirect || '/';
    router.push(redirect);
  } catch (e) {
    const msg = e.message || '登录失败';
    // 验证码错误时刷新图片
    if (msg.includes('验证码')) {
      captchaRef.value?.refresh();
    }
    toast.error(msg);
    // 特定错误聚焦到密码字段
    if (msg.includes('密码') || msg.includes('credential') || msg.includes('wrong')) {
      errors.password = msg;
    } else if (msg.includes('验证码')) {
      // 验证码错误已经提示了,不重复显示
    } else {
      errors.username = msg;
    }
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

.auth-tip {
  margin-top: 10px;
  padding: 8px 14px;
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.3);
  border-radius: 6px;
  color: #16a34a;
  font-size: 13px;
}
[data-theme='dark'] .auth-tip {
  color: #4ade80;
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.25);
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
  gap: 18px;
}

.field label {
  display: block;
  margin-bottom: 6px;
  color: var(--color-text-soft);
  font-size: 13px;
  font-weight: 500;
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

.password-wrap {
  position: relative;
}

.toggle-pwd {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: none;
  color: var(--color-text-fade);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.15s ease;
}

.toggle-pwd:hover {
  color: var(--color-text-strong);
  background: var(--color-card-hover);
}

.btn-submit {
  margin-top: 6px;
  min-height: 44px;
  font-size: 15px;
  font-weight: 500;
}

.loading-dots {
  display: inline-flex;
  gap: 4px;
}

.loading-dots span {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
  animation: dot-bounce 1.2s ease-in-out infinite;
}

.loading-dots span:nth-child(2) { animation-delay: 0.15s; }
.loading-dots span:nth-child(3) { animation-delay: 0.3s; }

@keyframes dot-bounce {
  0%, 80%, 100% { opacity: 0.3; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-4px); }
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