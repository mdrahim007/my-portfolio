// Where a visitor's own loose end goes on the board, and by when.
import { dhaka } from './time';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAY_NAME = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Today: 'today' };

// Characters as a reader sees them, so an emoji is never cut in half.
const graphemes = globalThis.Intl?.Segmenter ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;

// What the visitor typed, on one line and short enough for a card. Always shown as text.
export const cleanText = (raw) => {
  const text = String(raw).replace(/\s+/g, ' ').trim();
  const chars = graphemes ? Array.from(graphemes.segment(text), (g) => g.segment) : Array.from(text);
  return chars.slice(0, 60).join('').trim();
};

// New work starts as a requirement unless it plainly belongs further along.
// Lanes: 0 Requirements, 1 Build, 2 QA, 3 Rollout, 4 Support.
export const pickLane = (t) =>
  /\b(bug|bugs|test|tests|testing|qa|quality|broken|crash|fix)\b/i.test(t)
    ? 2
    : /launch|release|deploy|go.?live|roll.?out|train|migrat|onboard/i.test(t)
      ? 3
      : /support|ticket|sla\b|customer|call.?cent|help.?desk|incident|complain/i.test(t)
        ? 4
        : /build|develop|api\b|code|feature|design|integrat|website|\bapp\b/i.test(t)
          ? 1
          : 0;

// The next working day in Dhaka after `date`. The week there runs Sunday to Thursday.
export function nextWorkday(date) {
  let i = WEEK.indexOf(dhaka({ weekday: 'short' }).format(date));
  do i = (i + 1) % 7;
  while (i > 4);
  return WEEK[i];
}

// A hiring question doesn't wait for the next working day.
export const dueFor = (text, date) =>
  /\b(hire|hiring|job|role|recruit\w*|vacancy|position|interview|coordinator|manager)\b/i.test(text) ? 'Today' : nextWorkday(date);
