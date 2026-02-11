/**
 * Time and date formatting utilities
 */

/**
 * Converts decimal hours to "Xh Ym" format
 * @param {number} decimalHours - Hours in decimal format (e.g., 8.5)
 * @returns {string} Formatted string (e.g., "8h 30m")
 */
export const formatHours = (decimalHours) => {
    if (!decimalHours || decimalHours === 0) return '0h';

    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);

    if (minutes === 0) {
        return `${hours}h`;
    }
    return `${hours}h ${minutes}m`;
};

/**
 * Formats time string (HH:MM:SS) to 12-hour format
 * @param {string} timeString - Time in HH:MM:SS format
 * @returns {string} Formatted time (e.g., "9:30 AM")
 */
export const formatTime = (timeString) => {
    if (!timeString) return '--';

    try {
        // Create a date object with arbitrary date but correct time
        const date = new Date(`2000-01-01T${timeString}`);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    } catch (error) {
        return '--';
    }
};

/**
 * Formats date string to readable format
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {string} Formatted date (e.g., "Monday, Jan 15")
 */
export const formatDate = (dateString) => {
    if (!dateString) return '--';

    try {
        const date = new Date(dateString + 'T00:00:00'); // Add time to avoid timezone issues
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        return '--';
    }
};

/**
 * Gets the first day of the current month in YYYY-MM-DD format
 * @returns {string} First day of current month
 */
export const getFirstDayOfMonth = () => {
    const date = new Date();
    date.setDate(1);
    return date.toLocaleDateString('en-CA'); // en-CA gives YYYY-MM-DD
};

/**
 * Gets today's date in YYYY-MM-DD format
 * @returns {string} Today's date
 */
export const getToday = () => {
    return new Date().toLocaleDateString('en-CA');
};

/**
 * Checks if a date is a weekend
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {boolean} True if weekend (Saturday or Sunday)
 */
export const isWeekend = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday = 0, Saturday = 6
};

/**
 * Calculates the total hours from an array of records
 * @param {Array} records - Array of time records with hours_worked field
 * @returns {number} Total hours (decimal)
 */
export const calculateTotalHours = (records) => {
    return records.reduce((sum, record) => {
        return sum + (parseFloat(record.hours_worked) || 0);
    }, 0);
};
