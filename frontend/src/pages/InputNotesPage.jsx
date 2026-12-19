import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../context/TaskContext';
import { extractTasks } from '../utils/extractTasks';
import { STATUS_CONFIG } from '../utils/statusConfig';

const SAMPLE_NOTES = `Weekly Product Sync - Dec 19
Attendees: Sarah, Marcus, Elena, Priya

- Sarah will send the Q4 roadmap deck to stakeholders by Friday
- Update the onboarding checklist (assigned to Marcus, due next week)
- @Elena review the API rate-limit proposal by Dec 22
- Priya to schedule usability testing sessions
- Fix the mobile navbar overlap issue before end of week
- Research SSO providers for enterprise tier`;

const InputNotesPage = () => {
  const { addTasks, extractTasksWithAI } = useTasks();
  const navigate = useNavigate();
  const [notesText, setNotesText] = useState('');
  const [extractedTasks, setExtractedTasks] = useState([]);
  const [hasProcessed, setHasProcessed] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parserLabel, setParserLabel] = useState('AUTO (GROQ AI / FALLBACK)');

  const lineCount = notesText.trim()
    ? notesText.trim().split(/\r?\n/).filter(Boolean).length
    : 0;

  const missingCount = extractedTasks.filter(
    (t) => !t.owner || !t.deadline
  ).length;

  const handleProcessNotes = async (e) => {
    e.preventDefault();
    if (!notesText.trim() || isProcessing) return;

    setIsProcessing(true);
    let tasks = [];

    try {
      const result = await extractTasksWithAI(notesText);
      tasks = Array.isArray(result?.tasks) ? result.tasks : [];
      setParserLabel(`GROQ AI (${result?.model || 'llama-3.3-70b-versatile'})`);
    } catch {
      tasks = extractTasks(notesText);
      setParserLabel('DETERMINISTIC (FALLBACK)');
    } finally {
      setIsProcessing(false);
    }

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
    setShowRawJson(false);
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-3 border-b border-[#E2E2DC]">
        <div>
          <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#18181B]">
            Input Meeting Notes
          </h1>
          <p className="text-[13px] text-[#52524E] mt-0.5">
            Paste raw notes to extract action items, owners, and deadlines. Unresolved fields stay null.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#7A7A74] tabular-nums">
          <span>PARSER: {parserLabel}</span>
        </div>
      </div>

      {/* Split-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E2E2DC] rounded-[6px] bg-[#FFFFFF] overflow-hidden">
        {/* Left Pane: Input Editor */}
        <form
          onSubmit={handleProcessNotes}
          className="lg:col-span-6 flex flex-col border-b lg:border-b-0 lg:border-r border-[#E2E2DC]"
        >
          <div className="h-9 px-3.5 bg-[#FAFAF8] border-b border-[#E2E2DC] flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#52524E]">
              Raw Transcript / Notes
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-2 py-0.5 text-[11px] font-medium text-[#52524E] hover:text-[#18181B] hover:bg-[#EFEFEA] rounded-[3px] transition-colors duration-100 cursor-pointer"
              >
                Load sample
              </button>
              {notesText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-2 py-0.5 text-[11px] font-medium text-[#7A7A74] hover:text-[#9E2A2B] hover:bg-[#FBEAEA] rounded-[3px] transition-colors duration-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <label htmlFor="meeting-notes" className="sr-only">
            Meeting Notes
          </label>
          <textarea
            id="meeting-notes"
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder={`Paste meeting notes here (one action per line)...\n\n- Sarah will send the Q4 report by Friday\n- @Marcus review the API spec by Dec 22\n- Finalize launch checklist (assigned to Elena, due next week)`}
            className="flex-1 min-h-[320px] lg:min-h-[460px] w-full px-4 py-3.5 font-mono text-[12.5px] leading-[1.65] text-[#18181B] placeholder-[#9A9A93] bg-[#FFFFFF] focus:outline-none focus:bg-[#FCFDFC] resize-y"
          />

          <div className="h-11 px-3.5 bg-[#FAFAF8] border-t border-[#E2E2DC] flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-[#7A7A74] tabular-nums">
              {lineCount} {lineCount === 1 ? 'LINE' : 'LINES'}
            </span>
            <button
              type="submit"
              disabled={!notesText.trim() || isProcessing}
              className="h-7 px-3.5 bg-[#0F5C4D] hover:bg-[#0B463B] disabled:bg-[#E2E2DC] disabled:text-[#9A9A93] text-[#FFFFFF] text-[12px] font-semibold rounded-[4px] transition-colors duration-100 cursor-pointer disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Process Notes'}
            </button>
          </div>
        </form>

        {/* Right Pane: Extracted Output */}
        <section className="lg:col-span-6 flex flex-col bg-[#FAFAF8]">
          <div className="h-9 px-3.5 bg-[#FAFAF8] border-b border-[#E2E2DC] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#52524E]">
                Extracted Output
              </span>
              {hasProcessed && (
                <span className="font-mono text-[11px] px-1.5 py-0 rounded-[3px] bg-[#EFEFEA] text-[#18181B] border border-[#E2E2DC] tabular-nums leading-[18px]">
                  {extractedTasks.length}
                </span>
              )}
              {hasProcessed && missingCount > 0 && (
                <span className="font-mono text-[11px] px-1.5 py-0 rounded-[3px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B] tabular-nums leading-[18px]">
                  {missingCount} MISSING
                </span>
              )}
            </div>

            {hasProcessed && extractedTasks.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-[3px] border transition-colors duration-100 cursor-pointer ${
                    showRawJson
                      ? 'bg-[#18181B] text-[#FFFFFF] border-[#18181B]'
                      : 'bg-[#FFFFFF] text-[#52524E] border-[#E2E2DC] hover:border-[#CBCBC3] hover:text-[#18181B]'
                  }`}
                >
                  JSON
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/manage')}
                  className="px-2 py-0.5 text-[11px] font-semibold text-[#0F5C4D] hover:bg-[#EAF3F0] rounded-[3px] transition-colors duration-100 cursor-pointer"
                >
                  Open Management →
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-[320px] lg:min-h-[460px] overflow-auto">
            {!hasProcessed ? (
              <div className="h-full min-h-[280px] flex flex-col items-center justify-center px-6 text-center">
                <p className="text-[13px] font-medium text-[#52524E]">
                  No notes processed yet
                </p>
                <p className="text-[12px] text-[#7A7A74] mt-1 max-w-xs leading-relaxed">
                  Paste meeting notes on the left and click Process Notes to populate the task list.
                </p>
              </div>
            ) : extractedTasks.length === 0 ? (
              <div className="h-full min-h-[280px] flex flex-col items-center justify-center px-6 text-center">
                <p className="text-[13px] font-medium text-[#52524E]">
                  No actionable items detected
                </p>
                <p className="text-[12px] text-[#7A7A74] mt-1 max-w-xs leading-relaxed">
                  Use bullet points or action cues like &ldquo;Name will…&rdquo;, &ldquo;assigned to&rdquo;, or &ldquo;@name&rdquo;.
                </p>
              </div>
            ) : showRawJson ? (
              <pre className="p-4 bg-[#18181B] text-[#E4E4E0] font-mono text-[11.5px] leading-[1.6] h-full overflow-auto">
                {JSON.stringify(extractedTasks, null, 2)}
              </pre>
            ) : (
              <div className="divide-y divide-[#E2E2DC]">
                {extractedTasks.map((task) => {
                  const statusCfg = STATUS_CONFIG[task.status];
                  return (
                    <div
                      key={task.id}
                      className="px-4 py-3 bg-[#FFFFFF] hover:bg-[#FCFDFC] transition-colors duration-100"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13px] font-semibold text-[#18181B] leading-[1.4]">
                          {task.title}
                        </p>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-[3px] border font-mono text-[10px] font-medium ${statusCfg.bgClass} ${statusCfg.textClass} ${statusCfg.borderClass}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`}
                          />
                          {statusCfg.shortLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11.5px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#7A7A74]">OWNER</span>
                          {task.owner ? (
                            <span className="text-[#18181B] font-medium">
                              {task.owner}
                            </span>
                          ) : (
                            <span className="px-1 py-0 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B] text-[10.5px]">
                              null
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#7A7A74]">DUE</span>
                          {task.deadline ? (
                            <span className="text-[#18181B] font-medium tabular-nums">
                              {task.deadline}
                            </span>
                          ) : (
                            <span className="px-1 py-0 rounded-[2px] bg-[#FDF4E7] text-[#8A4B08] border border-[#E8C99B] text-[10.5px]">
                              null
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-1.5 font-mono text-[11px] text-[#7A7A74] truncate">
                        src: {task.sourceText}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default InputNotesPage;
