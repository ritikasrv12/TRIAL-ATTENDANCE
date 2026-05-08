import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, subMonths, eachDayOfInterval, format } from "date-fns"

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)
    const weekStart = subDays(todayStart, 6)
    const monthStart = startOfMonth(today)
    const monthEnd = endOfMonth(today)

    // Get total employees
    const totalEmployees = await prisma.user.count({
      where: { isActive: true },
    })

    // Get today's attendance stats
    const [presentToday, lateToday, onLeaveToday] = await Promise.all([
      prisma.attendance.count({
        where: {
          date: { gte: todayStart, lte: todayEnd },
          status: "PRESENT",
        },
      }),
      prisma.attendance.count({
        where: {
          date: { gte: todayStart, lte: todayEnd },
          status: "LATE",
        },
      }),
      prisma.attendance.count({
        where: {
          date: { gte: todayStart, lte: todayEnd },
          status: "ON_LEAVE",
        },
      }),
    ])

    const absentToday = totalEmployees - presentToday - lateToday - onLeaveToday

    // Get pending leaves count
    const pendingLeaves = await prisma.leave.count({
      where: { status: "PENDING" },
    })

    // Calculate average attendance for the month
    const monthAttendance = await prisma.attendance.count({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        status: { in: ["PRESENT", "LATE"] },
      },
    })

    const workingDays = Math.min(
      eachDayOfInterval({ start: monthStart, end: today }).filter(
        (d) => d.getDay() !== 0 && d.getDay() !== 6
      ).length,
      1
    )

    const averageAttendance = Math.round(
      (monthAttendance / (totalEmployees * workingDays)) * 100
    ) || 0

    // Get weekly attendance data
    const weekDays = eachDayOfInterval({ start: weekStart, end: today })
    const weeklyData = await Promise.all(
      weekDays.map(async (day) => {
        const dayStart = startOfDay(day)
        const dayEnd = endOfDay(day)

        const [present, late, absent, onLeave] = await Promise.all([
          prisma.attendance.count({
            where: {
              date: { gte: dayStart, lte: dayEnd },
              status: "PRESENT",
            },
          }),
          prisma.attendance.count({
            where: {
              date: { gte: dayStart, lte: dayEnd },
              status: "LATE",
            },
          }),
          prisma.attendance.count({
            where: {
              date: { gte: dayStart, lte: dayEnd },
              status: "ABSENT",
            },
          }),
          prisma.attendance.count({
            where: {
              date: { gte: dayStart, lte: dayEnd },
              status: "ON_LEAVE",
            },
          }),
        ])

        return {
          date: format(day, "EEE"),
          present: present + late,
          absent: Math.max(0, totalEmployees - present - late - onLeave),
          late,
          onLeave,
        }
      })
    )

    // Get monthly trend (last 6 months)
    const monthlyTrend = await Promise.all(
      Array.from({ length: 6 }).map(async (_, i) => {
        const monthDate = subMonths(today, 5 - i)
        const mStart = startOfMonth(monthDate)
        const mEnd = endOfMonth(monthDate)

        const [present, late] = await Promise.all([
          prisma.attendance.count({
            where: {
              date: { gte: mStart, lte: mEnd },
              status: "PRESENT",
            },
          }),
          prisma.attendance.count({
            where: {
              date: { gte: mStart, lte: mEnd },
              status: "LATE",
            },
          }),
        ])

        const daysInMonth = eachDayOfInterval({ start: mStart, end: mEnd }).filter(
          (d) => d.getDay() !== 0 && d.getDay() !== 6
        ).length

        const rate = Math.round(
          ((present + late) / Math.max(totalEmployees * daysInMonth, 1)) * 100
        )

        return {
          month: format(monthDate, "MMM"),
          attendance: Math.min(rate, 100),
        }
      })
    )

    // Get department stats
    const departments = await prisma.department.findMany({
      include: {
        _count: { select: { employees: true } },
        employees: {
          select: {
            attendances: {
              where: {
                date: { gte: monthStart, lte: monthEnd },
                status: { in: ["PRESENT", "LATE"] },
              },
            },
          },
        },
      },
    })

    const departmentStats = departments.map((dept) => {
      const totalAttendance = dept.employees.reduce(
        (sum, emp) => sum + emp.attendances.length,
        0
      )
      const rate = Math.round(
        (totalAttendance / Math.max(dept._count.employees * workingDays, 1)) * 100
      )
      return {
        name: dept.name,
        employees: dept._count.employees,
        attendance: Math.min(rate, 100),
      }
    })

    // Get recent activity
    const recentActivity = await prisma.attendance.findMany({
      where: {
        date: { gte: todayStart, lte: todayEnd },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    })

    return NextResponse.json({
      stats: {
        totalEmployees,
        presentToday: presentToday + lateToday,
        absentToday,
        onLeaveToday,
        pendingLeaves,
        averageAttendance,
      },
      weeklyData,
      monthlyTrend,
      departmentStats,
      recentActivity,
    })
  } catch (error) {
    console.error("Get dashboard stats error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
