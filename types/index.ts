import { Role, AttendanceStatus, LeaveStatus, LeaveType } from "@prisma/client"

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: Role
  departmentId?: string | null
  department?: Department | null
  employeeId: string
  phone?: string | null
  avatar?: string | null
  position?: string | null
  joinDate: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Department {
  id: string
  name: string
  description?: string | null
  employees?: User[]
  createdAt: Date
  updatedAt: Date
}

export interface Attendance {
  id: string
  userId: string
  user?: User
  date: Date
  checkIn?: Date | null
  checkOut?: Date | null
  status: AttendanceStatus
  workingHours?: number | null
  notes?: string | null
  isLate: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Leave {
  id: string
  userId: string
  user?: User
  type: LeaveType
  startDate: Date
  endDate: Date
  reason: string
  status: LeaveStatus
  reviewedBy?: string | null
  reviewedAt?: Date | null
  reviewNotes?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface DashboardStats {
  totalEmployees: number
  presentToday: number
  absentToday: number
  onLeaveToday: number
  pendingLeaves: number
  averageAttendance: number
}

export interface AttendanceRecord {
  date: string
  present: number
  absent: number
  late: number
  onLeave: number
}

export interface DepartmentStats {
  name: string
  employees: number
  attendance: number
}

export type { Role, AttendanceStatus, LeaveStatus, LeaveType }
