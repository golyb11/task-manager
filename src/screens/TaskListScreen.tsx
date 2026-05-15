import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TaskCard } from '../components/TaskCard';
import { useAppStore } from '../store/useAppStore';
import type { RootStackParamList, SortBy, Task } from '../types';
import { colors, hexToRgba, shadows } from '../utils/theme';
import { useTranslation } from '../utils/translations';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Nav = NativeStackNavigationProp<RootStackParamList, 'TaskList'>;

export const TaskListScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const tasks = useAppStore((state) => state.tasks);
  const toggleLanguage = useAppStore((state) => state.toggleLanguage);
  const getSortedTasks = useAppStore((state) => state.getSortedTasks);

  const [sortBy, setSortBy] = useState<SortBy>('dateAdded');
  const [sortModalVisible, setSortModalVisible] = useState(false);

  const sortedTasks = useMemo(() => getSortedTasks(sortBy), [tasks, sortBy, getSortedTasks]);

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [tasks.length]);

  const handleOpenTask = (task: Task) => {
    navigation.navigate('TaskDetail', { taskId: task.id });
  };

  const handleAddTask = () => {
    navigation.navigate('TaskCreate');
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="inbox" size={80} color={colors.emptyIcon} />
      <Text style={styles.emptyText}>{t('emptyState')}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={toggleLanguage}
          style={({ pressed }) => [styles.langButton, pressed && styles.langButtonPressed]}
          hitSlop={12}
        >
          <Text style={styles.langText}>{t('languageToggle')}</Text>
        </Pressable>

        <Pressable
          onPress={() => setSortModalVisible(true)}
          style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
          hitSlop={12}
          accessibilityLabel={t('sortBy')}
        >
          <Ionicons name="filter" size={22} color={colors.primary} />
        </Pressable>
      </View>

      <Text style={styles.largeTitle}>{t('appTitle')}</Text>

      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskCard task={item} onPress={handleOpenTask} />}
        contentContainerStyle={[
          styles.listContent,
          sortedTasks.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        onPress={handleAddTask}
        style={({ pressed }) => [
          styles.fab,
          { bottom: 32 + insets.bottom },
          pressed && styles.fabPressed,
        ]}
        accessibilityLabel={t('addTask')}
      >
        <Feather name="plus" size={32} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSortModalVisible(false)}>
          <Pressable style={[styles.modalSheet, { paddingBottom: 16 + insets.bottom }]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t('sortTitle')}</Text>
            <SortOption
              label={t('sortByDateAdded')}
              active={sortBy === 'dateAdded'}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setSortBy('dateAdded');
                setSortModalVisible(false);
              }}
            />
            <SortOption
              label={t('sortByStatus')}
              active={sortBy === 'status'}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setSortBy('status');
                setSortModalVisible(false);
              }}
            />
            <TouchableOpacity
              onPress={() => setSortModalVisible(false)}
              style={styles.modalCancel}
            >
              <Text style={styles.modalCancelText}>{t('cancel')}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

interface SortOptionProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

const SortOption: React.FC<SortOptionProps> = ({ label, active, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.sortOption} activeOpacity={0.7}>
    <Text style={[styles.sortOptionText, active && styles.sortOptionTextActive]}>{label}</Text>
    {active ? <Ionicons name="checkmark" size={22} color={colors.primary} /> : null}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  langButton: {
    minWidth: 56,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  langButtonPressed: {
    opacity: 0.6,
  },
  langText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  iconButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  iconButtonPressed: {
    opacity: 0.6,
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
    letterSpacing: 0.3,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    marginTop: 18,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 260,
  },
  fab: {
    position: 'absolute',
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.fab,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: hexToRgba('#000000', 0.35),
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sortOptionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  sortOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  modalCancel: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
});
