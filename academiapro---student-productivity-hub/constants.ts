
import { TaskCategory } from './types';

// Fix: Correct mapping to include all TaskCategory members and replace TaskCategory.GENERAL with TaskCategory.OTHER
export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  [TaskCategory.EXAM]: 'bg-red-100 text-red-700 border-red-200',
  [TaskCategory.QUIZ]: 'bg-amber-100 text-amber-700 border-amber-200',
  [TaskCategory.ASSIGNMENT]: 'bg-blue-100 text-blue-700 border-blue-200',
  [TaskCategory.PROJECT]: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  [TaskCategory.EVENT]: 'bg-orange-100 text-orange-700 border-orange-200',
  [TaskCategory.LAB]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  [TaskCategory.DISCUSSION]: 'bg-purple-100 text-purple-700 border-purple-200',
  [TaskCategory.OFFICE_HOUR]: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  [TaskCategory.OTHER]: 'bg-slate-100 text-slate-700 border-slate-200'
};

export const THEME_PALETTE = [
  { name: 'Oxford Blue', class: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-600', light: 'bg-blue-50' },
  { name: 'Crimson Research', class: 'bg-rose-600', text: 'text-rose-600', border: 'border-rose-600', light: 'bg-rose-50' },
  { name: 'Emerald Lab', class: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-600', light: 'bg-emerald-50' },
  { name: 'Imperial Purple', class: 'bg-purple-600', text: 'text-purple-600', border: 'border-purple-600', light: 'bg-purple-50' },
  { name: 'Cyan Tech', class: 'bg-cyan-500', text: 'text-cyan-600', border: 'border-cyan-600', light: 'bg-cyan-50' },
  { name: 'Amber Logic', class: 'bg-amber-500', text: 'text-amber-600', border: 'border-amber-600', light: 'bg-amber-50' },
  { name: 'Slate Theory', class: 'bg-slate-700', text: 'text-slate-700', border: 'border-slate-700', light: 'bg-slate-50' },
];

export const getCourseColor = (classId: string, customColor?: string) => {
  if (customColor) {
    const theme = THEME_PALETTE.find(t => t.class === customColor);
    if (theme) return `${theme.border} ${theme.light} ${theme.text}`;
  }

  // Fallback hashing
  let hash = 0;
  for (let i = 0; i < classId.length; i++) {
    hash = classId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const theme = THEME_PALETTE[Math.abs(hash) % THEME_PALETTE.length];
  return `${theme.border} ${theme.light} ${theme.text}`;
};

export const getCountdown = (dateString: string): number => {
  const baseDateStr = dateString.split(' to ')[0].replace('Week of ', '');
  const target = new Date(baseDateStr);
  const now = new Date();
  if (isNaN(target.getTime())) return 0;
  const diffTime = target.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const formatDate = (dateString: string): string => {
  return dateString;
};
