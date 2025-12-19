
export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical'
}

export enum Category {
  Work = 'Work',
  Personal = 'Personal',
  Meeting = 'Meeting',
  Health = 'Health',
  Finance = 'Finance'
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: Category;
  dueDate: string;
  completed: boolean;
  createdAt: number;
}

export interface ProductivityData {
  day: string;
  completed: number;
  total: number;
}
