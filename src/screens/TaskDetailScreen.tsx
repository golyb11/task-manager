import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format, parseISO } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppStore } from '../store/useAppStore';
import type { RootStackParamList, TaskStatus } from '../types';
import { colors, getStatusColor, hexToRgba, shadows } from '../utils/theme';
import { useTranslation } from '../utils/translations';

type Nav = NativeStackNavigationProp<RootStackParamList, 'TaskDetail'>;
type RouteProps = RouteProp<RootStackParamList, 'TaskDetail'>;

const STATUS_BUTTONS: TaskStatus[] = ['In Progress', 'Completed', 'Cancelled'];

export const TaskDetailScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProps>();
  const insets = useSafeAreaInsets();
  const { t, tStatus, language } = useTranslation();

  const task = useAppStore((state) => state.tasks.find((tk) => tk.id === route.params.taskId));
  const updateTaskStatus = useAppStore((state) => state.updateTaskStatus);
  const deleteTask = useAppStore((state) => state.deleteTask);

  const dateLocale = language === 'ru' ? ru : enUS;

  if (!task) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <Header title={t('taskDetails')} onBack={() => navigation.goBack()} backLabel={t('back')} />
        <Feather name="alert-circle" size={48} color={colors.textSecondary} />
        <Text style={styles.missingText}>—</Text>
      </View>
    );
  }

  const formattedDate = (() => {
    try {
      return format(parseISO(task.date), 'd MMMM yyyy', { locale: dateLocale });
    } catch {
      return task.date;
    }
  })();

  const handleStatusPress = (status: TaskStatus) => {
    if (status === task.status) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    updateTaskStatus(task.id, status);
  };

  const handleDelete = () => {
    Alert.alert(
      t('deleteAlertTitle'),
      t('deleteAlertMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
              () => undefined,
            );
            deleteTask(task.id);
            navigation.popToTop();
          },
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Header title={t('taskDetails')} onBack={() => navigation.goBack()} backLabel={t('back')} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: hexToRgba(getStatusColor(task.status), 0.14) },
              ]}
            >
              <View style={[styles.badgeDot, { backgroundColor: getStatusColor(task.status) }]} />
              <Text style={[styles.badgeText, { color: getStatusColor(task.status) }]}>
                {tStatus(task.status)}
              </Text>
            </View>
          </View>
          {task.description ? <Text style={styles.taskDescription}>{task.description}</Text> : null}
        </View>

        <Text style={styles.sectionTitle}>{t('detailsSection')}</Text>
        <View style={styles.card}>
          <DetailRow
            icon="calendar"
            label={t('dateLabel')}
            value={`${formattedDate} • ${task.time}`}
            divider
          />
          <DetailRow icon="map-pin" label={t('locationLabel')} value={task.location} />
        </View>

        <Text style={styles.sectionTitle}>{t('updateStatusSection')}</Text>
        <View style={styles.statusRow}>
          {STATUS_BUTTONS.map((status) => {
            const active = task.status === status;
            const accent = getStatusColor(status);
            return (
              <Pressable
                key={status}
                onPress={() => handleStatusPress(status)}
                style={({ pressed }) => [
                  styles.statusButton,
                  active
                    ? { backgroundColor: accent, borderColor: accent }
                    : { borderColor: accent },
                  pressed && styles.statusButtonPressed,
                ]}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    { color: active ? '#FFFFFF' : accent },
                  ]}
                  numberOfLines={1}
                >
                  {tStatus(status)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, styles.dangerSectionTitle]}>{t('dangerZoneSection')}</Text>
        <Pressable
          onPress={handleDelete}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
        >
          <Feather name="trash-2" size={18} color="#FFFFFF" />
          <Text style={styles.deleteButtonText}>{t('deleteTask')}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

interface HeaderProps {
  title: string;
  backLabel: string;
  onBack: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, backLabel, onBack }) => (
  <View style={styles.header}>
    <Pressable onPress={onBack} hitSlop={12} style={styles.backButton}>
      <Ionicons name="chevron-back" size={26} color={colors.primary} />
      <Text style={styles.backText}>{backLabel}</Text>
    </Pressable>
    <Text style={styles.headerTitle}>{title}</Text>
    <View style={styles.headerSpacer} />
  </View>
);

interface DetailRowProps {
  icon: 'calendar' | 'map-pin';
  label: string;
  value: string;
  divider?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ icon, label, value, divider }) => (
  <View style={[styles.detailRow, divider && styles.detailRowDivider]}>
    <View style={styles.detailIcon}>
      <Feather name={icon} size={18} color={colors.primary} />
    </View>
    <View style={styles.detailContent}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 96,
    minHeight: 48,
    paddingHorizontal: 4,
  },
  backText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 2,
  },
  headerSpacer: {
    minWidth: 96,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  scroll: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    ...shadows.card,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  taskTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    marginRight: 12,
    lineHeight: 28,
  },
  taskDescription: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
    marginTop: 4,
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
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: 24,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dangerSectionTitle: {
    color: colors.danger,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 14,
    marginBottom: 14,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: hexToRgba(colors.primary, 0.12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  statusRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  statusButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  statusButtonText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: colors.danger,
  },
  deleteButtonPressed: {
    opacity: 0.85,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});
