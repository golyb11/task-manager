import type { TaskStatus } from '../types';

export const colors = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  primary: '#007AFF',
  textPrimary: '#1C1C1E',
  textSecondary: '#8E8E93',
  border: '#E5E5EA',
  emptyIcon: '#C7C7CC',
  danger: '#FF3B30',
  statusNew: '#8E8E93',
  statusInProgress: '#FF9500',
  statusCompleted: '#34C759',
  statusCancelled: '#FF3B30',
} as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  fab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const getStatusColor = (status: TaskStatus): string => {
  switch (status) {
    case 'New':
      return colors.statusNew;
    case 'In Progress':
      return colors.statusInProgress;
    case 'Completed':
      return colors.statusCompleted;
    case 'Cancelled':
      return colors.statusCancelled;
    default:
      return colors.statusNew;
  }
};

export const hexToRgba = (hex: string, alpha: number): string => {
  const cleaned = hex.replace('#', '');
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
