<template>
  <section class="comment-section" aria-labelledby="comment-title">
    <h3 id="comment-title" class="title">
      <Icon name="message" :size="18" />
      评论 <span class="count">({{ total }})</span>
    </h3>

    <!-- 未登录提示 -->
    <div v-if="!userStore.isLogged" class="login-tip">
      <div class="login-tip-icon">
        <Icon name="info" :size="18" />
      </div>
      <div class="login-tip-text">
        <div class="login-tip-title">登录后即可参与讨论</div>
        <div class="login-tip-sub">发表评论、回复需要先登录账号</div>
      </div>
      <router-link
        :to="{ path: '/login', query: { redirect: $route.fullPath } }"
        class="btn btn-sm"
      >
        立即登录
      </router-link>
    </div>

    <!-- 评论编辑器 -->
    <div v-else class="editor" :class="{ 'is-reply': replyTo }">
      <label class="sr-only" for="comment-input">发表评论</label>
      <textarea
        id="comment-input"
        v-model="newContent"
        class="textarea"
        :placeholder="replyTo ? `回复 @${replyTo.nickname}…` : '说点什么…'"
        rows="3"
      ></textarea>
      <div class="editor-actions">
        <span class="who">
          作为 <b>{{ userStore.user?.nickname || userStore.user?.username }}</b> 发言
          <span v-if="replyTo" class="reply-context">
            · 回复 <b>@{{ replyTo.nickname }}</b>
            <button class="cancel-reply" @click="replyTo = null" aria-label="取消回复">×</button>
          </span>
        </span>
        <button
          class="btn btn-sm"
          :disabled="!newContent.trim() || submitting"
          @click="submit"
        >
          {{ submitting ? '发送中…' : '发表评论' }}
        </button>
      </div>
    </div>

    <!-- 加载 -->
    <div v-if="loading" class="empty">
      <div class="skeleton" style="height: 60px; margin-bottom: 12px;"></div>
      <div class="skeleton" style="height: 60px;"></div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="comments.length === 0" class="empty">
      <Icon name="message" :size="32" />
      <p class="empty-title">还没有评论</p>
      <p class="empty-sub">来抢沙发,留下第一句想法吧</p>
    </div>

    <!-- 评论列表 -->
    <ul v-else class="comment-list">
      <CommentItem
        v-for="c in comments"
        :key="c.id"
        :comment="c"
        :depth="0"
        :current-user-id="userStore.user?.id"
        @reply="onReply"
      />
    </ul>
  </section>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { commentApi } from '@/api';
import { useUserStore } from '@/stores/user';
import { useToast } from '@/composables/useToast';
import CommentItem from './CommentItem.vue';
import Icon from './Icon.vue';

const props = defineProps({
  articleId: { type: [Number, String], required: true },
});

const router = useRouter();
const userStore = useUserStore();
const toast = useToast();

const comments = ref([]);
const total = ref(0);
const loading = ref(false);
const submitting = ref(false);
const newContent = ref('');
const replyTo = ref(null);

const load = async () => {
  loading.value = true;
  try {
    const list = await commentApi.comments(props.articleId);
    comments.value = Array.isArray(list) ? list : [];
    total.value = countAll(comments.value);
  } catch (e) {
    console.error('加载评论失败:', e);
    comments.value = [];
    total.value = 0;
    toast.error(e.message || '评论加载失败');
  } finally {
    loading.value = false;
  }
};

const countAll = (list) => {
  if (!Array.isArray(list)) return 0;
  let n = list.length;
  list.forEach((c) => {
    if (Array.isArray(c.replies) && c.replies.length) n += countAll(c.replies);
  });
  return n;
};

const findComment = (list, id) => {
  for (const c of list) {
    if (c.id === id) return c;
    if (Array.isArray(c.replies)) {
      const found = findComment(c.replies, id);
      if (found) return found;
    }
  }
  return null;
};

const submit = async () => {
  if (!userStore.isLogged) {
    router.push('/login');
    return;
  }
  if (!newContent.value.trim()) return;

  submitting.value = true;
  const parentId = replyTo.value?.id || null;

  try {
    const data = { content: newContent.value.trim(), parentId };
    const result = await commentApi.create(props.articleId, data);

    const newComment = {
      id: result.id,
      content: result.content,
      nickname: result.nickname,
      avatar: result.avatar,
      website: result.website,
      status: result.status,
      createdAt: result.createdAt || new Date().toISOString(),
      parentId,
      userId: result.userId,
      replies: [],
    };

    if (parentId) {
      const parent = findComment(comments.value, parentId);
      if (parent) {
        parent.replies = parent.replies || [];
        parent.replies.push(newComment);
      }
    } else {
      comments.value.push(newComment);
    }
    total.value = countAll(comments.value);

    newContent.value = '';
    replyTo.value = null;
    toast.success('评论已发布');
    // 重新拉取保证与服务端一致
    load();
  } catch (e) {
    toast.error(e.message || '评论失败');
  } finally {
    submitting.value = false;
  }
};

const onReply = (c) => {
  replyTo.value = c;
  // 滚动到编辑器
  document.getElementById('comment-input')?.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
  });
  document.getElementById('comment-input')?.focus();
};

watch(() => props.articleId, load, { immediate: false });
onMounted(load);
</script>

<style scoped>
.comment-section {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--color-border);
}

.title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  color: var(--color-text-strong);
  margin-bottom: 22px;
  font-weight: 600;
}

.count {
  color: var(--color-text-fade);
  font-size: 14px;
  font-weight: 400;
}

.login-tip {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--color-card);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  margin-bottom: 24px;
  font-size: 13px;
  color: var(--color-text-soft);
}

.login-tip-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-card-hover);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  flex-shrink: 0;
}

.login-tip-text {
  flex: 1;
  min-width: 0;
}

.login-tip-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-strong);
  line-height: 1.4;
}

.login-tip-sub {
  font-size: 12px;
  color: var(--color-text-mute);
  margin-top: 2px;
  line-height: 1.5;
}

.login-tip .btn {
  margin-left: auto;
  flex-shrink: 0;
}

.editor {
  margin-bottom: 28px;
}

.editor.is-reply .textarea {
  border-color: var(--color-accent);
}

.editor-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  flex-wrap: wrap;
  gap: 8px;
}

.who {
  font-size: 13px;
  color: var(--color-text-mute);
}

.who b {
  color: var(--color-text-strong);
  margin: 0 2px;
  font-weight: 500;
}

.reply-context {
  color: var(--color-text-soft);
}

.reply-context b {
  color: var(--color-accent);
}

.cancel-reply {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-left: 4px;
  background: var(--color-card-hover);
  border: none;
  border-radius: 50%;
  color: var(--color-text-fade);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.cancel-reply:hover {
  color: var(--color-danger);
  background: var(--color-card-hover);
}

.empty {
  text-align: center;
  padding: 48px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  color: var(--color-text-fade);
  opacity: 0.5;
  margin-bottom: 12px;
}

.empty-title {
  color: var(--color-text-strong);
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 4px;
}

.empty-sub {
  color: var(--color-text-mute);
  font-size: 13px;
}

.comment-list {
  list-style: none;
}

/* 屏幕阅读器专用 */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>