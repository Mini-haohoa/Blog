<template>
  <div class="dashboard">
    <!-- 数据卡片 -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon icon-article" aria-hidden="true">
          <Icon name="article" :size="22" />
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stats?.articleCount || 0 }}</div>
          <div class="stat-label">已发布文章</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-comment" aria-hidden="true">
          <Icon name="message" :size="22" />
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ pendingComments }}</div>
          <div class="stat-label">待审评论</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-eye" aria-hidden="true">
          <Icon name="eye" :size="22" />
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ todayPv }}</div>
          <div class="stat-label">今日 PV</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-clock" aria-hidden="true">
          <Icon name="clock" :size="22" />
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ runningDays }}</div>
          <div class="stat-label">运行天数</div>
        </div>
      </div>
    </div>

    <!-- 趋势图 -->
    <section class="panel" aria-labelledby="trend-title">
      <h3 id="trend-title" class="panel-title">
        <Icon name="barChart" :size="16" />
        最近 7 天访问趋势
      </h3>
      <TrendChart :data="trend" />
    </section>

    <!-- 最新评论 -->
    <section class="panel" aria-labelledby="comments-title">
      <h3 id="comments-title" class="panel-title">
        <Icon name="message" :size="16" />
        最新评论
      </h3>
      <ul v-if="recentComments.length" class="comment-list">
        <li v-for="c in recentComments" :key="c.id">
          <div class="c-head">
            <b>{{ c.user?.nickname || c.nickname || '匿名' }}</b>
            <span class="c-time">{{ formatDate(c.createdAt) }}</span>
            <span class="c-status" :class="`s-${c.status}`">
              {{ statusText(c.status) }}
            </span>
          </div>
          <div class="c-content">{{ c.content }}</div>
          <div class="c-meta">
            <Icon name="article" :size="11" />
            {{ c.article?.title || '已删除文章' }}
          </div>
        </li>
      </ul>
      <div v-else class="empty-chart">暂无评论</div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import Icon from '@/components/Icon.vue';
import TrendChart from '@/components/TrendChart.vue';
import { statsApi } from '@/api';

const stats = ref(null);
const todayPv = ref(0);
const pendingComments = ref(0);
const recentComments = ref([]);
const trend = ref([]);
const runningDays = ref(0);

onMounted(async () => {
  try {
    const [s, d] = await Promise.all([statsApi.site(), statsApi.dashboard()]);
    stats.value = s;
    runningDays.value = s.runningDays;
    todayPv.value = d.todayPv;
    pendingComments.value = d.pendingComments;
    recentComments.value = d.recentComments;
    trend.value = d.trend;
  } catch (e) {
    console.error(e);
  }
});

const maxPv = () => Math.max(1, ...trend.value.map((t) => t.pv));
const barHeight = (pv) => Math.round((pv / maxPv()) * 100);
const statusText = (s) => ({ 1: '已通过', 0: '待审', '-1': '垃圾' }[s] || '未知');
const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('zh-CN', { hour12: false });
};
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* —— 统计卡片 —— */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.stat-card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 22px;
  display: flex;
  gap: 14px;
  align-items: center;
  transition: all 0.2s ease;
}

.stat-card:hover {
  background: var(--color-card-hover);
  border-color: var(--color-border-strong);
  transform: translateY(-1px);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
}

[data-theme='dark'] .stat-icon {
  color: #0a0a0b;
}

.icon-article { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
.icon-comment { background: linear-gradient(135deg, #f59e0b, #d97706); }
.icon-eye     { background: linear-gradient(135deg, #10b981, #047857); }
.icon-clock   { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: var(--color-text-strong);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.5px;
  line-height: 1.1;
}

.stat-label {
  font-size: 13px;
  color: var(--color-text-mute);
  margin-top: 2px;
}

/* —— 面板 —— */
.panel {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--color-text-strong);
  margin-bottom: 20px;
  font-weight: 600;
}

.panel-title :deep(svg) {
  color: var(--color-text-mute);
}

/* —— 图表 —— */
.chart {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 200px;
  padding: 10px 0 32px;
}

.bar {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  min-width: 32px;
}

.bar-fill {
  width: 70%;
  min-height: 4px;
  background: linear-gradient(to top, var(--color-primary), var(--color-text-mute));
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
  position: relative;
}

.bar:hover .bar-fill {
  background: linear-gradient(to top, var(--color-primary-hover), var(--color-text-strong));
}

.bar-value {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: var(--color-text-mute);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.bar-label {
  position: absolute;
  bottom: -22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: var(--color-text-fade);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.empty-chart {
  text-align: center;
  padding: 60px 20px;
  color: var(--color-text-fade);
  font-size: 13px;
}

/* 旧的纯 CSS 柱状图样式已移除,改用 TrendChart 组件 */

/* —— 评论列表 —— */
.comment-list { list-style: none; }

.comment-list li {
  padding: 14px 0;
  border-bottom: 1px dashed var(--color-border);
}

.comment-list li:last-child {
  border-bottom: none;
}

.c-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.c-head b {
  color: var(--color-text-strong);
  font-weight: 500;
  font-size: 14px;
}

.c-time {
  font-size: 12px;
  color: var(--color-text-fade);
}

.c-status {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  margin-left: auto;
  font-weight: 500;
}

.s-1  { background: rgba(22, 163, 74, 0.12);  color: var(--color-success); }
.s-0  { background: rgba(202, 138, 4, 0.12);  color: var(--color-warning); }
.s-_1 { background: rgba(220, 38, 38, 0.12);  color: var(--color-danger); }

.c-content {
  color: var(--color-text);
  font-size: 13px;
  margin: 4px 0 6px;
  line-height: 1.6;
}

.c-meta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--color-text-fade);
}

.c-meta :deep(svg) {
  flex-shrink: 0;
}
</style>