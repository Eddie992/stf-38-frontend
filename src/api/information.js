import axiosInstance from './axios';
import { API_ENDPOINTS } from '../utils/constants';

export const getCommunications = (params = {}) =>
    axiosInstance.get(API_ENDPOINTS.COMMUNICATIONS, { params }).then(r => r.data);

export const createCommunication = (data) =>
    axiosInstance.post(API_ENDPOINTS.COMMUNICATIONS, data).then(r => r.data);

export const getEmployees = () =>
    axiosInstance.get(API_ENDPOINTS.EMPLOYEES_DIRECTORY).then(r => r.data);

export const updateCommunication = (id, data) =>
    axiosInstance.patch(`${API_ENDPOINTS.COMMUNICATIONS}${id}/`, data).then(r => r.data);

export const deleteCommunication = (id) =>
    axiosInstance.delete(`${API_ENDPOINTS.COMMUNICATIONS}${id}/`).then(r => r.data);

/** Where the current user may post: { company, service_centres: [{id, name}], home_service_centre } */
export const getAudiences = () =>
    axiosInstance.get(`${API_ENDPOINTS.COMMUNICATIONS}audiences/`).then(r => r.data);

/** Badge text for an announcement's audience. */
export const audienceLabel = (comm) => {
    if (comm.scope === 'company') return 'Company-wide';
    if (comm.scope === 'service_centre') return comm.service_centre_name || 'Service centre';
    return comm.department || 'Department';
};

