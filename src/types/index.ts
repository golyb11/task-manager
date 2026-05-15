export type TaskStatus = 'New' | 'In Progress' | 'Completed' | 'Cancelled';

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  status: TaskStatus;
  createdAt: number;
}

export type Language = 'en' | 'ru';

export type SortBy = 'dateAdded' | 'status';

export type RootStackParamList = {
  TaskList: undefined;
  TaskCreate: undefined;
  TaskDetail: { taskId: string };
};
