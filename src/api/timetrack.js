import axiosInstance from './axios';
import { API_ENDPOINTS, USE_MOCK_API } from '../utils/constants';
import { mockAPI } from './mockData';

/**
 * Clock in
 * @returns {Promise} Response with clock in data
 */
export const clockIn = async () => {
    if (USE_MOCK_API) return (await mockAPI.clockIn()).data;
    const response = await axiosInstance.post(API_ENDPOINTS.CLOCK_IN);
    return response.data;
};

/**
 * Clock out
 * @returns {Promise} Response with clock out data
 */
export const clockOut = async (confirm = false) => {
    if (USE_MOCK_API) return (await mockAPI.clockOut()).data;
    const response = await axiosInstance.post(API_ENDPOINTS.CLOCK_OUT, confirm ? { confirm: true } : {});
    return response.data;
};

/**
 * Start lunch break
 * @returns {Promise} Response with break start data
 */
export const startBreak = async () => {
    if (USE_MOCK_API) {
        return { message: 'Break started successfully', timestamp: new Date().toISOString() };
    }
    const response = await axiosInstance.post(API_ENDPOINTS.START_BREAK);
    return response.data;
};

/**
 * End lunch break
 * @returns {Promise} Response with break end data
 */
export const endBreak = async () => {
    if (USE_MOCK_API) {
        return { message: 'Break ended successfully', timestamp: new Date().toISOString() };
    }
    const response = await axiosInstance.post(API_ENDPOINTS.END_BREAK);
    return response.data;
};

/**
 * Get employee's own time records
 * @param {Object} params - Query parameters (e.g., date range, filters)
 * @returns {Promise} Response with time records
 */
export const getMyRecords = async (params = {}) => {
    if (USE_MOCK_API) return (await mockAPI.getMyRecords()).data;
    const response = await axiosInstance.get(API_ENDPOINTS.MY_RECORDS, { params });
    return response.data;
};

/**
 * Get all employees' time records (supervisor only)
 * @param {Object} params - Query parameters (e.g., employee_id, date range)
 * @returns {Promise} Response with all time records
 */
export const getAllRecords = async (params = {}) => {
    if (USE_MOCK_API) return (await mockAPI.getAllRecords()).data;
    const response = await axiosInstance.get(API_ENDPOINTS.ALL_RECORDS, { params });
    return response.data;
};

/**
 * Get pending approval requests (supervisor only)
 * @returns {Promise} Response with pending records
 */
export const getPendingApprovals = async () => {
    if (USE_MOCK_API) return (await mockAPI.getPendingApprovals()).data;
    const response = await axiosInstance.get(API_ENDPOINTS.PENDING_APPROVALS);
    return response.data;
};

/**
 * Approve a time record (supervisor only)
 * @param {number|string} recordId - ID of the record to approve
 * @returns {Promise} Response
 */
export const approveRecord = async (recordId) => {
    if (USE_MOCK_API) return (await mockAPI.approveRecord(recordId)).data;
    const response = await axiosInstance.post(`${API_ENDPOINTS.APPROVE_RECORD}${recordId}/`);
    return response.data;
};

/**
 * Reject a time record (supervisor only)
 * @param {number|string} recordId - ID of the record to reject
 * @param {string} reason - Reason for rejection
 * @returns {Promise} Response
 */
export const rejectRecord = async (recordId, reason) => {
    if (USE_MOCK_API) return (await mockAPI.rejectRecord(recordId, reason)).data;
    const response = await axiosInstance.post(`${API_ENDPOINTS.REJECT_RECORD}${recordId}/`, {
        reason,
    });
    return response.data;
};

/**
 * Add note to a time record
 * @param {number|string} recordId - ID of the record
 * @param {string} note - Note text
 * @returns {Promise} Response
 */
export const addNote = async (recordId, note) => {
    if (USE_MOCK_API) return (await mockAPI.addNote(recordId, note)).data;
    const response = await axiosInstance.post(API_ENDPOINTS.ADD_NOTE, {
        record_id: recordId,
        note,
    });
    return response.data;
};
