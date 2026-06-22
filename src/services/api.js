// src/services/api.js
import axios from 'axios';

const API = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
});

export const analyzeContract = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await API.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const getAllContracts = () => API.get('/contracts');
export const getContractResults = (id) => API.get(`/contracts/${id}/results`);
export const getAllReports = () => API.get('/reports/all');
export const getDefaultReport = () => API.get('/report');