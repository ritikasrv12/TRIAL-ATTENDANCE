import "next-auth"
import { Role } from "@prisma/client"

declare module "next-auth" {
  interface User {
    id: string
    role: Role
    employeeId: string
    departmentId?: string | null
    departmentName?: string | null
  }

  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      employeeId: string
      departmentId?: string
      departmentName?: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    employeeId: string
    departmentId?: string
    departmentName?: string
  }
}
