import { create } from 'zustand';
import httpClient from '../core/httpClient';
import { ApiConstants } from '../core/api';
import { readCache, writeCache, CacheKeys } from '../core/persistentCache';
import { prefetchImages } from '../components/CachedImage';

// Баннеры главной, расставленные в админке («Ana Sayfa Bannerları»). Пока
// ни одного нет, главная остаётся меню, как раньше. Сохранённый снимок
// показываем максимум 6 часов — как акции.
const TTL_MS = 6 * 60 * 60 * 1000;

export const useHomeBannerStore = create((set, get) => ({
  banners: [],
  grid: null,
  hydrated: false,
  // Снимок с прошлого запуска был (пусть и без баннеров) — ждать сеть,
  // чтобы решить, какую главную показать, не нужно.
  known: false,
  // true после первого ответа сервера — или ошибки: тогда главная остаётся меню
  loaded: false,
  loadedAt: 0,

  hydrate: async () => {
    if (get().hydrated) return;
    const cached = await readCache(CacheKeys.homeBanners, TTL_MS);
    set((s) => {
      if (s.loaded || !Array.isArray(cached?.banners)) return { hydrated: true };
      return { hydrated: true, known: true, banners: cached.banners, grid: cached.grid || null };
    });
  },

  load: async () => {
    try {
      const res = await httpClient.get(ApiConstants.homeBanners);
      const data = res.data?.data || {};
      const banners = Array.isArray(data.banners) ? data.banners : [];
      set({ banners, grid: data.grid || null, loaded: true, known: true, loadedAt: Date.now() });
      writeCache(CacheKeys.homeBanners, { banners, grid: data.grid || null });
      prefetchImages(banners.filter((b) => b.mediaType !== 'video').map((b) => b.thumbUrl || b.mediaUrl));
    } catch (e) {
      console.warn('[SushiTime] loadHomeBanners error:', e.message);
      set({ loaded: true, loadedAt: Date.now() });
    }
  },
}));
