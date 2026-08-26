/**
 * 图形验证码服务
 * - 使用 svg-captcha 生成
 * - 验证码文本存到 LRU 缓存(项目已有),按 captchaId 取
 * - 5 分钟过期,只能使用一次
 */
import svgCaptcha from 'svg-captcha';
import crypto from 'crypto';
import * as cache from '../utils/cache.js';

const CAPTCHA_TTL = 5 * 60 * 1000; // 5 分钟
const CAPTCHA_PREFIX = 'captcha:';

/**
 * 生成一个 captchaId
 */
const genId = () => {
  return crypto.randomBytes(16).toString('hex');
};

/**
 * 生成验证码
 * 返回 { captchaId, svg }
 */
export const generate = () => {
  const captcha = svgCaptcha.create({
    size: 4,             // 4 个字符
    ignoreChars: '0oO1ilI', // 去掉容易混淆的字符
    noise: 3,            // 干扰线条数
    color: true,         // 彩色字符
    background: '#f5f5f5',
    width: 120,
    height: 40,
    fontSize: 36,
  });

  const id = genId();
  // 保存文本(小写,验证时也忽略大小写)
  cache.set(`${CAPTCHA_PREFIX}${id}`, captcha.text.toLowerCase(), CAPTCHA_TTL);

  return { captchaId: id, svg: captcha.data };
};

/**
 * 校验并消费(校验通过后立即失效,防止重复使用)
 * - 返回 true = 通过, false = 失败
 */
export const verify = (captchaId, code) => {
  if (!captchaId || !code) return false;
  const key = `${CAPTCHA_PREFIX}${captchaId}`;
  const cached = cache.get(key);
  if (!cached) return false;

  // 取出来后立刻删除(一次性)
  cache.del(key);

  return cached === String(code).trim().toLowerCase();
};