import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'actiontrack_tasks_v1';

const TaskContext = createContext(null);

function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState(loadTasksFromStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or serialization errors
    }
  }, [tasks]);

  const addTasks = (newTasks) => {
    if (!Array.isArray(newTasks) || newTasks.length === 0) return;
    setTasks((prev) => [...newTasks, ...prev]);
  };

  const addTask = (newTask) => {
    if (!newTask) return;
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (taskId, updates) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
    );
  };

  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const clearAllTasks = () => {
    setTasks([]);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTasks,
        addTask,
        updateTask,
        deleteTask,
        clearAllTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
