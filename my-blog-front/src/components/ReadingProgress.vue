<!--
  文章阅读进度条
  显示在屏幕顶部，随滚动更新宽度
-->
<template>
  <div
    class="reading-progress"
    role="progressbar"
    aria-label="阅读进度"
    :aria-valuenow="Math.round(progress)"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="bar" :style="{ width: progress + '%' }"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  target: { type: [String, Object], default: '.article-detail' }, // CSS selector 或 ref
});

const progress = ref(0);

const update = () => {
  const el = typeof props.target === 'string'
    ? document.querySelector(props.target)
    : props.target?.value || props.target;
  if (!el) {
    // 退化方案：整页滚动
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progress.value = docHeight > 0
      ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100))
      : 0;
    return;
  }

  const rect = el.getBoundingClientRect();
  const elTop = rect.top + window.scrollY;
  const elHeight = el.offsetHeight;
  const viewportTop = window.scrollY;
  const viewportBottom = viewportTop + window.innerHeight;

  // 从文章顶部进入视口开始计算
  const start = elTop;
  const end = elTop + elHeight - window.innerHeight;

  if (viewportTop < start) {
    progress.value = 0;
  } else if (viewportTop >= end) {
    progress.value = 100;
  } else {
    progress.value = ((viewportTop - start) / (end - start)) * 100;
  }
};

let ticking = false;
const onScroll = () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
    ticking = true;
  }
};

onMounted(() => {
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
});
</script>

<style scoped>
.reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  z-index: 200;
  pointer-events: none;
}

.bar {
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--color-primary) 0%,
    var(--color-accent) 100%
  );
  transition: width 0.1s ease-out;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}
</style>