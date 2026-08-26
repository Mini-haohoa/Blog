/**
 * Slug 生成工具
 * 中文 → 拼音简写（这里是简化版：保留英文，转小写，空格转 -）
 */
export const slugify = (text) => {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-') // 空格/下划线 → -
    .replace(/[^\w\-一-龥]/g, '') // 仅保留字母数字、-、中文
    .replace(/\-+/g, '-')
    .replace(/^\-+|\-+$/g, '')
    .substring(0, 80);
};

/**
 * 生成唯一 slug（若冲突追加随机后缀）
 */
export const uniqueSlug = async (text, existsFn) => {
  let base = slugify(text) || `post-${Date.now()}`;
  let candidate = base;
  let i = 0;
  while (await existsFn(candidate)) {
    i += 1;
    candidate = `${base}-${i}`;
    if (i > 100) {
      candidate = `${base}-${Date.now()}`;
      break;
    }
  }
  return candidate;
};