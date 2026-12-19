import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { TASK_STATUSES } from '../utils/extractTasks';
import { STATUS_CONFIG, STATUS_ORDER } from '../utils/statusConfig';

const ProgressPage = () => {
  const { tasks, updateTask } = useTasks();
  const navigate = useNavigate();
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const countByStatus = (status) =>
    tasks.filter((t) => t.status === status).length;

  const total = tasks.length;
  const todoPct = total ? (countByStatus(TASK_STATUSES.TODO) / total) * 100 : 0;
  const inProgPct = total
    ? (countByStatus(TASK_STATUSES.IN_PROGRESS) / total) * 100
    : 0;
  const donePct = total
    ? (countByStatus(TASK_STATUSES.COMPLETED) / total) * 100
    : 0;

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
      updateTask(taskId, { status: targetStatus });
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header + Compact Distribution Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-3 border-b border-[#E2E2DC]">
        <div>
          <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#18181B]">
            Progress
          </h1>
          <p className="text-[13px] text-[#52524E] mt-0.5">
            Drag cards between columns or switch status directly on any card.
          </p>
        </div>

        {total > 0 && (
          <div className="w-full sm:w-64 space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10.5px] text-[#7A7A74] tabular-nums">
              <span>{countByStatus(TASK_STATUSES.TODO)} TODO</span>
              <span>{countByStatus(TASK_STATUSES.IN_PROGRESS)} ACTIVE</span>
              <span className="text-[#1D5A37]">
                {countByStatus(TASK_STATUSES.COMPLETED)} DONE
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#E2E2DC] rounded-[2px] overflow-hidden flex">
              <div
                style={{ width: `${donePct}%` }}
                className="bg-[#1F7A47] transition-all duration-150"
              />
              <div
                style={{ width: `${inProgPct}%` }}
                className="bg-[#2563A6] transition-all duration-150"
              />
              <div
                style={{ width: `${todoPct}%` }}
                className="bg-[#A1A1AA] transition-all duration-150"
              />
            </div>
          </div>
        )}
      </div>

      {total === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-[6px] py-14 px-6 text-center">
          <p className="text-[13.5px] font-semibold text-[#18181B]">
            No tasks on the board yet
          </p>
          <p className="text-[12.5px] text-[#7A7A74] mt-1">
            Extract tasks from meeting notes or add them on the Management screen.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 h-8 px-3.5 text-[12px] font-semibold text-[#0F5C4D] bg-[#EAF3F0] border border-[#0F5C4D]/30 hover:bg-[#DCECE7] rounded-[4px] transition-colors duration-100 cursor-pointer"
          >
            Go to Input Notes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
          {STATUS_ORDER.map((status) => {
            const col = STATUS_CONFIG[status];
            const columnTasks = tasks.filter((t) => t.status === status);
            const isDropTarget = dragOverColumn === status;

            return (
              <section
                key={status}
                aria-label={col.label}
                onDragOver={(e) => handleDragOver(e, status)}
                onDragLeave={(e) => handleDragLeave(e, status)}
                onDrop={(e) => handleDrop(e, status)}
                className={`bg-[#EFEFEA] border border-[#E2E2DC] border-t-2 ${col.topRuleClass} rounded-[4px] p-2.5 min-h-[420px] transition-colors duration-100 ${
                  isDropTarget ? col.dropActiveClass : ''
                }`}
              >
                <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-[#E2E2DC]">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                    <h2 className="font-mono text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#18181B]">
                      {col.label}
                    </h2>
                  </div>
                  <span className="font-mono text-[11px] px-1.5 py-0 rounded-[3px] bg-[#FFFFFF] text-[#52524E] border border-[#E2E2DC] tabular-nums leading-[18px]">
                    {columnTasks.length}
                  </span>
                </div>

                {columnTasks.length === 0 ? (
                  <div className="border border-dashed border-[#CBCBC3] rounded-[4px] py-10 text-center font-mono text-[11px] text-[#7A7A74]">
                    Drop task here
                  </div>
                ) : (
                  <div className="space-y-2">
                    {columnTasks.map((task) => {
                      const isDragging = draggedTaskId === task.id;
                      const missingOwner = !task.owner;
                      const missingDeadline = !task.deadline;

                      return (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onDragEnd={handleDragEnd}
                          className={`bg-[#FFFFFF] border rounded-[4px] p-3 cursor-grab active:cursor-grabbing transition-all duration-100 hover:border-[#CBCBC3] ${
                            isDragging
                              ? 'opacity-45 border-[#0F5C4D]'
                              : 'border-[#E2E2DC]'
                          }`}
                        >
                          {/* Dominant Title */}
                          <h3 className="text-[13.5px] font-semibold text-[#18181B] leading-[1.35]">
                            {task.title}
                          </h3>

                          {/* Quiet Secondary Metadata */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
                            <span
                              className={
                                missingOwner
                                  ? 'px-1 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B]'
                                  : 'text-[#52524E]'
                              }
                            >
                              {task.owner || 'Unassigned'}
                            </span>
                            <span className="text-[#CBCBC3]">/</span>
                            <span
                              className={`tabular-nums ${
                                missingDeadline
                                  ? 'px-1 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B]'
                                  : 'text-[#7A7A74]'
                              }`}
                            >
                              {task.deadline || 'No date'}
                            </span>
                          </div>

                          {/* Accessible Status Selector */}
                          <div className="mt-2.5 pt-2 border-t border-[#EFEFEA] flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-[#7A7A74]">
                              Status
                            </span>
                            <div className="relative inline-flex items-center">
                              <span
                                className={`w-1.5 h-1.5 rounded-full absolute left-2 pointer-events-none ${col.dotClass}`}
                              />
                              <select
                                aria-label={`Move ${task.title}`}
                                value={task.status}
                                onChange={(e) =>
                                  updateTask(task.id, {
                                    status: e.target.value,
                                  })
                                }
                                className={`h-6 pl-5 pr-1.5 rounded-[3px] border text-[11px] font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0F5C4D] ${col.bgClass} ${col.textClass} ${col.borderClass}`}
                              >
                                {STATUS_ORDER.map((optStatus) => (
                                  <option key={optStatus} value={optStatus}>
                                    {STATUS_CONFIG[optStatus].label}
                                  </option>
                                ))}
                              </select>
                            </div>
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
