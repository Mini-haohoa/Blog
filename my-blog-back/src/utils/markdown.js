/**
 * Markdown 渲染工具
 * Markdown → HTML，并做 XSS 过滤
 */
import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';

// 配置 marked
marked.setOptions({
  gfm: true,
  breaks: false,
  headerIds: true,
  mangle: false,
});

/**
 * 渲染 Markdown → 清理后的 HTML
 */
export const render = (md) => {
  if (!md) return '';
  const rawHtml = marked.parse(md);
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['target', 'rel'],
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'blockquote', 'ul', 'ol', 'li',
      'strong', 'em', 'code', 'pre', 'span',
      'a', 'img', 'br', 'hr',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
    ],
  });
  return cleanHtml;
};

/**
 * 提取纯文本（用于摘要、字数统计）
 */
export const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * 字数统计（中文按字符，英文按单词）
 */
export const countWords = (md) => {
  if (!md) return 0;
  const text = stripHtml(md);
  // 简单的字数统计：中文按字符，英文按空格分词
  const cnChars = (text.match(/[一-龥]/g) || []).length;
  const enWords = (text.match(/[a-zA-Z]+/g) || []).length;
  return cnChars + enWords;
};

/**
 * 预估阅读时长（分钟）
 */
export const estimateReadingTime = (wordCount) => {
  // 中文阅读速度约 300 字/分钟
  return Math.max(1, Math.ceil(wordCount / 300));
};