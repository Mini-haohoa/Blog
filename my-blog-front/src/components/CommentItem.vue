<template>
  <li class="comment-item" :class="{ 'is-reply': depth > 0, 'is-pending': isPending }">
    <div class="avatar-wrap">
      <img
        v-if="comment.avatar"
        :src="comment.avatar"
        :alt="comment.nickname"
        class="avatar"
        loading="lazy"
      />
      <span v-else class="avatar-fallback" aria-hidden="true">
        {{ (comment.nickname || '匿')[0] }}
      </span>
    </div>
    <div class="body">
      <div class="head">
        <b>{{ comment.nickname }}</b>
        <time class="time" :datetime="comment.createdAt">
          {{ formatDate(comment.createdAt) }}
        </time>
        <span v-if="isPending" class="pending-badge">
          <Icon name="clock" :size="11" /> 待审核
        </span>
      </div>
      <div class="content">{{ comment.content }}</div>
      <div class="actions">
        <button
          v-if="!isPending && depth < 1"
          class="reply-btn"
          :class="{ 'reply-guest': !userStore.isLogged }"
          @click="handleReply"
          aria-label="回复此评论"
        >
          <Icon name="message" :size="12" /> {{ userStore.isLogged ? '回复' : '登录后回复' }}
        </button>
      </div>
      <ul v-if="comment.replies?.length" class="reply-list">
        <CommentItem
          v-for="r in comment.replies"
          :key="r.id"
          :comment="r"
          :depth="depth + 1"
          :current-user-id="currentUserId"
          @reply="$emit('reply', $event)"
        />
      </ul>
    </div>
  </li>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import Icon from './Icon.vue';

const props = defineProps({
  comment: { type: Object, required: true },
  depth: { type: Number, default: 0 },
  currentUserId: { type: [Number, null], default: null },
});
const emit = defineEmits(['reply']);

const router = useRouter();
const userStore = useUserStore();

const handleReply = () => {
  if (!userStore.isLogged) {
    router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } });
    return;
  }
  emit('reply', props.comment);
};

const isPending = computed(() => {
  return props.comment.status === 0
    && props.currentUserId != null
    && props.comment.userId === props.currentUserId;
});

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  const now = Date.now();
  const diff = (now - date.getTime()) / 1000;
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} 天前`;
  // 超过 7 天显示绝对日期
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
</script>

<style scoped>
.comment-item {
  display: flex;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px dashed var(--color-border);
}

.avatar,
.avatar-fallback {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

[data-theme='dark'] .avatar-fallback {
  color: #0a0a0b;
}

.body {
  flex: 1;
  min-width: 0;
}

.head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 4px;
}

.head b {
  color: var(--color-text-strong);
  font-weight: 500;
}

.time {
  font-size: 12px;
  color: var(--color-text-fade);
}

.content {
  color: var(--color-text);
  line-height: 1.7;
  word-break: break-word;
  font-size: 14px;
}

.actions {
  margin-top: 6px;
}

.reply-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: 12px;
  color: var(--color-text-fade);
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.reply-btn:hover {
  color: var(--color-accent);
  background: var(--color-card-hover);
}

.reply-guest {
  color: var(--color-text-fade);
  opacity: 0.7;
}

.reply-guest:hover {
  color: var(--color-primary);
  background: transparent;
  opacity: 1;
}

.is-reply {
  padding-left: 0;
  border-bottom: none;
  border-top: 1px dashed var(--color-border);
  margin-top: 10px;
}

.reply-list {
  list-style: none;
  margin-top: 10px;
}

.pending-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(202, 138, 4, 0.12);
  color: var(--color-warning);
  font-size: 11px;
  font-weight: 500;
  border: 1px solid rgba(202, 138, 4, 0.3);
}

.is-pending .content {
  color: var(--color-text-mute);
}
</style>