import axios from 'axios'
import type { Student, StudentRequest } from '../types/student'

const api = axios.create({ baseURL: 'http://localhost:8080' })

export const studentApi = {
  getAll: () => api.get<Student[]>('/api/students').then(r => r.data),
  getById: (id: number) => api.get<Student>(`/api/students/${id}`).then(r => r.data),
  create: (data: StudentRequest) => api.post<Student>('/api/students', data).then(r => r.data),
  update: (id: number, data: StudentRequest) => api.put<Student>(`/api/students/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/api/students/${id}`),
}