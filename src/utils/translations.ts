import { useAppStore } from '../store/useAppStore';
import type { Language, TaskStatus } from '../types';

export const translations = {
  en: {
    appTitle: 'My Tasks',
    addTask: 'Add Task',
    newTask: 'New Task',
    taskDetails: 'Task Details',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    deleteTask: 'Delete Task',
    back: 'Back',
    sortBy: 'Sort by',
    sortByDateAdded: 'Sort by Date Added',
    sortByStatus: 'Sort by Status',
    sortTitle: 'Sort tasks',
    emptyState: 'No tasks for today. Tap + to add one.',
    titlePlaceholder: 'Title',
    descriptionPlaceholder: 'Description',
    locationPlaceholder: 'Location address',
    titleLabel: 'Title',
    descriptionLabel: 'Description',
    locationLabel: 'Location',
    dateLabel: 'Date',
    timeLabel: 'Time',
    selectDate: 'Select date',
    selectTime: 'Select time',
    detailsSection: 'DETAILS',
    updateStatusSection: 'UPDATE STATUS',
    dangerZoneSection: 'DANGER ZONE',
    statusNew: 'New',
    statusInProgress: 'In Progress',
    statusCompleted: 'Completed',
    statusCancelled: 'Cancelled',
    errorTitleShort: 'Title must be at least 3 characters',
    errorLocationEmpty: 'Location is required',
    errorDatePast: 'Date must be in the future',
    deleteAlertTitle: 'Delete Task',
    deleteAlertMessage: 'This action cannot be undone. Are you sure you want to delete this task?',
    confirm: 'Confirm',
    languageToggle: 'EN / RU',
  },
  ru: {
    appTitle: 'Мои задачи',
    addTask: 'Добавить задачу',
    newTask: 'Новая задача',
    taskDetails: 'Детали задачи',
    cancel: 'Отмена',
    save: 'Сохранить',
    delete: 'Удалить',
    deleteTask: 'Удалить задачу',
    back: 'Назад',
    sortBy: 'Сортировать по',
    sortByDateAdded: 'По дате добавления',
    sortByStatus: 'По статусу',
    sortTitle: 'Сортировка задач',
    emptyState: 'Нет задач на сегодня. Нажмите +, чтобы добавить.',
    titlePlaceholder: 'Заголовок',
    descriptionPlaceholder: 'Описание',
    locationPlaceholder: 'Адрес',
    titleLabel: 'Заголовок',
    descriptionLabel: 'Описание',
    locationLabel: 'Адрес',
    dateLabel: 'Дата',
    timeLabel: 'Время',
    selectDate: 'Выбрать дату',
    selectTime: 'Выбрать время',
    detailsSection: 'ДЕТАЛИ',
    updateStatusSection: 'ОБНОВИТЬ СТАТУС',
    dangerZoneSection: 'ОПАСНАЯ ЗОНА',
    statusNew: 'Новая',
    statusInProgress: 'В работе',
    statusCompleted: 'Выполнена',
    statusCancelled: 'Отменена',
    errorTitleShort: 'Заголовок должен содержать минимум 3 символа',
    errorLocationEmpty: 'Адрес обязателен',
    errorDatePast: 'Дата должна быть в будущем',
    deleteAlertTitle: 'Удалить задачу',
    deleteAlertMessage: 'Это действие нельзя отменить. Вы уверены, что хотите удалить эту задачу?',
    confirm: 'Подтвердить',
    languageToggle: 'EN / RU',
  },
} as const;

export type TranslationKey = keyof (typeof translations)['en'];

export const getStatusLabel = (status: TaskStatus, language: Language): string => {
  const dict = translations[language];
  switch (status) {
    case 'New':
      return dict.statusNew;
    case 'In Progress':
      return dict.statusInProgress;
    case 'Completed':
      return dict.statusCompleted;
    case 'Cancelled':
      return dict.statusCancelled;
    default:
      return status;
  }
};

export const useTranslation = () => {
  const language = useAppStore((state) => state.language);
  const dict = translations[language];

  const t = (key: TranslationKey): string => dict[key];

  const tStatus = (status: TaskStatus): string => getStatusLabel(status, language);

  return { t, tStatus, language };
};
