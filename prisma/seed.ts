import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"
import { subDays, startOfDay, addHours, addMinutes } from "date-fns"

const prisma = new PrismaClient()

async function main() {
  console.log("Starting seed...")

  // Create departments
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: "Engineering" },
      update: {},
      create: { name: "Engineering", description: "Software development team" },
    }),
    prisma.department.upsert({
      where: { name: "Design" },
      update: {},
      create: { name: "Design", description: "UI/UX design team" },
    }),
    prisma.department.upsert({
      where: { name: "Marketing" },
      update: {},
      create: { name: "Marketing", description: "Marketing and communications" },
    }),
    prisma.department.upsert({
      where: { name: "Human Resources" },
      update: {},
      create: { name: "Human Resources", description: "HR and recruitment" },
    }),
    prisma.department.upsert({
      where: { name: "Finance" },
      update: {},
      create: { name: "Finance", description: "Finance and accounting" },
    }),
  ])

  console.log("Created departments:", departments.length)

  // Create admin user
  const adminPassword = await hash("admin123", 12)
  const admin = await prisma.user.upsert({
    where: { email: "admin@company.com" },
    update: {},
    create: {
      email: "admin@company.com",
      password: adminPassword,
      firstName: "Admin",
      lastName: "User",
      employeeId: "EMP000001",
      role: "ADMIN",
      position: "System Administrator",
      phone: "+1234567890",
      departmentId: departments[3].id, // HR
    },
  })

  console.log("Created admin:", admin.email)

  // Create sample employees
  const employeePassword = await hash("password123", 12)
  const employees = await Promise.all([
    prisma.user.upsert({
      where: { email: "john.doe@company.com" },
      update: {},
      create: {
        email: "john.doe@company.com",
        password: employeePassword,
        firstName: "John",
        lastName: "Doe",
        employeeId: "EMP000002",
        role: "EMPLOYEE",
        position: "Senior Developer",
        phone: "+1234567891",
        departmentId: departments[0].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "jane.smith@company.com" },
      update: {},
      create: {
        email: "jane.smith@company.com",
        password: employeePassword,
        firstName: "Jane",
        lastName: "Smith",
        employeeId: "EMP000003",
        role: "EMPLOYEE",
        position: "UI Designer",
        phone: "+1234567892",
        departmentId: departments[1].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "bob.wilson@company.com" },
      update: {},
      create: {
        email: "bob.wilson@company.com",
        password: employeePassword,
        firstName: "Bob",
        lastName: "Wilson",
        employeeId: "EMP000004",
        role: "EMPLOYEE",
        position: "Marketing Manager",
        phone: "+1234567893",
        departmentId: departments[2].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "alice.johnson@company.com" },
      update: {},
      create: {
        email: "alice.johnson@company.com",
        password: employeePassword,
        firstName: "Alice",
        lastName: "Johnson",
        employeeId: "EMP000005",
        role: "EMPLOYEE",
        position: "Full Stack Developer",
        phone: "+1234567894",
        departmentId: departments[0].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "charlie.brown@company.com" },
      update: {},
      create: {
        email: "charlie.brown@company.com",
        password: employeePassword,
        firstName: "Charlie",
        lastName: "Brown",
        employeeId: "EMP000006",
        role: "EMPLOYEE",
        position: "Finance Analyst",
        phone: "+1234567895",
        departmentId: departments[4].id,
      },
    }),
  ])

  console.log("Created employees:", employees.length)

  // Create attendance records for the last 14 days
  const allUsers = [admin, ...employees]
  const statuses = ["PRESENT", "PRESENT", "PRESENT", "LATE", "ABSENT"] as const

  for (let i = 0; i < 14; i++) {
    const date = startOfDay(subDays(new Date(), i))
    const dayOfWeek = date.getDay()

    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) continue

    for (const user of allUsers) {
      // Random status
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      
      if (status === "ABSENT") continue

      const checkInHour = status === "LATE" ? 9 + Math.floor(Math.random() * 2) : 8 + Math.floor(Math.random() * 1)
      const checkInMinute = Math.floor(Math.random() * 60)
      const checkIn = addMinutes(addHours(date, checkInHour), checkInMinute)
      
      const checkOutHour = 17 + Math.floor(Math.random() * 2)
      const checkOutMinute = Math.floor(Math.random() * 60)
      const checkOut = addMinutes(addHours(date, checkOutHour), checkOutMinute)
      
      const workingHours = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60)

      await prisma.attendance.upsert({
        where: {
          userId_date: {
            userId: user.id,
            date,
          },
        },
        update: {},
        create: {
          userId: user.id,
          date,
          checkIn,
          checkOut,
          status,
          workingHours: Math.round(workingHours * 100) / 100,
          isLate: status === "LATE",
        },
      })
    }
  }

  console.log("Created attendance records")

  // Create sample leave requests
  await Promise.all([
    prisma.leave.create({
      data: {
        userId: employees[0].id,
        type: "ANNUAL",
        startDate: subDays(new Date(), 5),
        endDate: subDays(new Date(), 3),
        reason: "Family vacation planned for this period",
        status: "APPROVED",
        reviewedBy: admin.id,
        reviewedAt: subDays(new Date(), 6),
      },
    }),
    prisma.leave.create({
      data: {
        userId: employees[1].id,
        type: "SICK",
        startDate: new Date(),
        endDate: subDays(new Date(), -2),
        reason: "Not feeling well, need rest and doctor visit",
        status: "PENDING",
      },
    }),
    prisma.leave.create({
      data: {
        userId: employees[2].id,
        type: "CASUAL",
        startDate: subDays(new Date(), -5),
        endDate: subDays(new Date(), -5),
        reason: "Personal errands to attend to",
        status: "PENDING",
      },
    }),
  ])

  console.log("Created leave requests")
  console.log("Seed completed successfully!")
  console.log("\nTest Credentials:")
  console.log("Admin: admin@company.com / admin123")
  console.log("Employee: john.doe@company.com / password123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
