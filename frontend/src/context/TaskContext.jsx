import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://tcules-1.onrender.com'
).replace(/\/+$/, '');

const TASKS_ENDPOINT = `${API_BASE_URL}/api/tasks`;

const TaskContext = createContext(null);

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await requestJson(TASKS_ENDPOINT);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks from database');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTasks = async (newTasks) => {
    if (!Array.isArray(newTasks) || newTasks.length === 0) return;

    setTasks((prev) => [...newTasks, ...prev]);
    try {
      const created = await requestJson(TASKS_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(newTasks),
      });
      if (Array.isArray(created)) {
        setTasks((prev) => {
          const createdIds = new Set(created.map((t) => t.id));
          return [...created, ...prev.filter((t) => !createdIds.has(t.id))];
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to save tasks');
      fetchTasks();
    }
  };

  const addTask = async (newTask) => {
    if (!newTask) return;

    setTasks((prev) => [newTask, ...prev]);
    try {
      const created = await requestJson(TASKS_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(newTask),
      });
      if (created && created.id) {
        setTasks((prev) => prev.map((t) => (t.id === newTask.id ? created : t)));
      }
    } catch (err) {
      setError(err.message || 'Failed to save task');
      fetchTasks();
    }
  };

  const updateTask = async (taskId, updates) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
    );
    try {
      const updated = await requestJson(`${TASKS_ENDPOINT}/${encodeURIComponent(taskId)}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      if (updated && updated.id) {
        setTasks((prev) => prev.map((task) => (task.id === taskId ? updated : task)));
      }
    } catch (err) {
      setError(err.message || 'Failed to update task');
      fetchTasks();
    }
  };

  const deleteTask = async (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    try {
      await requestJson(`${TASKS_ENDPOINT}/${encodeURIComponent(taskId)}`, {
        method: 'DELETE',
      });
    } catch (err) {
      setError(err.message || 'Failed to delete task');
      fetchTasks();
    }
  };

  const clearAllTasks = async () => {
    setTasks([]);
    try {
      await requestJson(TASKS_ENDPOINT, {
        method: 'DELETE',
      });
    } catch (err) {
      setError(err.message || 'Failed to clear tasks');
      fetchTasks();
    }
  };

  const extractTasksWithAI = async (notesText) => {
    return requestJson(`${TASKS_ENDPOINT}/extract`, {
      method: 'POST',
      body: JSON.stringify({ notesText }),
    });
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        refreshTasks: fetchTasks,
        extractTasksWithAI,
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
