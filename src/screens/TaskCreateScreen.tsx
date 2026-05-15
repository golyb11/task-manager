import { Feather } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppStore } from '../store/useAppStore';
import type { RootStackParamList } from '../types';
import { colors, hexToRgba, shadows } from '../utils/theme';
import { useTranslation } from '../utils/translations';

type Nav = NativeStackNavigationProp<RootStackParamList, 'TaskCreate'>;

const TITLE_MAX = 50;

const combineDateAndTime = (date: Date, time: Date): Date => {
  const result = new Date(date);
  result.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return result;
};

export const TaskCreateScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { t, language } = useTranslation();
  const addTask = useAppStore((state) => state.addTask);

  const initialDate = useMemo(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 30);
    return d;
  }, []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState<Date>(initialDate);
  const [time, setTime] = useState<Date>(initialDate);

  const [touched, setTouched] = useState({ title: false, location: false, date: false });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const dateLocale = language === 'ru' ? ru : enUS;

  const titleError = title.trim().length < 3;
  const locationError = location.trim().length === 0;
  const combined = combineDateAndTime(date, time);
  const dateError = combined.getTime() <= Date.now();

  const isValid = !titleError && !locationError && !dateError;

  const handleSave = () => {
    if (!isValid) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    addTask({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      date: combined.toISOString(),
      time: format(combined, 'HH:mm'),
    });
    navigation.goBack();
  };

  const onChangeDate = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selected) {
      setDate(selected);
      setTouched((prev) => ({ ...prev, date: true }));
    }
  };

  const onChangeTime = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selected) {
      setTime(selected);
      setTouched((prev) => ({ ...prev, date: true }));
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.headerSide}
        >
          <Text style={styles.headerCancel}>{t('cancel')}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('newTask')}</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!isValid}
          hitSlop={12}
          style={[styles.headerSide, styles.headerSideRight]}
        >
          <Text style={[styles.headerSave, !isValid && styles.headerSaveDisabled]}>
            {t('save')}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formCard}>
            <FieldRow
              label={t('titleLabel')}
              error={touched.title && titleError ? t('errorTitleShort') : undefined}
            >
              <TextInput
                value={title}
                onChangeText={setTitle}
                onBlur={() => setTouched((p) => ({ ...p, title: true }))}
                placeholder={t('titlePlaceholder')}
                placeholderTextColor={colors.textSecondary}
                maxLength={TITLE_MAX}
                style={styles.input}
              />
            </FieldRow>

            <Divider />

            <FieldRow label={t('descriptionLabel')}>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder={t('descriptionPlaceholder')}
                placeholderTextColor={colors.textSecondary}
                multiline
                style={[styles.input, styles.inputMultiline]}
              />
            </FieldRow>

            <Divider />

            <FieldRow
              label={t('locationLabel')}
              error={touched.location && locationError ? t('errorLocationEmpty') : undefined}
            >
              <TextInput
                value={location}
                onChangeText={setLocation}
                onBlur={() => setTouched((p) => ({ ...p, location: true }))}
                placeholder={t('locationPlaceholder')}
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
              />
            </FieldRow>
          </View>

          <View style={[styles.formCard, styles.formCardSpaced]}>
            <PickerRow
              label={t('dateLabel')}
              icon="calendar"
              value={format(date, 'd MMM yyyy', { locale: dateLocale })}
              onPress={() => setShowDatePicker(true)}
            />
            <Divider />
            <PickerRow
              label={t('timeLabel')}
              icon="clock"
              value={format(time, 'HH:mm')}
              onPress={() => setShowTimePicker(true)}
            />
          </View>

          {touched.date && dateError ? (
            <Text style={styles.errorText}>{t('errorDatePast')}</Text>
          ) : null}

          {showDatePicker ? (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              minimumDate={new Date()}
              onChange={onChangeDate}
            />
          ) : null}
          {showTimePicker ? (
            <DateTimePicker
              value={time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onChangeTime}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

interface FieldRowProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

const FieldRow: React.FC<FieldRowProps> = ({ label, error, children }) => (
  <View style={styles.fieldRow}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {children}
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

interface PickerRowProps {
  label: string;
  icon: 'calendar' | 'clock';
  value: string;
  onPress: () => void;
}

const PickerRow: React.FC<PickerRowProps> = ({ label, icon, value, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.pickerRow, pressed && styles.pickerRowPressed]}>
    <View style={styles.pickerLeft}>
      <View style={styles.pickerIcon}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.pickerLabel}>{label}</Text>
    </View>
    <Text style={styles.pickerValue}>{value}</Text>
  </Pressable>
);

const Divider: React.FC = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerSide: {
    minWidth: 72,
    minHeight: 48,
    justifyContent: 'center',
  },
  headerSideRight: {
    alignItems: 'flex-end',
  },
  headerCancel: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
  },
  headerSave: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '700',
  },
  headerSaveDisabled: {
    color: colors.textSecondary,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  scroll: {
    padding: 16,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    ...shadows.card,
  },
  formCardSpaced: {
    marginTop: 16,
  },
  fieldRow: {
    paddingVertical: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: {
    fontSize: 16,
    color: colors.textPrimary,
    paddingVertical: 6,
    minHeight: 36,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: -16,
  },
  errorText: {
    marginTop: 6,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '500',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    minHeight: 48,
  },
  pickerRowPressed: {
    opacity: 0.7,
  },
  pickerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: hexToRgba(colors.primary, 0.12),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pickerLabel: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  pickerValue: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});
