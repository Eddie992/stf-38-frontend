import { format, formatDistance, differenceInMinutes, differenceInHours } from 'date-fns';

/**
 * Format a date to a readable string
 * @param {string|Date} date - The date to format
 * @param {string} formatStr - The format string (default: 'MMM dd, yyyy')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
    if (!date) return '-';
    return format(new Date(date), formatStr);
};

/**
 * Format a time to HH:mm format
 * @param {string|Date} time - The time to format
 * @returns {string} Formatted time string
 */
export const formatTime = (time) => {
    if (!time) return '-';
    return format(new Date(time), 'HH:mm');
};

/**
 * Format a datetime to readable format
 * @param {string|Date} datetime - The datetime to format
 * @returns {string} Formatted datetime string
 */
export const formatDateTime = (datetime) => {
    if (!datetime) return '-';
    return format(new Date(datetime), 'MMM dd, yyyy HH:mm');
};

/**
 * Calculate duration between two times
 * @param {string|Date} startTime - Start time
 * @param {string|Date} endTime - End time
 * @returns {string} Duration in hours and minutes (e.g., "8h 30m")
 */
export const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return '-';

    const start = new Date(startTime);
    const end = new Date(endTime);

    const totalMinutes = differenceInMinutes(end, start);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) return `${minutes}m`;
    if (minutes === 0) return `${hours}h`;
    return `${hours}h ${minutes}m`;
};

/**
 * Calculate total hours as a decimal
 * @param {string|Date} startTime - Start time
 * @param {string|Date} endTime - End time
 * @returns {number} Total hours as decimal
 */
export const calculateHours = (startTime, endTime) => {
    if (!startTime || !endTime) return 0;

    const start = new Date(startTime);
    const end = new Date(endTime);

    const totalMinutes = differenceInMinutes(end, start);
    return (totalMinutes / 60).toFixed(2);
};

/**
 * Format hours to readable string
 * @param {number} hours - Hours as decimal
 * @returns {string} Formatted hours (e.g., "8.5 hours")
 */
export const formatHours = (hours) => {
    if (!hours || hours === 0) return '0 hours';
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
};

/**
 * Get time ago string
 * @param {string|Date} date - The date
 * @returns {string} Time ago string (e.g., "2 hours ago")
 */
export const getTimeAgo = (date) => {
    if (!date) return '-';
    return formatDistance(new Date(date), new Date(), { addSuffix: true });
};

/**
 * Get current time in HH:mm format
 * @returns {string} Current time
 */
export const getCurrentTime = () => {
    return format(new Date(), 'HH:mm:ss');
};

/**
 * Get current date in readable format
 * @returns {string} Current date
 */
export const getCurrentDate = () => {
    return format(new Date(), 'EEEE, MMMM dd, yyyy');
};
