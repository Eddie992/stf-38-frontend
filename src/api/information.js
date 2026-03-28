import axiosInstance from './axios';
import { API_ENDPOINTS } from '../utils/constants';

export const getCommunications = (params = {}) =>
    axiosInstance.get(API_ENDPOINTS.COMMUNICATIONS, { params }).then(r => r.data);

export const createCommunication = (data) =>
    axiosInstance.post(API_ENDPOINTS.COMMUNICATIONS, data).then(r => r.data);

export const getEmployees = () =>
    axiosInstance.get(API_ENDPOINTS.EMPLOYEES_DIRECTORY).then(r => r.data);

export const getEmployeeDetail = (id) =>
    axiosInstance.get(`${API_ENDPOINTS.EMPLOYEES_DIRECTORY}${id}/`).then(r => r.data);

export const updateCommunication = (id, data) =>
    axiosInstance.patch(`${API_ENDPOINTS.COMMUNICATIONS}${id}/`, data).then(r => r.data);

export const deleteCommunication = (id) =>
    axiosInstance.delete(`${API_ENDPOINTS.COMMUNICATIONS}${id}/`).then(r => r.data);

export const getExtensions = () =>
    axiosInstance.get(API_ENDPOINTS.EXTENSIONS).then(r => r.data);

export const createExtension = (data) =>
    axiosInstance.post(API_ENDPOINTS.EXTENSIONS, data).then(r => r.data);
