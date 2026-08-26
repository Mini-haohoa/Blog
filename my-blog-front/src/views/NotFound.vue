<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card nf">
      <div class="nf-icon" aria-hidden="true">
        <Icon name="alert" :size="48" />
      </div>
      <h2 class="nf-code">404</h2>
      <p class="nf-msg">你访问的页面不存在或已被移除</p>
      <div class="nf-actions">
        <router-link to="/" class="btn">
          <Icon name="home" :size="14" /> 返回首页
        </router-link>
        <button class="btn btn-ghost" @click="$router.back()">
          <Icon name="arrowLeft" :size="14" /> 返回上一页
        </button>
      </div>
    </div>
  </main>
</template>

<script setup>
import AppHeader from '@/components/AppHeader.vue';
import Icon from '@/components/Icon.vue';
</script>

<style scoped>
.page {
  max-width: 600px;
  margin: 60px auto;
  padding: 0 4vw 40px;
}

.page:focus { outline: none; }

.nf {
  text-align: center;
  padding: 60px 28px;
}

.nf-icon {
  color: var(--color-text-fade);
  margin-bottom: 18px;
  opacity: 0.6;
}

.nf-code {
  font-size: 64px;
  font-weight: 800;
  color: var(--color-text-strong);
  margin-bottom: 8px;
  letter-spacing: -2px;
  line-height: 1;
}

.nf-msg {
  color: var(--color-text-mute);
  margin-bottom: 28px;
  font-size: 15px;
}

.nf-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.nf-actions .btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>