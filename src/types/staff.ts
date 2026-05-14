export interface Student {
  id: number
  studentCode: string
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  address: string
  phoneNumber: string
  email: string
  guardianName: string
  guardianPhone: string
  guardianRelation: string
  className: string
  section: string
  status: string
  createdAt: string
}

export interface StudentRequest {
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  address: string
  phoneNumber: string
  email: string
  guardianName: string
  guardianPhone: string
  guardianRelation: string
  className: string
  section: string
}