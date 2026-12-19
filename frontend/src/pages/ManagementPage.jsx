import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { createTask, TASK_STATUSES } from '../utils/extractTasks';
import { STATUS_CONFIG, STATUS_ORDER } from '../utils/statusConfig';

const FILTER_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: TASK_STATUSES.TODO, label: 'To Do' },
  { key: TASK_STATUSES.IN_PROGRESS, label: 'In Progress' },
  { key: TASK_STATUSES.COMPLETED, label: 'Completed' },
  { key: 'incomplete', label: 'Missing info' },
];

const ManagementPage = () => {
  const { tasks, updateTask, deleteTask, addTask } = useTasks();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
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

  const missingInfoCount = tasks.filter((t) => !t.owner || !t.deadline).length;

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    if (filter === 'incomplete') return !task.owner || !task.deadline;
    return task.status === filter;
  });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      setAddError('Title is required.');
      return;
    }

    addTask(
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
        setTitleErrors((prev) => ({ ...prev, [taskId]: 'Required' }));
      } else {
        setTitleErrors((prev) => {
          const next = { ...prev };
          delete next[taskId];
          return next;
        });
      }
      updateTask(taskId, { title: value });
      return;
    }

    if (field === 'owner' || field === 'deadline') {
      updateTask(taskId, { [field]: value.trim() ? value : null });
      return;
    }

    updateTask(taskId, { [field]: value });
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-3 border-b border-[#E2E2DC]">
        <div>
          <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#18181B]">
            Management
          </h1>
          <p className="text-[13px] text-[#52524E] mt-0.5">
            Inline-edit any field. Changes save automatically to local storage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setAddError('');
          }}
          className={`h-8 px-3 text-[12px] font-semibold rounded-[4px] transition-colors duration-100 cursor-pointer self-start sm:self-auto ${
            showAddForm
              ? 'bg-[#EFEFEA] text-[#18181B] border border-[#CBCBC3]'
              : 'bg-[#0F5C4D] hover:bg-[#0B463B] text-[#FFFFFF]'
          }`}
        >
          {showAddForm ? 'Cancel' : '+ New Task'}
        </button>
      </div>

      {/* Inline Add Task Panel */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#FFFFFF] border border-[#0F5C4D] rounded-[6px] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#0F5C4D]">
              New Action Item
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label
                htmlFor="new-task-title"
                className="block font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#7A7A74] mb-1"
              >
                Title *
              </label>
              <input
                id="new-task-title"
                type="text"
                autoFocus
                value={newTask.title}
                onChange={(e) => {
                  setNewTask((prev) => ({ ...prev, title: e.target.value }));
                  if (addError) setAddError('');
                }}
                placeholder="Action item title"
                className="w-full h-8 px-2.5 text-[13px] text-[#18181B] bg-[#FAFAF8] border border-[#CBCBC3] rounded-[4px] focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF]"
              />
              {addError && (
                <p className="text-[11px] text-[#9E2A2B] mt-1">{addError}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-owner"
                className="block font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#7A7A74] mb-1"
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
                placeholder="Unassigned"
                className="w-full h-8 px-2.5 text-[13px] text-[#18181B] bg-[#FAFAF8] border border-[#CBCBC3] rounded-[4px] focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-deadline"
                className="block font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#7A7A74] mb-1"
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
                placeholder="e.g. Friday"
                className="w-full h-8 px-2.5 font-mono text-[12px] text-[#18181B] bg-[#FAFAF8] border border-[#CBCBC3] rounded-[4px] focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-task-status"
                className="block font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#7A7A74] mb-1"
              >
                Status
              </label>
              <select
                id="new-task-status"
                value={newTask.status}
                onChange={(e) =>
                  setNewTask((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full h-8 px-2 text-[12.5px] text-[#18181B] bg-[#FAFAF8] border border-[#CBCBC3] rounded-[4px] focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF]"
              >
                {STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_CONFIG[status].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-10">
              <label
                htmlFor="new-task-description"
                className="block font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#7A7A74] mb-1"
              >
                Description
              </label>
              <input
                id="new-task-description"
                type="text"
                value={newTask.description}
                onChange={(e) =>
                  setNewTask((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Optional context or acceptance criteria"
                className="w-full h-8 px-2.5 text-[12.5px] text-[#18181B] bg-[#FAFAF8] border border-[#CBCBC3] rounded-[4px] focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-8 bg-[#0F5C4D] hover:bg-[#0B463B] text-[#FFFFFF] text-[12px] font-semibold rounded-[4px] transition-colors duration-100 cursor-pointer"
              >
                Add Task
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-[#EFEFEA] border border-[#E2E2DC] rounded-[4px]">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.key === 'all'
                ? tasks.length
                : opt.key === 'incomplete'
                  ? missingInfoCount
                  : tasks.filter((t) => t.status === opt.key).length;
            const active = filter === opt.key;

            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`h-7 px-2.5 rounded-[3px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors duration-100 cursor-pointer ${
                  active
                    ? 'bg-[#FFFFFF] text-[#18181B] border border-[#CBCBC3]'
                    : 'text-[#52524E] hover:text-[#18181B] border border-transparent'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`font-mono text-[10.5px] tabular-nums ${
                    opt.key === 'incomplete' && count > 0
                      ? 'text-[#8A4B08]'
                      : 'text-[#7A7A74]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-[#7A7A74] tabular-nums">
          SHOWING {filteredTasks.length} OF {tasks.length}
        </span>
      </div>

      {/* Flat Ledger Table */}
      {tasks.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-[6px] py-14 px-6 text-center">
          <p className="text-[13.5px] font-semibold text-[#18181B]">
            No tasks tracked yet
          </p>
          <p className="text-[12.5px] text-[#7A7A74] mt-1">
            Extract tasks from meeting notes or add one manually above.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 h-8 px-3.5 text-[12px] font-semibold text-[#0F5C4D] bg-[#EAF3F0] border border-[#0F5C4D]/30 hover:bg-[#DCECE7] rounded-[4px] transition-colors duration-100 cursor-pointer"
          >
            Go to Input Notes
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-[6px] py-10 px-6 text-center">
          <p className="text-[13px] font-medium text-[#52524E]">
            No tasks match the current filter.
          </p>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-[6px] overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden md:grid md:grid-cols-12 gap-3 px-3.5 h-8 items-center bg-[#FAFAF8] border-b border-[#E2E2DC] font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-[#7A7A74]">
            <div className="col-span-2">Status</div>
            <div className="col-span-5">Task / Description</div>
            <div className="col-span-2">Owner</div>
            <div className="col-span-2">Deadline</div>
            <div className="col-span-1 text-right">Act</div>
          </div>

          <div className="divide-y divide-[#E2E2DC]">
            {filteredTasks.map((task) => {
              const missingOwner = !task.owner;
              const missingDeadline = !task.deadline;
              const statusCfg =
                STATUS_CONFIG[task.status] || STATUS_CONFIG[TASK_STATUSES.TODO];

              return (
                <div
                  key={task.id}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-3 px-3.5 py-2.5 items-start transition-colors duration-100 hover:bg-[#FAFAF8] ${
                    missingOwner || missingDeadline
                      ? 'border-l-2 border-l-[#D99B26]'
                      : 'border-l-2 border-l-transparent'
                  }`}
                >
                  {/* Status */}
                  <div className="md:col-span-2 flex items-center justify-between md:block pt-0.5">
                    <div className="relative inline-flex items-center">
                      <span
                        className={`w-1.5 h-1.5 rounded-full absolute left-2 pointer-events-none ${statusCfg.dotClass}`}
                      />
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          handleFieldChange(task.id, 'status', e.target.value)
                        }
                        className={`h-7 pl-5 pr-2 rounded-[3px] border text-[11.5px] font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0F5C4D] ${statusCfg.bgClass} ${statusCfg.textClass} ${statusCfg.borderClass}`}
                      >
                        {STATUS_ORDER.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_CONFIG[status].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="md:hidden text-[11.5px] font-medium text-[#7A7A74] hover:text-[#9E2A2B] px-1.5 py-0.5 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Title + Description */}
                  <div className="md:col-span-5 space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <input
                        aria-label="Task title"
                        type="text"
                        value={task.title}
                        onChange={(e) =>
                          handleFieldChange(task.id, 'title', e.target.value)
                        }
                        placeholder="Task title required"
                        className={`w-full px-1.5 py-0.5 -mx-1.5 rounded-[3px] text-[13.5px] font-semibold text-[#18181B] bg-transparent border border-transparent hover:border-[#E2E2DC] focus:border-[#0F5C4D] focus:bg-[#FFFFFF] focus:outline-none ${
                          titleErrors[task.id]
                            ? 'border-[#E5B8B8] bg-[#FBEAEA]'
                            : ''
                        }`}
                      />
                      {titleErrors[task.id] && (
                        <span className="shrink-0 font-mono text-[10px] text-[#9E2A2B]">
                          REQ
                        </span>
                      )}
                    </div>

                    <input
                      aria-label="Task description"
                      type="text"
                      value={task.description}
                      onChange={(e) =>
                        handleFieldChange(
                          task.id,
                          'description',
                          e.target.value
                        )
                      }
                      placeholder="Add description…"
                      className="w-full px-1.5 py-0.5 -mx-1.5 rounded-[3px] text-[12px] text-[#52524E] placeholder-[#9A9A93] bg-transparent border border-transparent hover:border-[#E2E2DC] focus:border-[#0F5C4D] focus:bg-[#FFFFFF] focus:outline-none"
                    />

                    {(missingOwner || missingDeadline) && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {missingOwner && (
                          <span className="font-mono text-[10px] font-medium px-1.5 py-0 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B] leading-[16px]">
                            MISSING OWNER
                          </span>
                        )}
                        {missingDeadline && (
                          <span className="font-mono text-[10px] font-medium px-1.5 py-0 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B] leading-[16px]">
                            MISSING DEADLINE
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Owner */}
                  <div className="md:col-span-2">
                    <span className="md:hidden font-mono text-[10px] text-[#7A7A74] mr-2">
                      OWNER
                    </span>
                    <input
                      aria-label="Task owner"
                      type="text"
                      value={task.owner ?? ''}
                      onChange={(e) =>
                        handleFieldChange(task.id, 'owner', e.target.value)
                      }
                      placeholder="Unassigned"
                      className={`w-full h-7 px-2 rounded-[3px] text-[12.5px] border focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF] ${
                        missingOwner
                          ? 'bg-[#FDF4E7] border-[#E8C99B] text-[#18181B] placeholder-[#8A4B08]/75'
                          : 'bg-transparent border-transparent hover:border-[#E2E2DC] text-[#18181B]'
                      }`}
                    />
                  </div>

                  {/* Deadline */}
                  <div className="md:col-span-2">
                    <span className="md:hidden font-mono text-[10px] text-[#7A7A74] mr-2">
                      DUE
                    </span>
                    <input
                      aria-label="Task deadline"
                      type="text"
                      value={task.deadline ?? ''}
                      onChange={(e) =>
                        handleFieldChange(task.id, 'deadline', e.target.value)
                      }
                      placeholder="No date"
                      className={`w-full h-7 px-2 rounded-[3px] font-mono text-[11.5px] tabular-nums border focus:outline-none focus:border-[#0F5C4D] focus:bg-[#FFFFFF] ${
                        missingDeadline
                          ? 'bg-[#FDF4E7] border-[#E8C99B] text-[#18181B] placeholder-[#8A4B08]/75'
                          : 'bg-transparent border-transparent hover:border-[#E2E2DC] text-[#52524E]'
                      }`}
                    />
                  </div>

                  {/* Delete */}
                  <div className="hidden md:flex md:col-span-1 justify-end pt-0.5">
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="h-7 px-2 rounded-[3px] text-[11.5px] font-medium text-[#7A7A74] hover:text-[#9E2A2B] hover:bg-[#FBEAEA] transition-colors duration-100 cursor-pointer"
                    >
                      Del
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagementPage;
