import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { eachDayOfInterval, startOfDay, endOfDay } from "date-fns"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, reviewNotes } = body

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const leave = await prisma.leave.update({
      where: { id },
      data: {
        status,
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNotes,
      },
      include: {
        user: true,
      },
    })

    // If approved, create attendance records with ON_LEAVE status
    if (status === "APPROVED") {
      const leaveDays = eachDayOfInterval({
        start: leave.startDate,
        end: leave.endDate,
      })

      for (const day of leaveDays) {
        const dayStart = startOfDay(day)
        
        // Check if attendance record exists
        const existingAttendance = await prisma.attendance.findFirst({
          where: {
            userId: leave.userId,
            date: {
              gte: dayStart,
              lte: endOfDay(day),
            },
          },
        })

        if (existingAttendance) {
          await prisma.attendance.update({
            where: { id: existingAttendance.id },
            data: { status: "ON_LEAVE" },
          })
        } else {
          await prisma.attendance.create({
            data: {
              userId: leave.userId,
              date: dayStart,
              status: "ON_LEAVE",
            },
          })
        }
      }
    }

    return NextResponse.json({
      message: `Leave request ${status.toLowerCase()}`,
      leave,
    })
  } catch (error) {
    console.error("Update leave error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const leave = await prisma.leave.findUnique({
      where: { id },
    })

    if (!leave) {
      return NextResponse.json({ error: "Leave not found" }, { status: 404 })
    }

    // Employees can only delete their own pending leaves
    if (session.user.role === "EMPLOYEE") {
      if (leave.userId !== session.user.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }
      if (leave.status !== "PENDING") {
        return NextResponse.json(
          { error: "Can only delete pending leave requests" },
          { status: 400 }
        )
      }
    }

    await prisma.leave.delete({
      where: { id },
    })

    return NextResponse.json({ message: "Leave request deleted successfully" })
  } catch (error) {
    console.error("Delete leave error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
