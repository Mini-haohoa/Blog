<template>
  <div class="settings">
    <div class="card">
      <h3 class="page-title">
        <Icon name="settings" :size="18" />
        站点设置
      </h3>
      <p class="hint">这些信息将展示在前台「关于我」页面。</p>
      <div class="form">
        <div class="field"><label>站点名称</label><input v-model="form.siteName" class="input" /></div>
        <div class="field"><label>站点描述</label><textarea v-model="form.siteDesc" class="textarea" rows="2"></textarea></div>
        <div class="field"><label>关键词</label><input v-model="form.siteKeywords" class="input" /></div>
        <div class="field"><label>头像 URL</label><input v-model="form.avatar" class="input" /></div>
        <div class="field"><label>备案号</label><input v-model="form.beian" class="input" /></div>
        <div class="field"><label>GitHub</label><input v-model="form.github" class="input" /></div>
        <div class="field"><label>邮箱</label><input v-model="form.email" class="input" /></div>
        <div class="field"><label>微信号</label><input v-model="form.wechat" class="input" /></div>
        <div class="field"><label>QQ</label><input v-model="form.qq" class="input" /></div>
        <div class="field checkbox">
          <input v-model="form.commentAudit" type="checkbox" id="audit" />
          <label for="audit">匿名评论需要审核</label>
        </div>
        <button class="btn" :disabled="saving" @click="save">{{ saving ? '保存中…' : '保存' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { adminApi } from '@/api';
import { useToast } from '@/composables/useToast';
import Icon from '@/components/Icon.vue';

const saving = ref(false);
const form = reactive({
  siteName: '',
  siteDesc: '',
  siteKeywords: '',
  avatar: '',
  beian: '',
  github: '',
  email: '',
  wechat: '',
  qq: '',
  commentAudit: true,
});
const toast = useToast();

const load = async () => {
  try {
    const cfg = await adminApi.getConfig();
    if (cfg) Object.assign(form, cfg);
  } catch (e) {
    toast.error('配置加载失败');
  }
};

const save = async () => {
  saving.value = true;
  try {
    await adminApi.updateConfig(form);
    toast.success('已保存');
  } catch (e) {
    toast.error(e.message || '保存失败');
  } finally {
    saving.value = false;
  }
};

onMounted(load);
</script>

<style scoped>
.settings { max-width: 700px; }

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-strong);
  margin-bottom: 8px;
  font-size: 18px;
  font-weight: 600;
}

.page-title :deep(svg) {
  color: var(--color-text-mute);
}

.hint { color: var(--color-text-mute); font-size: 13px; margin-bottom: 18px; }
.form { display: flex; flex-direction: column; gap: 12px; }
.field label { display: block; font-size: 13px; color: var(--color-text-mute); margin-bottom: 4px; }
.field.checkbox { flex-direction: row; display: flex; align-items: center; gap: 8px; }
.field.checkbox label { margin-bottom: 0; cursor: pointer; }
</style>

<style scoped>
.settings { max-width: 700px; }
h3 { color: var(--color-text-strong); margin-bottom: 8px; }
.hint { color: var(--color-text-mute); font-size: 13px; margin-bottom: 18px; }
.form { display: flex; flex-direction: column; gap: 12px; }
.field label { display: block; font-size: 13px; color: var(--color-text-mute); margin-bottom: 4px; }
.field.checkbox { flex-direction: row; display: flex; align-items: center; gap: 8px; }
.field.checkbox label { margin-bottom: 0; cursor: pointer; }
</style>