import React, { memo } from 'react';
import { PixelRatio, Pressable, StyleSheet, View } from 'react-native';
import { PromoMedia } from './PromoMedia';
import { Colors, Radius } from '../core/theme';

// Сетка баннеров главной: у каждого баннера своё место и размер, отдельно
// для телефона (2 колонки) и для большого экрана (4) — как расставили в
// админке. Сервер присылает и саму сетку (`grid`), это — запас.
const FALLBACK_GRID = {
  desktop: { cols: 4, cellRatio: 1 },
  mobile: { cols: 2, cellRatio: 1 },
};
const GAP = { desktop: 16, mobile: 10 };
// С этой ширины сетки берём раскладку компьютера — как сайт (768 px окна).
const DESKTOP_FROM = 700;
// Маленькой копии фото хватает, пока баннер не шире этого числа точек экрана.
const THUMB_ENOUGH_PX = 1000;

// Рамка показывает фото или видео «cover» с точкой фокуса и увеличением из
// админки — то же правило, что CSS object-fit: cover + object-position на
// сайте. Возвращает коробку медиа внутри рамки.
export function coverRect(frameW, frameH, mediaW, mediaH, fit) {
  const fx = (fit?.x ?? 50) / 100;
  const fy = (fit?.y ?? 50) / 100;
  const zoom = fit?.zoom ?? 1;
  const scale = Math.max(frameW / mediaW, frameH / mediaH) * zoom;
  const width = mediaW * scale;
  const height = mediaH * scale;
  return { left: (frameW - width) * fx, top: (frameH - height) * fy, width, height };
}

const hasLink = (link) => Boolean(link?.kind && link.kind !== 'none');

const Tile = memo(function Tile({ banner, frame, fit, paused, onPress }) {
  const known = banner.mediaWidth > 0 && banner.mediaHeight > 0;
  const box = known ? coverRect(frame.width, frame.height, banner.mediaWidth, banner.mediaHeight, fit) : null;
  const mediaStyle = box ? { position: 'absolute', ...box } : StyleSheet.absoluteFill;
  const isVideo = banner.mediaType === 'video';
  const small = frame.width * PixelRatio.get() <= THUMB_ENOUGH_PX;
  const imageUri = !isVideo && small && banner.thumbUrl ? banner.thumbUrl : banner.mediaUrl;
  const tappable = hasLink(banner.link);

  return (
    <Pressable
      onPress={tappable ? () => onPress(banner) : undefined}
      disabled={!tappable}
      accessibilityRole={tappable ? 'button' : 'image'}
      accessibilityLabel={banner.name || undefined}
      style={({ pressed }) => [
        styles.tile,
        { left: frame.left, top: frame.top, width: frame.width, height: frame.height },
        pressed && styles.pressed,
      ]}
    >
      <PromoMedia
        uri={isVideo ? banner.mediaUrl : imageUri}
        mediaType={banner.mediaType}
        posterUrl={isVideo ? banner.thumbUrl || undefined : undefined}
        muted
        paused={paused}
        clipped
        style={mediaStyle}
        contentFit="cover"
      />
    </Pressable>
  );
});

// visibleTop / visibleBottom — видимая часть экрана в координатах сетки:
// видео играет, только пока его баннер на экране и `active` (вкладка открыта).
export default function HomeBannerGrid({ banners, grid, width, visibleTop = 0, visibleBottom = 0, active = true, onPress }) {
  if (!width || !banners?.length) return null;
  const device = width >= DESKTOP_FROM ? 'desktop' : 'mobile';
  const { cols, cellRatio } = (grid || FALLBACK_GRID)[device] || FALLBACK_GRID[device];
  const gap = GAP[device];
  const col = (width - gap * (cols - 1)) / cols;
  const row = col * cellRatio;

  const tiles = banners
    .filter((b) => b.layout?.[device])
    .map((b) => {
      const { x, y, w, h } = b.layout[device];
      return {
        banner: b,
        frame: {
          left: x * (col + gap),
          top: y * (row + gap),
          width: w * col + (w - 1) * gap,
          height: h * row + (h - 1) * gap,
        },
      };
    });
  const height = tiles.reduce((m, t) => Math.max(m, t.frame.top + t.frame.height), 0);

  return (
    <View style={{ width, height }}>
      {tiles.map(({ banner, frame }) => (
        <Tile
          key={banner._id}
          banner={banner}
          frame={frame}
          fit={banner.fit?.[device]}
          paused={!active || frame.top >= visibleBottom || frame.top + frame.height <= visibleTop}
          onPress={onPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.divider,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
});
