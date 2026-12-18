// Example content: what a week of coordination looks like. None of this is a fact about
// a real project, and the page says so wherever it appears. Facts live in profile.js.

/* ---------- the board in "The job" ---------- */

export const LANES = ['Requirements', 'Build', 'QA', 'Rollout', 'Support'];

export const WHO = { me: 'Me', ba: 'Analyst', dev: 'Dev lead', qa: 'QA lead', tr: 'Trainer', sup: 'Support lead' };

// `m` marks the fifteen a phone shows: three for each lane, at a size that can be read.
export const BOARD_ITEMS = [
  { lane: 0, kind: 'mail', from: 'a2i', text: 'Can citizens apply for this in Bangla?', own: 'ba', due: 'Mon', m: 1 },
  { lane: 0, kind: 'note', text: 'Who signs off the SRS?', own: 'me', due: 'Sun', m: 1 },
  { lane: 0, kind: 'doc', text: 'SRS v4 final (really final).docx', own: 'ba', due: 'Tue', m: 1 },
  { lane: 0, kind: 'invite', day: 'Mon', text: 'Requirement workshop', own: 'me', due: 'Mon' },
  { lane: 0, kind: 'note', text: 'Three new services from the ministry', own: 'ba', due: 'Wed' },
  { lane: 1, kind: 'ticket', id: '#2041', pri: 'P1', text: 'Payment gateway timeout', own: 'dev', due: 'Sun', m: 1 },
  { lane: 1, kind: 'chat', from: 'Dev lead', text: 'Need the API docs by Thursday', own: 'me', due: 'Wed', m: 1 },
  { lane: 1, kind: 'ticket', id: '#2047', pri: 'P3', text: 'Bangla date format', own: 'dev', due: 'Thu' },
  { lane: 1, kind: 'note', text: 'Estimate?? ask the dev lead', own: 'dev', due: 'Mon', m: 1 },
  { lane: 1, kind: 'doc', text: 'Sprint 14 board', own: 'dev', due: 'Sun' },
  { lane: 2, kind: 'chat', from: 'QA', text: 'Blocked on staging again', own: 'dev', due: 'Sun', m: 1 },
  { lane: 2, kind: 'ticket', id: '#2052', pri: 'P2', text: 'Upload fails over 5 MB', own: 'qa', due: 'Tue', m: 1 },
  { lane: 2, kind: 'doc', text: 'Regression checklist.xlsx', own: 'qa', due: 'Wed' },
  { lane: 2, kind: 'note', text: 'Test on a cheap Android phone!', own: 'qa', due: 'Tue', m: 1 },
  { lane: 3, kind: 'invite', day: 'Wed', text: 'Training for district officers', own: 'tr', due: 'Wed', m: 1 },
  { lane: 3, kind: 'mail', from: 'DC office', text: 'Login isn’t working for us', own: 'sup', due: 'Sun', m: 1 },
  { lane: 3, kind: 'note', text: 'Go-live 15 Jan?', own: 'me', due: 'Thu', m: 1 },
  { lane: 3, kind: 'doc', text: 'Release 3.2 notes', own: 'me', due: 'Wed' },
  { lane: 3, kind: 'chat', from: 'Trainer', text: 'We need the manual in Bangla', own: 'tr', due: 'Tue' },
  { lane: 4, kind: 'metric', label: 'SLA this week', value: '92%', own: 'sup', due: 'Daily', m: 1 },
  { lane: 4, kind: 'ticket', id: '#2058', pri: 'P2', text: 'Call-centre script out of date', own: 'qa', due: 'Mon' },
  { lane: 4, kind: 'invite', day: 'Sun', text: 'Stand-up, 9:30', own: 'me', due: 'Daily', m: 1 },
  { lane: 4, kind: 'note', text: 'Two more L1 agents?', own: 'me', due: 'Thu' },
  { lane: 4, kind: 'mail', from: 'Leadership', text: 'Weekly report due Thursday', own: 'me', due: 'Thu', m: 1 },
];

/* ---------- a typical week, in "How I work" ---------- */

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
export const H0 = 9;
export const H1 = 17;

// Days are indexes into DAYS; start and end are hours.
export const MEETS = [
  {
    id: 'standup',
    days: [0, 1, 2, 3, 4],
    start: 9.5,
    end: 10,
    kind: 'team',
    title: 'Stand-up',
    when: 'Every day, 9:30, fifteen minutes',
    who: 'Support, implementation and QA leads',
    in: 'Yesterday’s blockers and today’s priorities',
    out: 'Every blocker has an owner before ten',
  },
  {
    id: 'plan',
    days: [0],
    start: 10.5,
    end: 12,
    kind: 'team',
    title: 'Plan the week',
    who: 'Dev, QA and support leads',
    in: 'The backlog, last week’s tickets and the client’s requests',
    out: 'Priorities, and an owner for each team’s work',
  },
  {
    id: 'req',
    days: [1],
    start: 11,
    end: 12.5,
    kind: 'client',
    title: 'Requirements with a government office',
    who: 'The office’s officials, our analyst and me',
    in: 'How the service works on paper today',
    out: 'A service workflow the team can build and test',
  },
  {
    id: 'triage',
    days: [2],
    start: 10,
    end: 11,
    kind: 'quality',
    title: 'QA triage',
    who: 'The QA team and the dev lead',
    in: 'New bugs and the latest test results',
    out: 'A severity and a fix-by date for every bug',
  },
  {
    id: 'sla',
    days: [2],
    start: 14.5,
    end: 15.5,
    kind: 'quality',
    title: 'SLA review',
    who: 'Support and call-centre QA leads',
    in: 'The week’s ticket and call data',
    out: 'Tickets near a breach escalated, trends written up',
  },
  {
    id: 'a2i',
    days: [3],
    start: 11,
    end: 12,
    kind: 'client',
    title: 'Sync with a2i',
    who: 'a2i’s project team, our project director and me',
    in: 'Progress, risks and change requests',
    out: 'Decisions on record, and a scope that holds',
  },
  {
    id: 'training',
    days: [3],
    start: 14,
    end: 16,
    kind: 'client',
    title: 'Training for officials',
    who: 'Government officials and our trainers',
    in: 'The new service and its user guide',
    out: 'Officials who can process applications themselves',
  },
  {
    id: 'gonogo',
    days: [4],
    start: 11,
    end: 11.5,
    kind: 'quality',
    title: 'Release go or no-go',
    label: 'Go / no-go',
    who: 'Dev, QA and support leads',
    in: 'Test results, open bugs and the rollback plan',
    out: 'A release that is ready, or a clear reason to wait',
  },
  {
    id: 'report',
    days: [4],
    start: 15,
    end: 16,
    kind: 'team',
    title: 'Report to leadership',
    who: 'Our project director and executives',
    in: 'Milestones, team load and bug-fix rates',
    out: 'One clear page on health, risks and next steps',
  },
];

/* ---------- the escalation path, in "How I work" ---------- */

export const ESC_TIERS = [
  { at: 0, when: 'From the start', who: 'L1 support', does: 'Answers the user, fixes what is known, logs everything.' },
  { at: 50, when: 'At 50%', who: 'Team lead', does: 'Gets an alert and checks the ticket has the right owner.' },
  { at: 75, when: 'At 75%', who: 'L2, the implementation team', does: 'Takes the ticket over. The client hears what to expect.' },
  { at: 90, when: 'At 90%', who: 'Core development', does: 'Joins with the full history attached, so nobody asks the user twice.' },
  { at: 100, when: 'At 100%', who: 'The breach plan', does: 'The response agreed in advance runs: who calls whom, and what the client is told.' },
];

// The label and colour for the share of the SLA used, highest threshold first.
export const ESC_STATE = [
  [100, 'breached', '#ff6a3d'],
  [90, 'with core development', '#ff6a3d'],
  [75, 'escalated to L2', 'var(--mark)'],
  [50, 'team lead alerted', 'var(--mark)'],
  [0, 'on time', '#35c98b'],
];
