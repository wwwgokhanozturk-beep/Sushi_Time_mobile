import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing } from '../core/theme';
import { RESTAURANT_ADDRESS, RESTAURANT_LAT, RESTAURANT_LNG } from '../core/constants';

const LABEL = 'Sushi Time';
const LL = `${RESTAURANT_LAT},${RESTAURANT_LNG}`;
const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${LL}`;

// «Мы на карте», как на сайте: iPhone открывает свои Карты, Android —
// выбор приложения карт по geo:; если на Android карт нет — Google Maps в
// браузере.
async function openMap() {
  const url = Platform.OS === 'ios'
    ? `https://maps.apple.com/?q=${encodeURIComponent(LABEL)}&ll=${LL}`
    : `geo:${LL}?q=${LL}(${encodeURIComponent(LABEL)})`;
  try {
    await Linking.openURL(url);
  } catch {
    Linking.openURL(GOOGLE_MAPS_URL).catch(() => {});
  }
}

export default function RestaurantMapCard({ style }) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={openMap}
      accessibilityRole="button"
      accessibilityLabel={`${t('find_us_on_map')}: ${RESTAURANT_ADDRESS}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.pin}>
        <Ionicons name="location" size={22} color={Colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{t('find_us_on_map')}</Text>
        <Text style={styles.address} numberOfLines={2}>{RESTAURANT_ADDRESS}</Text>
      </View>
      <View style={styles.go}>
        <Ionicons name="arrow-forward" size={18} color="#fff" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: Radius.lg,
    ...Shadows.sm,
  },
  pressed: { opacity: 0.85 },
  pin: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  address: { fontSize: 13, lineHeight: 18, color: Colors.textSecondary },
  go: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.xs,
  },
});
