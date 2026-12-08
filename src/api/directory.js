import axiosInstance from './axios';

const BASE = 'directory/';
// Branches are addressed by their public UUID (branch.public_id), never the integer id.
const branch = (publicId) => `${BASE}branches/${publicId}/`;

export const getBranches = (params = {}) =>
    axiosInstance.get(`${BASE}branches/`, { params }).then(r => r.data);

export const getBranch = (id) => axiosInstance.get(branch(id)).then(r => r.data);

export const addExtension = (id, data) =>
    axiosInstance.post(`${branch(id)}extensions/`, data).then(r => r.data);

export const updateExtension = (id, extId, data) =>
    axiosInstance.patch(`${branch(id)}extensions/${extId}/`, data).then(r => r.data);

/** ids: every extension id of the branch, in the new order. Returns the reordered list. */
export const reorderExtensions = (id, ids) =>
    axiosInstance.put(`${branch(id)}extensions/order/`, { ids }).then(r => r.data);

export const LEVELS = [
    { value: 1, label: 'Service Centre Manager' },
    { value: 2, label: 'Leadership' },
    { value: 3, label: 'Staff' },
];

export const deleteExtension = (id, extId) =>
    axiosInstance.delete(`${branch(id)}extensions/${extId}/`);

/** mode: 'merge' | 'replace'. dryRun=true returns a preview and writes nothing. */
export const importExtensions = (id, file, { mode = 'merge', dryRun = true } = {}) => {
    const form = new FormData();
    form.append('file', file);
    form.append('mode', mode);
    form.append('dry_run', dryRun ? 'true' : 'false');
    return axiosInstance.post(`${branch(id)}import/`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
};

export const getOfficers = (id) => axiosInstance.get(`${branch(id)}officers/`).then(r => r.data);

export const setOfficers = (id, userIds) =>
    axiosInstance.put(`${branch(id)}officers/`, { user_ids: userIds }).then(r => r.data);

const saveBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const filenameFrom = (res, fallback) => {
    const match = /filename="([^"]+)"/.exec(res.headers['content-disposition'] || '');
    return match ? match[1] : fallback;
};

export const downloadTemplate = async (type = 'xlsx') => {
    const res = await axiosInstance.get(`${BASE}template/`, { params: { type }, responseType: 'blob' });
    saveBlob(res.data, filenameFrom(res, `branch-extensions-template.${type}`));
};

export const exportBranch = async (id, type = 'xlsx') => {
    const res = await axiosInstance.get(`${branch(id)}export/`, { params: { type }, responseType: 'blob' });
    saveBlob(res.data, filenameFrom(res, `extensions.${type}`));
};

/** Set the service centre the current user works at. Returns { user }. */
export const setMyServiceCentre = (branchId) =>
    axiosInstance.put('user/service-centre/', { service_centre: Number(branchId) }).then(r => r.data);

export const ACCEPTED_FILE_TYPES = '.xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt';

export const apiError = (err, fallback = 'Something went wrong') => {
    const data = err?.response?.data;
    if (!data) return fallback;
    if (typeof data.error === 'string') return data.error;
    if (typeof data.detail === 'string') return data.detail;
    const first = Object.values(data).flat().find(v => typeof v === 'string');
    return first || fallback;
};
