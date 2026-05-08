import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, differenceInMinutes } from "date-fns"

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const userId = searchParams.get("userId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const status = searchParams.get("status")

    const where: Record<string, unknown> = {}

    // Employees can only see their own attendance
    if (session.user.role === "EMPLOYEE") {
      where.userId = session.user.id
    } else if (userId) {
      where.userId = userId
    }

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    if (status) {
      where.status = status
    }

    const [attendances, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeId: true,
              department: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { date: "desc" },
      }),
      prisma.attendance.count({ where }),
    ])

    return NextResponse.json({
      attendances,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Get attendance error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { action } = body
    const userId = session.user.id
    const today = new Date()
    const todayStart = startOfDay(today)

    // Check if attendance record exists for today
    let attendance = await prisma.attendance.findFirst({
      where: {
        userId,
        date: {
          gte: todayStart,
          lte: endOfDay(today),
        },
      },
    })

    const workStartTime = new Date(today)
    workStartTime.setHours(9, 0, 0, 0)
    const isLate = today > workStartTime

    if (action === "check-in") {
      if (attendance?.checkIn) {
        return NextResponse.json(
          { error: "Already checked in today" },
          { status: 400 }
        )
      }

      if (attendance) {
        attendance = await prisma.attendance.update({
          where: { id: attendance.id },
          data: {
            checkIn: today,
            status: isLate ? "LATE" : "PRESENT",
            isLate,
          },
        })
      } else {
        attendance = await prisma.attendance.create({
          data: {
            userId,
            date: todayStart,
            checkIn: today,
            status: isLate ? "LATE" : "PRESENT",
            isLate,
          },
        })
      }

      return NextResponse.json({
        message: "Checked in successfully",
        attendance,
      })
    }

    if (action === "check-out") {
      if (!attendance?.checkIn) {
        return NextResponse.json(
          { error: "Must check in first" },
          { status: 400 }
        )
      }

      if (attendance.checkOut) {
        return NextResponse.json(
          { error: "Already checked out today" },
          { status: 400 }
        )
      }

      const workingMinutes = differenceInMinutes(today, attendance.checkIn)
      const workingHours = Math.round((workingMinutes / 60) * 100) / 100

      // Update status based on working hours
      let status = attendance.status
      if (workingHours < 4) {
        status = "HALF_DAY"
      }

      attendance = await prisma.attendance.update({
        where: { id: attendance.id },
        data: {
          checkOut: today,
          workingHours,
          status,
        },
      })

      return NextResponse.json({
        message: "Checked out successfully",
        attendance,
      })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Attendance action error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
