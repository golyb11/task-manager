import { Feather, Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Task } from '../types';
import { colors, getStatusColor, hexToRgba, shadows } from '../utils/theme';
import { useTranslation } from '../utils/translations';

interface Props {
  task: Task;
  onPress: (task: Task) => void;
}

const formatTaskDateTime = (dateIso: string, time: string, language: 'en' | 'ru'): string => {
  const locale = language === 'ru' ? ru : enUS;
  let dateLabel = '';
  try {
    dateLabel = format(parseISO(dateIso), 'd MMM yyyy', { locale });
  } catch {
    dateLabel = dateIso;
  }
  return `${dateLabel} • ${time}`;
};

const TaskCardComponent: React.FC<Props> = ({ task, onPress }) => {
  const { tStatus, language } = useTranslation();
  const statusColor = getStatusColor(task.status);

  return (
    <Pressable
      onPress={() => onPress(task)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      android_ripple={{ color: hexToRgba(colors.primary, 0.08) }}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        <View style={[styles.badge, { backgroundColor: hexToRgba(statusColor, 0.14) }]}>
          <View style={[styles.badgeDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.badgeText, { color: statusColor }]}>{tStatus(task.status)}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Feather name="map-pin" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText} numberOfLines={1}>
          {task.location}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText} numberOfLines={1}>
          {formatTaskDateTime(task.date, task.time, language)}
        </Text>
      </View>
    </Pressable>
  );
};

export const TaskCard = memo(TaskCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...shadows.card,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.997 }],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginRight: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
});
