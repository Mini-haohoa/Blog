<!--
  访问趋势图 - 基于 Chart.js
  支持柱状图 / 折线图切换
-->
<template>
  <div class="trend-chart-wrap">
    <div class="chart-toolbar">
      <div class="chart-type-toggle" role="tablist" aria-label="图表类型">
        <button
          v-for="t in types"
          :key="t.value"
          role="tab"
          :aria-selected="type === t.value"
          :class="['toggle-btn', { active: type === t.value }]"
          @click="setType(t.value)"
        >
          <Icon :name="t.icon" :size="13" />
          {{ t.label }}
        </button>
      </div>
      <div v-if="total" class="chart-summary">
        <span class="sum-label">7 天总访问</span>
        <b class="sum-value">{{ total }}</b>
      </div>
    </div>

    <div v-if="!data.length" class="empty">
      <Icon name="barChart" :size="32" />
      <p>暂无访问数据</p>
    </div>

    <div v-else class="chart-container">
      <canvas ref="canvasEl" :aria-label="ariaLabel" role="img"></canvas>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import {
  Chart,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
} from 'chart.js';
import Icon from './Icon.vue';

// 按需注册 Chart.js 模块,减小 bundle 体积
Chart.register(
  BarController,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Filler,
);

const props = defineProps({
  data: { type: Array, default: () => [] },
  // 数据格式: [{ date: '2026-06-25', pv: 100 }, ...]
});

const types = [
  { value: 'bar',  label: '柱状图', icon: 'barChart' },
  { value: 'line', label: '折线图', icon: 'chart' },
];

const type = ref('bar');
const canvasEl = ref(null);
let chartInstance = null;

const labels = computed(() => props.data.map((d) => formatLabel(d.date)));
const values = computed(() => props.data.map((d) => Number(d.pv) || 0));
const total = computed(() => values.value.reduce((a, b) => a + b, 0));
const max = computed(() => Math.max(1, ...values.value));

const ariaLabel = computed(() =>
  `最近 ${props.data.length} 天访问趋势,共 ${total.value} 次访问`,
);

const formatLabel = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

// 从 CSS 变量取颜色(适配深浅主题)
const getCssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const buildConfig = () => {
  const textColor = getCssVar('--color-text-mute') || '#64748b';
  const gridColor = getCssVar('--color-border') || 'rgba(0,0,0,0.08)';
  const primary = getCssVar('--color-primary') || '#18181b';
  const accent = getCssVar('--color-accent') || '#ec4899';

  const isLine = type.value === 'line';

  return {
    type: isLine ? 'line' : 'bar',
    data: {
      labels: labels.value,
      datasets: [
        {
          label: '访问量 (PV)',
          data: values.value,
          backgroundColor: isLine
            ? (ctx) => {
                const { chart } = ctx;
                const { ctx: c, chartArea } = chart;
                if (!chartArea) return accent;
                const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(236, 72, 153, 0.35)');
                gradient.addColorStop(1, 'rgba(236, 72, 153, 0.02)');
                return gradient;
              }
            : primary,
          borderColor: isLine ? accent : 'transparent',
          borderWidth: isLine ? 2 : 0,
          borderRadius: isLine ? 0 : 6,
          tension: 0.35,
          fill: isLine,
          pointBackgroundColor: accent,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: isLine ? 4 : 0,
          pointHoverRadius: isLine ? 6 : 0,
          barThickness: 'flex',
          maxBarThickness: 32,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 600,
        easing: 'easeOutQuart',
      },
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: getCssVar('--color-text-strong') || '#18181b',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 10,
          cornerRadius: 6,
          displayColors: false,
          callbacks: {
            label: (ctx) => `${ctx.parsed.y} 次访问`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: {
            color: textColor,
            font: { size: 11 },
          },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.ceil(max.value * 1.2),
          grid: {
            color: gridColor,
            drawBorder: false,
          },
          ticks: {
            color: textColor,
            font: { size: 11 },
            precision: 0,
            stepSize: Math.max(1, Math.ceil(max.value / 4)),
          },
          border: { display: false },
        },
      },
    },
  };
};

const render = async () => {
  if (!canvasEl.value) return;
  await nextTick();
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  chartInstance = new Chart(canvasEl.value, buildConfig());
};

const setType = (t) => {
  if (type.value === t) return;
  type.value = t;
  render();
};

// 主题切换时重新渲染以应用新颜色
const themeObserver = new MutationObserver(() => render());

onMounted(() => {
  render();
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
});

onBeforeUnmount(() => {
  themeObserver.disconnect();
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});

// 数据变化时重新渲染
watch(() => props.data, render, { deep: true });
</script>

<style scoped>
.trend-chart-wrap {
  width: 100%;
}

.chart-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 10px;
}

.chart-type-toggle {
  display: inline-flex;
  background: var(--color-card-hover);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 3px;
  gap: 2px;
}

.toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  font-size: 13px;
  background: transparent;
  border: none;
  border-radius: 7px;
  color: var(--color-text-mute);
  cursor: pointer;
  transition: all 0.18s ease;
  min-height: 30px;
}

.toggle-btn:hover {
  color: var(--color-text-strong);
}

.toggle-btn.active {
  background: var(--color-card);
  color: var(--color-text-strong);
  font-weight: 500;
  box-shadow: var(--shadow-card);
}

.chart-summary {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: 13px;
}

.sum-label {
  color: var(--color-text-fade);
}

.sum-value {
  color: var(--color-text-strong);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  font-size: 16px;
}

.chart-container {
  position: relative;
  height: 240px;
  width: 100%;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--color-text-fade);
  font-size: 13px;
}

.empty :deep(svg) {
  margin-bottom: 10px;
  opacity: 0.5;
}
</style>