
export enum TaskCategory {
  ASSIGNMENT = 'Assignment',
  PROJECT = 'Project',
  EVENT = 'Event',
  OTHER = 'Other',
  EXAM = 'Exam',
  QUIZ = 'Quiz',
  LAB = 'Lab',
  DISCUSSION = 'Discussion',
  OFFICE_HOUR = 'OfficeHour'
}

export interface AcademicClass {
  id: string;
  name?: string;
  code: string;
  professor?: string;
  officeHours?: string;
  credits?: string | number;
  location?: string;
  customColor?: string;
  description?: string;
}

export interface Task {
  id: string;
  type: string;           
  title: string;          
  classId: string;        
  dueDate: string; 
  time?: string;          
  priority: 'High' | 'Medium' | 'Low';
  recurrence?: string;    
  location?: string;      
  extra?: string;
  description?: string;
  completed: boolean;
  category: TaskCategory; 
}

export interface GradeEntry {
  id: string;
  categoryId: string;
  name: string;
  score: number; // percentage 0-100
  weightOverride?: number;
  includeInCalculation: boolean;
  dateAdded: string;
}

export interface GradingCategory {
  id: string;
  name: string;
  weight: number; // percentage 0-100
  dropLowestCount: number;
  excludedIndices: number[]; // 1-based indices of items that cannot be dropped
  rankedWeights?: number[]; // Optional: assign weights based on performance rank (e.g. [20, 20, 10])
}

export interface ClassGradePolicy {
  classId: string;
  categories: GradingCategory[];
  entries: GradeEntry[];
}

export type ViewType = 'dashboard' | 'calendar' | 'timer' | 'classes' | 'grades';
