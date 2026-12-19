import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { extractTasks } from '../utils/extractTasks';

const SAMPLE_NOTES = `Weekly Product Sync - Dec 19
Attendees: Sarah, Marcus, Elena, Priya

- Sarah will send the Q4 roadmap deck to stakeholders by Friday
- Update the onboarding checklist (assigned to Marcus, due next week)
- @Elena review the API rate-limit proposal by Dec 22
- Priya to schedule usability testing sessions
- Fix the mobile navbar overlap issue before end of week
- Research SSO providers for enterprise tier`;

const InputNotesPage = () => {
  const { addTasks } = useTasks();
  const navigate = useNavigate();
  const [notesText, setNotesText] = useState('');
  const [extractedTasks, setExtractedTasks] = useState([]);
  const [hasProcessed, setHasProcessed] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  const handleProcessNotes = (e) => {
    e.preventDefault();
    const tasks = extractTasks(notesText);
    setExtractedTasks(tasks);
    setHasProcessed(true);
    if (tasks.length > 0) {
      addTasks(tasks);
    }
  };

  const handleLoadSample = () => {
    setNotesText(SAMPLE_NOTES);
    setHasProcessed(false);
  };

  const handleClear = () => {
    setNotesText('');
    setExtractedTasks([]);
    setHasProcessed(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Input Meeting Notes
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Paste raw meeting notes below to automatically extract action
              items, owners, and deadlines.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              Load Sample Notes
            </button>
            {notesText && (
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleProcessNotes} className="space-y-4">
          <div>
            <label htmlFor="meeting-notes" className="sr-only">
              Meeting Notes
            </label>
            <textarea
              id="meeting-notes"
              rows={10}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder={`Paste your meeting notes here...\n\nExample:\n- Sarah will send the Q4 report by Friday\n- @Marcus review the PR by Dec 22\n- Finalize launch checklist (assigned to Elena, due next week)`}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-y font-sans leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {notesText.trim()
                ? `${notesText.trim().split(/\r?\n/).filter(Boolean).length} non-empty lines`
                : 'No notes entered yet'}
            </span>
            <button
              type="submit"
              disabled={!notesText.trim()}
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
            >
              Process Notes
            </button>
          </div>
        </form>
      </div>

      {hasProcessed && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Extracted Tasks ({extractedTasks.length})
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Missing owners or deadlines are left blank rather than guessed.
              </p>
            </div>
            {extractedTasks.length > 0 && (
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                >
                  {showRawJson ? 'Hide Raw JSON' : 'View Raw JSON'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/manage')}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                >
                  Manage Tasks →
                </button>
              </div>
            )}
          </div>

          {extractedTasks.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-gray-200 rounded-lg">
              <p className="text-sm text-gray-600">
                No actionable tasks were detected in those notes.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Try using bullet points or phrases like &quot;Sarah will...&quot;,
                &quot;assigned to...&quot;, or &quot;@name&quot;.
              </p>
            </div>
          ) : showRawJson ? (
            <pre className="bg-gray-900 text-gray-100 text-xs p-4 rounded-lg overflow-x-auto leading-relaxed">
              {JSON.stringify(extractedTasks, null, 2)}
            </pre>
          ) : (
            <div className="space-y-3">
              {extractedTasks.map((task) => (
                <div
                  key={task.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors bg-gray-50/50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {task.title}
                    </h3>
                    <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
                      {task.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-500 font-medium">Owner:</span>
                      {task.owner ? (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium border border-blue-200">
                          {task.owner}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Unassigned (null)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-500 font-medium">
                        Deadline:
                      </span>
                      {task.deadline ? (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-medium border border-purple-200">
                          {task.deadline}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          No deadline (null)
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-gray-500 border-t border-gray-200/80 pt-2">
                    <span className="font-medium text-gray-600">Source:</span>{' '}
                    {task.sourceText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InputNotesPage;
