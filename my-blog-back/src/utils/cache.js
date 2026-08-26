/**
 * LRU 内存缓存
 */
import { LRUCache } from 'lru-cache';

const cache = new LRUCache({
  max: 500, // 最多 500 个键
  ttl: 1000 * 60 * 5, // 5 分钟
});

export const get = (key) => cache.get(key);
export const set = (key, value, ttlMs) => {
  if (ttlMs) {
    cache.set(key, value, { ttl: ttlMs });
  } else {
    cache.set(key, value);
  }
};
export const del = (key) => cache.delete(key);
export const clear = () => cache.clear();