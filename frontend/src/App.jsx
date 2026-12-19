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
  const missingCount = tasks.filter((t) => !t.owner || !t.deadline).length;

  const linkClass = ({ isActive }) =>
    `h-11 px-3 inline-flex items-center gap-2 text-[13px] border-b-2 transition-colors duration-100 whitespace-nowrap ${
      isActive
        ? 'border-[#0F5C4D] text-[#18181B] font-semibold'
        : 'border-transparent text-[#52524E] hover:text-[#18181B] font-medium'
    }`;

  return (
    <header className="bg-[#FFFFFF] border-b border-[#E2E2DC] sticky top-0 z-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6 min-w-0">
          <NavLink
            to="/"
            className="flex items-center gap-2 shrink-0 text-[#18181B]"
          >
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F5C4D]" />
            <span className="text-[13px] font-bold tracking-[-0.01em]">
              ActionTrack
            </span>
          </NavLink>

          <span className="h-4 w-px bg-[#E2E2DC] hidden sm:block" />

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              <span className="font-mono text-[11px] text-[#7A7A74] tabular-nums">
                01
              </span>
              <span>Input Notes</span>
            </NavLink>
            <NavLink to="/manage" className={linkClass}>
              <span className="font-mono text-[11px] text-[#7A7A74] tabular-nums">
                02
              </span>
              <span>Management</span>
              {tasks.length > 0 && (
                <span className="font-mono text-[11px] px-1.5 py-0 rounded-[3px] bg-[#EFEFEA] text-[#52524E] border border-[#E2E2DC] tabular-nums leading-[18px]">
                  {tasks.length}
                </span>
              )}
            </NavLink>
            <NavLink to="/progress" className={linkClass}>
              <span className="font-mono text-[11px] text-[#7A7A74] tabular-nums">
                03
              </span>
              <span>Progress</span>
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
          <span className="text-[#7A7A74]">
            {tasks.length} {tasks.length === 1 ? 'TASK' : 'TASKS'}
          </span>
          {missingCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-[3px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B]">
              {missingCount} INCOMPLETE
            </span>
          )}
        </div>
      </div>
    </header>
  );
};

const App = () => {
  return (
    <TaskProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#F6F6F3] text-[#18181B] flex flex-col">
          <Navbar />
          <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5">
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
