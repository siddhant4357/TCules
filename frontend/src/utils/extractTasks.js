export const TASK_STATUSES = {
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
};

/**
 * Creates a normalized Task object matching the application data model.
 */
export function createTask({
  id = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  title = '',
  description = '',
  owner = null,
  deadline = null,
  status = TASK_STATUSES.TODO,
  sourceText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  return {
    id,
    title: title.trim(),
    description: description.trim(),
    owner: owner ? owner.trim() : null,
    deadline: deadline ? deadline.trim() : null,
    status,
    sourceText: sourceText.trim(),
    createdAt,
  };
}

const NON_OWNER_WORDS = new Set([
  'i',
  'we',
  'you',
  'they',
  'he',
  'she',
  'it',
  'this',
  'that',
  'these',
  'those',
  'there',
  'here',
  'everyone',
  'someone',
  'anyone',
  'nobody',
  'team',
  'all',
  'both',
  'the',
  'a',
  'an',
  'our',
  'my',
  'their',
  'meeting',
  'project',
  'system',
  'app',
  'api',
  'client',
  'server',
  'users',
  'user',
]);

const HEADER_LINE_REGEX =
  /^(?:#+\s*|date:|time:|attendees:|participants:|agenda:|meeting\s*notes:?|notes:?|summary:?|decisions?:?)$/i;

const HEADER_PREFIX_REGEX =
  /^(?:attendees|participants|date|time|location|topic|subject|agenda)\s*:/i;

const MONTH_NAMES =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const WEEKDAYS =
  '(?:Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)';

const DEADLINE_PATTERNS = [
  // Explicit "deadline:" or "due:" labels
  new RegExp(
    `(?:deadline|due(?:\\s+date)?)\\s*[:\\-]\\s*((?:next|this)\\s+${WEEKDAYS}|${WEEKDAYS}|${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?|tomorrow|today|eod|end\\s+of\\s+(?:day|week|month)|next\\s+week|this\\s+week)`,
    'i'
  ),
  // "by <date/day/relative>" or "before <date/day/relative>" or "due <date/day/relative>"
  new RegExp(
    `\\b(?:by|before|due(?:\\s+by|\\s+on)?)\\s+((?:the\\s+)?end\\s+of\\s+(?:the\\s+)?(?:day|week|month)|eod|eow|tomorrow|today|(?:next|this)\\s+${WEEKDAYS}|${WEEKDAYS}|next\\s+week|this\\s+week|${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?)\\b`,
    'i'
  ),
  // "on <Month Day>" or "on <Weekday>"
  new RegExp(
    `\\bon\\s+(${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?|(?:next|this)\\s+${WEEKDAYS}|${WEEKDAYS})\\b`,
    'i'
  ),
  // Standalone ISO / slash dates or Month Day
  new RegExp(
    `\\b(\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}/\\d{2,4}|${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?)\\b`,
    'i'
  ),
  // Standalone relative phrases
  /\b(next\s+week|this\s+week|tomorrow|eod|end\s+of\s+(?:day|week))\b/i,
];

function isLikelyPersonName(candidate) {
  if (!candidate) return false;
  const cleaned = candidate.trim().replace(/[.,;:!?]+$/, '');
  if (!cleaned || cleaned.length < 2) return false;
  const words = cleaned.split(/\s+/);
  if (words.length > 3) return false;
  if (words.some((w) => NON_OWNER_WORDS.has(w.toLowerCase()))) return false;
  return true;
}

function extractOwner(text) {
  // 1. @mention (e.g. @Sarah, @john.doe)
  const mentionMatch = text.match(/@([A-Za-z][A-Za-z0-9._-]{1,30})/);
  if (mentionMatch && isLikelyPersonName(mentionMatch[1])) {
    return {
      owner: mentionMatch[1],
      matchedFragment: mentionMatch[0],
    };
  }

  // 2. "assigned to Name" / "owner: Name" / "(Owner: Name)"
  const assignedMatch = text.match(
    /\b(?:assigned\s+to|owner\s*:|assignee\s*:)\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/
  );
  if (assignedMatch && isLikelyPersonName(assignedMatch[1])) {
    return {
      owner: assignedMatch[1],
      matchedFragment: assignedMatch[0],
    };
  }

  // 3. "to do: Name" or "todo - Name"
  const todoOwnerMatch = text.match(
    /\bto\s*do\s*[:-]\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/i
  );
  if (todoOwnerMatch && isLikelyPersonName(todoOwnerMatch[1])) {
    return {
      owner: todoOwnerMatch[1],
      matchedFragment: null,
    };
  }

  // 4. "Name will <verb>"
  const willMatch = text.match(
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+will\b/
  );
  if (willMatch && isLikelyPersonName(willMatch[1])) {
    return {
      owner: willMatch[1],
      matchedFragment: null,
    };
  }

  // 5. "Name to <verb>" at start of action item (e.g. "Marcus to update docs")
  const nameToVerbMatch = text.match(
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+to\s+[a-z]/
  );
  if (nameToVerbMatch && isLikelyPersonName(nameToVerbMatch[1])) {
    return {
      owner: nameToVerbMatch[1],
      matchedFragment: null,
    };
  }

  // 6. "Name: <action>" at start of line (e.g. "Elena: finalize Q1 budget")
  const colonNameMatch = text.match(
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*:\s+\S/
  );
  if (colonNameMatch && isLikelyPersonName(colonNameMatch[1])) {
    return {
      owner: colonNameMatch[1],
      matchedFragment: colonNameMatch[0].slice(0, -1),
    };
  }

  return { owner: null, matchedFragment: null };
}

function extractDeadline(text) {
  for (const pattern of DEADLINE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const fullMatch = match[0].trim();
      const value = (match[1] || match[0]).trim();
      return { deadline: value, matchedFragment: fullMatch };
    }
  }
  return { deadline: null, matchedFragment: null };
}

function cleanTaskTitle(rawLine, ownerInfo, deadlineInfo) {
  let title = rawLine
    // Strip bullet / checkbox / numbering prefixes
    .replace(/^\s*(?:[-*•]+|\d+[.)]|\[[ xX]?\])\s*/, '')
    // Strip leading action labels
    .replace(/^(?:action\s*item|action|to\s*do|todo|task)\s*[:-]\s*/i, '')
    .trim();

  // Remove parenthetical metadata like (assigned to Sarah, by Friday)
  title = title.replace(/\(([^)]*)\)/g, (full, inner) => {
    const hasOwner =
      ownerInfo.owner && inner.toLowerCase().includes(ownerInfo.owner.toLowerCase());
    const hasDeadline =
      deadlineInfo.deadline &&
      inner.toLowerCase().includes(deadlineInfo.deadline.toLowerCase());
    return hasOwner || hasDeadline ? '' : full;
  });

  // Remove trailing or explicit metadata fragments (e.g. "assigned to Sarah", "@Sarah", "by Friday")
  if (ownerInfo.matchedFragment) {
    title = title.replace(ownerInfo.matchedFragment, '');
  }
  if (deadlineInfo.matchedFragment) {
    title = title.replace(deadlineInfo.matchedFragment, '');
  }

  // Clean up leftover punctuation and extra spaces
  title = title
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/^[\s\-–—,:;]+|[\s\-–—,:;]+$/g, '')
    .trim();

  if (!title) {
    return rawLine
      .replace(/^\s*(?:[-*•]+|\d+[.)]|\[[ xX]?\])\s*/, '')
      .trim();
  }

  return title.charAt(0).toUpperCase() + title.slice(1);
}

function isActionableLine(rawLine, owner, deadline) {
  const trimmed = rawLine.trim();
  if (!trimmed || trimmed.length < 4) return false;
  if (HEADER_LINE_REGEX.test(trimmed) || HEADER_PREFIX_REGEX.test(trimmed)) {
    return false;
  }

  const isBulleted = /^\s*(?:[-*•]+|\d+[.)]|\[[ xX]?\])\s+/.test(rawLine);
  const hasActionCue =
    /\b(?:will|to\s*do|todo|action\s*item|assigned\s+to|need\s+to|needs\s+to|must|should|follow\s+up|send|create|update|review|schedule|prepare|fix|build|share|finalize|deploy|check)\b/i.test(
      trimmed
    ) || /@[A-Za-z]/.test(trimmed);

  return isBulleted || Boolean(owner) || Boolean(deadline) || hasActionCue;
}

/**
 * Isolated meeting-notes parser.
 * Accepts raw meeting notes text and returns an array of Task objects.
 * Designed so this implementation can later be swapped for an LLM API call
 * without changing any UI components.
 *
 * @param {string} notesText
 * @returns {Array<object>}
 */
export function extractTasks(notesText) {
  if (!notesText || typeof notesText !== 'string') {
    return [];
  }

  const lines = notesText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const tasks = [];

  for (const line of lines) {
    const stripped = line
      .replace(/^\s*(?:[-*•]+|\d+[.)]|\[[ xX]?\])\s*/, '')
      .trim();

    const ownerInfo = extractOwner(stripped);
    const deadlineInfo = extractDeadline(stripped);

    if (!isActionableLine(line, ownerInfo.owner, deadlineInfo.deadline)) {
      continue;
    }

    const title = cleanTaskTitle(line, ownerInfo, deadlineInfo);
    if (!title) {
      continue;
    }

    tasks.push(
      createTask({
        title,
        description: '',
        owner: ownerInfo.owner,
        deadline: deadlineInfo.deadline,
        status: TASK_STATUSES.TODO,
        sourceText: line,
      })
    );
  }

  return tasks;
}
