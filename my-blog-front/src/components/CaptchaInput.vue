<template>
  <div class="captcha-field" :class="{ 'has-error': error }">
    <label :for="inputId">图形验证码 <span class="req">*</span></label>
    <div class="captcha-row">
      <input
        :id="inputId"
        v-model="code"
        class="input captcha-input"
        type="text"
        placeholder="请输入图中字符"
        maxlength="6"
        autocomplete="off"
        :aria-invalid="!!error"
        @input="onInput"
      />
      <div class="captcha-img-wrap" @click="refresh" :title="loading ? '加载中…' : '点击换一张'">
        <div v-if="loading" class="captcha-loading">…</div>
        <div v-else class="captcha-svg" v-html="svg"></div>
      </div>
      <button type="button" class="captcha-refresh" :disabled="loading" @click="refresh" :aria-label="'刷新验证码'">
        <Icon name="refresh" :size="16" />
      </button>
    </div>
    <p v-if="error" class="field-error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted, defineExpose } from 'vue';
import { captchaApi } from '@/api';
import Icon from '@/components/Icon.vue';

const props = defineProps({
  inputId: { type: String, default: 'captcha' },
});
const emit = defineEmits(['change']);

const code = ref('');
const svg = ref('');
const captchaId = ref('');
const loading = ref(false);
const error = ref('');

const refresh = async () => {
  loading.value = true;
  error.value = '';
  code.value = '';
  try {
    const data = await captchaApi.image();
    svg.value = data.svg;
    captchaId.value = data.captchaId;
    emit('change', { captchaId: captchaId.value, code: '' });
  } catch (e) {
    error.value = '验证码加载失败,请刷新';
  } finally {
    loading.value = false;
  }
};

const onInput = () => {
  emit('change', { captchaId: captchaId.value, code: code.value });
};

const setError = (msg) => { error.value = msg; };

const reset = () => {
  code.value = '';
  error.value = '';
  refresh();
};

onMounted(refresh);

defineExpose({ refresh, setError, reset });
</script>

<style scoped>
.captcha-field { width: 100%; }
.captcha-field label {
  display: block;
  margin-bottom: 6px;
  color: var(--color-text-soft);
  font-size: 13px;
  font-weight: 500;
}
.req { color: var(--color-danger); }
.captcha-row {
  display: flex;
  align-items: stretch;
  gap: 8px;
}
.captcha-input {
  flex: 1;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 600;
}
.captcha-img-wrap {
  width: 120px;
  height: 40px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  cursor: pointer;
  overflow: hidden;
  flex-shrink: 0;
}
.captcha-svg {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.captcha-svg :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.captcha-loading {
  font-size: 20px;
  color: var(--color-text-fade);
}
.captcha-refresh {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-card);
  color: var(--color-text-soft);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}
.captcha-refresh:hover:not(:disabled) {
  border-color: var(--color-border-strong);
  color: var(--color-primary);
}
.captcha-refresh:disabled { opacity: 0.6; cursor: not-allowed; }
.has-error .captcha-img-wrap,
.has-error .captcha-refresh { border-color: var(--color-danger); }
.field-error {
  color: var(--color-danger);
  font-size: 12px;
  margin-top: 6px;
}
</style>