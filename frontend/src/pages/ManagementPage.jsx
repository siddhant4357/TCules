import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { createTask, TASK_STATUSES } from '../utils/extractTasks';

const STATUS_STYLES = {
  [TASK_STATUSES.TODO]: 'bg-gray-100 text-gray-800 border-gray-300',
  [TASK_STATUSES.IN_PROGRESS]: 'bg-blue-50 text-blue-800 border-blue-300',
  [TASK_STATUSES.COMPLETED]: 'bg-green-50 text-green-800 border-green-300',
};

const STATUS_LABELS = {
  [TASK_STATUSES.TODO]: 'To Do',
  [TASK_STATUSES.IN_PROGRESS]: 'In Progress',
  [TASK_STATUSES.COMPLETED]: 'Completed',
};

const ManagementPage = () => {
  const {
    tasks,
    updateTask: onUpdateTask,
    deleteTask: onDeleteTask,
    addTask: onAddTask,
  } = useTasks();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    owner: '',
    deadline: '',
    status: TASK_STATUSES.TODO,
  });
  const [addError, setAddError] = useState('');
  const [titleErrors, setTitleErrors] = useState({});

  const missingInfoCount = tasks.filter(
    (t) => !t.owner || !t.deadline
  ).length;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      setAddError('Task title is required.');
      return;
    }

    onAddTask(
      createTask({
        title: newTask.title,
        description: newTask.description,
        owner: newTask.owner || null,
        deadline: newTask.deadline || null,
        status: newTask.status,
        sourceText: 'Manually added',
      })
    );

    setNewTask({
      title: '',
      description: '',
      owner: '',
      deadline: '',
      status: TASK_STATUSES.TODO,
    });
    setAddError('');
    setShowAddForm(false);
  };

  const handleFieldChange = (taskId, field, value) => {
    if (field === 'title') {
      if (!value.trim()) {
        setTitleErrors((prev) => ({
          ...prev,
          [taskId]: 'Title cannot be empty',
        }));
      } else {
        setTitleErrors((prev) => {
          const next = { ...prev };
          delete next[taskId];
          return next;
        });
      }
      onUpdateTask(taskId, { title: value });
      return;
    }

    if (field === 'owner' || field === 'deadline') {
      onUpdateTask(taskId, { [field]: value.trim() ? value : null });
      return;
    }

    onUpdateTask(taskId, { [field]: value });
  };

  const handleTitleBlur = (task) => {
    if (!task.title.trim()) {
      // Keep error visible; don't silently discard
      setTitleErrors((prev) => ({
        ...prev,
        [task.id]: 'Title cannot be empty',
      }));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header & Summary Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Tasks</h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-600">
            <span>
              Total: <strong className="text-gray-900">{tasks.length}</strong>
            </span>
            {missingInfoCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {missingInfoCount} {missingInfoCount === 1 ? 'task' : 'tasks'}{' '}
                missing owner or deadline
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setAddError('');
          }}
          className="self-start sm:self-auto px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer shadow-xs"
        >
          {showAddForm ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      {/* Manual Add Task Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white rounded-xl shadow-sm border border-blue-200 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-gray-900">
            Add New Task
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-title"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="new-task-title"
                type="text"
                value={newTask.title}
                onChange={(e) => {
                  setNewTask((prev) => ({ ...prev, title: e.target.value }));
                  if (addError) setAddError('');
                }}
                placeholder="e.g., Send Q4 budget proposal"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
              {addError && (
                <p className="text-xs text-red-600 mt-1">{addError}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-description"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Description
              </label>
              <textarea
                id="new-task-description"
                rows={2}
                value={newTask.description}
                onChange={(e) =>
                  setNewTask((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Optional context or notes..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="new-task-owner"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Owner
              </label>
              <input
                id="new-task-owner"
                type="text"
                value={newTask.owner}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, owner: e.target.value }))
                }
                placeholder="e.g., Sarah"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-task-deadline"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Deadline
              </label>
              <input
                id="new-task-deadline"
                type="text"
                value={newTask.deadline}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, deadline: e.target.value }))
                }
                placeholder="e.g., Friday or 2026-12-25"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-task-status"
                className="block text-xs font-medium text-gray-700 mb-1"
              >
                Status
              </label>
              <select
                id="new-task-status"
                value={newTask.status}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-base font-medium text-gray-700">No tasks yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Process meeting notes on the Input page or click &quot;+ Add
            Task&quot; above to create one manually.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const missingOwner = !task.owner;
            const missingDeadline = !task.deadline;
            const hasWarning = missingOwner || missingDeadline;

            return (
              <div
                key={task.id}
                className={`bg-white rounded-xl shadow-sm border p-5 transition-colors ${
                  hasWarning
                    ? 'border-amber-300 border-l-4 border-l-amber-400'
                    : 'border-gray-200'
                }`}
              >
                {/* Top row: Warning badges + Status dropdown + Delete */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {missingOwner && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        Missing owner
                      </span>
                    )}
                    {missingDeadline && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        Missing deadline
                      </span>
                    )}
                    {!hasWarning && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Complete info
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Task status"
                      value={task.status}
                      onChange={(e) =>
                        handleFieldChange(task.id, 'status', e.target.value)
                      }
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                        STATUS_STYLES[task.status] || STATUS_STYLES.todo
                      }`}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Inline Editable Fields */}
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor={`title-${task.id}`}
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-400 mb-0.5"
                    >
                      Title
                    </label>
                    <input
                      id={`title-${task.id}`}
                      type="text"
                      value={task.title}
                      onChange={(e) =>
                        handleFieldChange(task.id, 'title', e.target.value)
                      }
                      onBlur={() => handleTitleBlur(task)}
                      className={`w-full rounded-lg border px-3 py-1.5 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                        titleErrors[task.id]
                          ? 'border-red-400 bg-red-50/40'
                          : 'border-gray-200 hover:border-gray-300 focus:border-blue-500'
                      }`}
                    />
                    {titleErrors[task.id] && (
                      <p className="text-xs text-red-600 mt-1">
                        {titleErrors[task.id]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`desc-${task.id}`}
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-400 mb-0.5"
                    >
                      Description
                    </label>
                    <textarea
                      id={`desc-${task.id}`}
                      rows={2}
                      value={task.description}
                      onChange={(e) =>
                        handleFieldChange(
                          task.id,
                          'description',
                          e.target.value
                        )
                      }
                      placeholder="Add details or notes..."
                      className="w-full rounded-lg border border-gray-200 hover:border-gray-300 focus:border-blue-500 px-3 py-1.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor={`owner-${task.id}`}
                        className="block text-[11px] font-medium uppercase tracking-wide text-gray-400 mb-0.5"
                      >
                        Owner
                      </label>
                      <input
                        id={`owner-${task.id}`}
                        type="text"
                        value={task.owner ?? ''}
                        onChange={(e) =>
                          handleFieldChange(task.id, 'owner', e.target.value)
                        }
                        placeholder="Unassigned — enter owner"
                        className={`w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          missingOwner
                            ? 'border-amber-300 bg-amber-50/40 text-gray-900 placeholder-amber-600/70 focus:border-amber-500'
                            : 'border-gray-200 hover:border-gray-300 text-gray-900 focus:border-blue-500'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`deadline-${task.id}`}
                        className="block text-[11px] font-medium uppercase tracking-wide text-gray-400 mb-0.5"
                      >
                        Deadline
                      </label>
                      <input
                        id={`deadline-${task.id}`}
                        type="text"
                        value={task.deadline ?? ''}
                        onChange={(e) =>
                          handleFieldChange(task.id, 'deadline', e.target.value)
                        }
                        placeholder="No deadline — enter due date"
                        className={`w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          missingDeadline
                            ? 'border-amber-300 bg-amber-50/40 text-gray-900 placeholder-amber-600/70 focus:border-amber-500'
                            : 'border-gray-200 hover:border-gray-300 text-gray-900 focus:border-blue-500'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {task.sourceText && (
                  <p className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400">
                    <span className="font-medium text-gray-500">Source:</span>{' '}
                    {task.sourceText}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManagementPage;
