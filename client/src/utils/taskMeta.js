export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' }
];

export const STATUS_LABELS = {
  todo: 'To do',
  'in-progress': 'In progress',
  done: 'Done',
  overdue: 'Overdue'
};

export const PRIORITY_LABELS = {
  low: 'Low priority',
  medium: 'Medium priority',
  high: 'High priority'
};

export const isTaskOverdue = (task) =>
  Boolean(task?.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date());

export const formatTaskDate = (dueDate) => {
  if (!dueDate) {
    return 'No deadline';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  }).format(new Date(dueDate));
};

export const getNextStatus = (status) => {
  if (status === 'todo') {
    return 'in-progress';
  }

  return 'done';
};

export const buildTaskPayload = (taskData) => {
  const payload = {
    title: taskData.title,
    description: taskData.description,
    priority: taskData.priority
  };

  if (taskData.dueDate) {
    payload.dueDate = taskData.dueDate;
  }

  if (taskData.assignedTo) {
    payload.assignedTo = taskData.assignedTo;
  }

  return payload;
};

export const buildTaskUpdatePayload = (task, overrides = {}) => {
  const payload = {
    title: overrides.title ?? task.title,
    description: overrides.description ?? task.description ?? '',
    priority: overrides.priority ?? task.priority,
    status: overrides.status ?? task.status
  };

  const nextDueDate = overrides.dueDate ?? task.dueDate;
  if (nextDueDate) {
    payload.dueDate = typeof nextDueDate === 'string' ? nextDueDate : new Date(nextDueDate).toISOString();
  }

  const nextAssignedTo =
    overrides.assignedTo !== undefined
      ? overrides.assignedTo
      : task.assignedTo?._id || task.assignedTo || '';

  if (nextAssignedTo) {
    payload.assignedTo = nextAssignedTo;
  }

  return payload;
};
