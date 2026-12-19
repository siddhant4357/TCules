import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { TASK_STATUSES } from '../utils/extractTasks';

const COLUMNS = [
  {
    status: TASK_STATUSES.TODO,
    title: 'To Do',
    headerClass: 'border-t-4 border-t-gray-400',
    badgeClass: 'bg-gray-200 text-gray-800',
    dropActiveClass: 'ring-2 ring-gray-400 bg-gray-100/80',
    selectClass: 'bg-gray-100 text-gray-800 border-gray-300',
  },
  {
    status: TASK_STATUSES.IN_PROGRESS,
    title: 'In Progress',
    headerClass: 'border-t-4 border-t-blue-500',
    badgeClass: 'bg-blue-100 text-blue-800',
    dropActiveClass: 'ring-2 ring-blue-400 bg-blue-50/70',
    selectClass: 'bg-blue-50 text-blue-800 border-blue-300',
  },
  {
    status: TASK_STATUSES.COMPLETED,
    title: 'Completed',
    headerClass: 'border-t-4 border-t-green-500',
    badgeClass: 'bg-green-100 text-green-800',
    dropActiveClass: 'ring-2 ring-green-400 bg-green-50/70',
    selectClass: 'bg-green-50 text-green-800 border-green-300',
  },
];

const ProgressPage = () => {
  const { tasks, updateTask: onUpdateTask } = useTasks();
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e, columnStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnStatus) {
      setDragOverColumn(columnStatus);
    }
  };

  const handleDragLeave = (e, columnStatus) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (dragOverColumn === columnStatus) {
        setDragOverColumn(null);
      }
    }
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      onUpdateTask(taskId, { status: targetStatus });
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Progress Board</h1>
          <p className="text-sm text-gray-600 mt-1">
            Drag and drop cards between columns or use the status dropdown on
            any card.
          </p>
        </div>
        <div className="text-sm text-gray-600">
          Total tasks: <strong className="text-gray-900">{tasks.length}</strong>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-base font-medium text-gray-700">No tasks yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Extract tasks from meeting notes or add them on the Manage Tasks
            page to track progress here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.status);
            const isDropTarget = dragOverColumn === col.status;

            return (
              <section
                key={col.status}
                aria-label={col.title}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={(e) => handleDragLeave(e, col.status)}
                onDrop={(e) => handleDrop(e, col.status)}
                className={`bg-gray-50 rounded-xl border border-gray-200 p-4 min-h-[340px] transition-all ${col.headerClass} ${
                  isDropTarget ? col.dropActiveClass : ''
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                    {col.title}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${col.badgeClass}`}
                  >
                    {columnTasks.length}
                  </span>
                </div>

                {columnTasks.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center text-xs text-gray-400">
                    Drop tasks here
                  </div>
                ) : (
                  <div className="space-y-3">
                    {columnTasks.map((task) => {
                      const isDragging = draggedTaskId === task.id;

                      return (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onDragEnd={handleDragEnd}
                          className={`bg-white rounded-lg border border-gray-200 p-4 shadow-xs cursor-grab active:cursor-grabbing hover:border-gray-300 transition-all ${
                            isDragging ? 'opacity-50 scale-[0.98]' : ''
                          }`}
                        >
                          <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                            {task.title}
                          </h3>

                          <div className="mt-3 space-y-1.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500">Owner</span>
                              {task.owner ? (
                                <span className="font-medium text-gray-800">
                                  {task.owner}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                  Unassigned
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500">Deadline</span>
                              {task.deadline ? (
                                <span className="font-medium text-gray-800">
                                  {task.deadline}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                  No deadline
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                            <label
                              htmlFor={`kanban-status-${task.id}`}
                              className="text-[11px] font-medium text-gray-500"
                            >
                              Move to
                            </label>
                            <select
                              id={`kanban-status-${task.id}`}
                              value={task.status}
                              onChange={(e) =>
                                onUpdateTask(task.id, {
                                  status: e.target.value,
                                })
                              }
                              className={`text-xs font-semibold px-2 py-1 rounded-md border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${col.selectClass}`}
                            >
                              {COLUMNS.map((opt) => (
                                <option key={opt.status} value={opt.status}>
                                  {opt.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProgressPage;
