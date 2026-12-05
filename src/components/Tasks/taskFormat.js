import { TASK_STATUS, TASK_STATUS_BADGE } from '../../utils/constants';

/** "Jane Doe" from an API user detail ({first_name, last_name}); '' when missing. */
export const personName = (detail) =>
    detail ? `${detail.first_name || ''} ${detail.last_name || ''}`.trim() : '';

/** Badge config for a status, with a neutral fallback for unknown values. */
export const statusBadge = (status) =>
    TASK_STATUS_BADGE[status] || { variant: 'gray', label: status || 'Unknown' };

/**
 * Parse an API due date. "2026-12-12" is a calendar day, so it is read as
 * local midnight (new Date("2026-12-12") would be UTC and can land on the 11th).
 */
export const parseDueDate = (value) => {
    if (!value) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const shortDate = (d, now) => {
    const opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-US', opts);
};

/** Done and archived tasks are never overdue. */
const isOpen = (status) => status !== TASK_STATUS.DONE && status !== TASK_STATUS.ARCHIVED;

/**
 * Row label for a due date.
 * Returns { text, overdue } or null when there is no (valid) due date.
 *   today -> "Due today", tomorrow -> "Due tomorrow", else "Due Dec 12"
 *   (year added when not this year). Past due on an open task -> "Overdue · Dec 3".
 */
export const dueLabel = (dueDate, status, now = new Date()) => {
    const d = parseDueDate(dueDate);
    if (!d) return null;
    const days = Math.round((startOfDay(d) - startOfDay(now)) / 86400000);
    if (days < 0 && isOpen(status)) return { text: `Overdue · ${shortDate(d, now)}`, overdue: true };
    if (days === 0) return { text: 'Due today', overdue: false };
    if (days === 1) return { text: 'Due tomorrow', overdue: false };
    return { text: `Due ${shortDate(d, now)}`, overdue: false };
};

/** Full date for detail views: "Dec 12, 2026". */
export const fullDate = (value) => {
    const d = parseDueDate(value);
    return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
};
