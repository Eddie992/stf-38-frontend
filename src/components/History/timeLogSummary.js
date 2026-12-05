/**
 * Pure helpers for the Time logs page. No React, no API: same input, same output.
 */

/** "2026-12-04" -> "Fri, Dec 4". Parsed as a local date so the day never shifts. */
export const formatShortDay = (dateString) => {
    if (!dateString) return '--';
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '--';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

/**
 * Summary of the rows on screen.
 * daysWorked counts rows with hours > 0 (an open shift with no clock-out has 0 hours
 * and would otherwise drag the average down).
 * @param {Array<{rawHours: number|string}>} rows
 * @returns {{daysWorked: number, totalHours: number, averageHours: number}}
 */
export const summarizeLogs = (rows = []) => {
    const hours = rows.map(r => parseFloat(r.rawHours) || 0);
    const totalHours = hours.reduce((sum, h) => sum + h, 0);
    const daysWorked = hours.filter(h => h > 0).length;
    return {
        daysWorked,
        totalHours,
        averageHours: daysWorked ? totalHours / daysWorked : 0,
    };
};
