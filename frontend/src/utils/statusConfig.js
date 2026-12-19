import { TASK_STATUSES } from './extractTasks';

export const STATUS_CONFIG = {
  [TASK_STATUSES.TODO]: {
    label: 'To Do',
    shortLabel: 'TODO',
    dotClass: 'bg-[#71717A]',
    textClass: 'text-[#3F3F46]',
    bgClass: 'bg-[#F4F4F5]',
    borderClass: 'border-[#D4D4D8]',
    topRuleClass: 'border-t-[#71717A]',
    dropActiveClass: 'bg-[#EBEBE6] ring-1 ring-inset ring-[#71717A]',
  },
  [TASK_STATUSES.IN_PROGRESS]: {
    label: 'In Progress',
    shortLabel: 'IN PROG',
    dotClass: 'bg-[#2563A6]',
    textClass: 'text-[#1E4E79]',
    bgClass: 'bg-[#EBF3F9]',
    borderClass: 'border-[#B8D2E8]',
    topRuleClass: 'border-t-[#2563A6]',
    dropActiveClass: 'bg-[#E3EEF7] ring-1 ring-inset ring-[#2563A6]',
  },
  [TASK_STATUSES.COMPLETED]: {
    label: 'Completed',
    shortLabel: 'DONE',
    dotClass: 'bg-[#1F7A47]',
    textClass: 'text-[#1D5A37]',
    bgClass: 'bg-[#EAF5EE]',
    borderClass: 'border-[#B4DEC4]',
    topRuleClass: 'border-t-[#1F7A47]',
    dropActiveClass: 'bg-[#E1F1E7] ring-1 ring-inset ring-[#1F7A47]',
  },
};

export const STATUS_ORDER = [
  TASK_STATUSES.TODO,
  TASK_STATUSES.IN_PROGRESS,
  TASK_STATUSES.COMPLETED,
];
