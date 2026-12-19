import React from 'react';
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { TaskProvider, useTasks } from './context/TaskContext';
import InputNotesPage from './pages/InputNotesPage';
import ManagementPage from './pages/ManagementPage';
import ProgressPage from './pages/ProgressPage';

const Navbar = () => {
  const { tasks } = useTasks();

  const linkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }`;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            AT
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            ActionTrack
          </span>
        </NavLink>

        <nav aria-label="Primary navigation" className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Input
          </NavLink>
          <span className="text-gray-300 select-none hidden sm:inline">→</span>
          <NavLink to="/manage" className={linkClass}>
            <span>Management</span>
            {tasks.length > 0 && (
              <span className="px-1.5 py-0.5 text-xs rounded-full bg-gray-200 text-gray-700 font-semibold">
                {tasks.length}
              </span>
            )}
          </NavLink>
          <span className="text-gray-300 select-none hidden sm:inline">→</span>
          <NavLink to="/progress" className={linkClass}>
            Progress
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

const App = () => {
  return (
    <TaskProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-100 text-gray-900">
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <Routes>
              <Route path="/" element={<InputNotesPage />} />
              <Route path="/manage" element={<ManagementPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </TaskProvider>
  );
};

export default App;
