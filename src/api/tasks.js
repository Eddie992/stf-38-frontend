import axiosInstance from './axios';
import { API_ENDPOINTS } from '../utils/constants';

export const getAllTasks = (params = {}) =>
    axiosInstance.get(API_ENDPOINTS.TASKS, { params }).then(r => r.data);

export const getMyTasks = () =>
    axiosInstance.get(API_ENDPOINTS.MY_TASKS).then(r => r.data);

export const getAssignedToMe = () =>
    axiosInstance.get(API_ENDPOINTS.ASSIGNED_TO_ME).then(r => r.data);

export const getAssignedByMe = () =>
    axiosInstance.get(API_ENDPOINTS.ASSIGNED_BY_ME).then(r => r.data);

export const createTask = (data) =>
    axiosInstance.post(API_ENDPOINTS.TASKS, data).then(r => r.data);

export const updateTask = (id, data) =>
    axiosInstance.patch(`${API_ENDPOINTS.TASKS}${id}/`, data).then(r => r.data);

export const deleteTask = (id) =>
    axiosInstance.delete(`${API_ENDPOINTS.TASKS}${id}/`).then(r => r.data);

export const archiveTask = (id) =>
    axiosInstance.patch(`${API_ENDPOINTS.TASKS}${id}/`, { status: 'archived' }).then(r => r.data);
