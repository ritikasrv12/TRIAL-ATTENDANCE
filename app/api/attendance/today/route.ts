import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { startOfDay, endOfDay } from "date-fns"

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = session.user.id
    const today = new Date()
    const todayStart = startOfDay(today)

    const attendance = await prisma.attendance.findFirst({
      where: {
        userId,
        date: {
          gte: todayStart,
          lte: endOfDay(today),
        },
      },
    })

    return NextResponse.json({
      hasCheckedIn: !!attendance?.checkIn,
      hasCheckedOut: !!attendance?.checkOut,
      checkInTime: attendance?.checkIn,
      checkOutTime: attendance?.checkOut,
      status: attendance?.status,
      workingHours: attendance?.workingHours,
    })
  } catch (error) {
    console.error("Get today attendance error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
