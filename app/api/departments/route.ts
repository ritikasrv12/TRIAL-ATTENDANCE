import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { departmentSchema } from "@/lib/validations"

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: { employees: true },
        },
      },
      orderBy: { name: "asc" },
    })

    return NextResponse.json(departments)
  } catch (error) {
    console.error("Get departments error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = departmentSchema.parse(body)

    const existingDept = await prisma.department.findUnique({
      where: { name: validatedData.name },
    })

    if (existingDept) {
      return NextResponse.json(
        { error: "Department already exists" },
        { status: 400 }
      )
    }

    const department = await prisma.department.create({
      data: validatedData,
    })

    return NextResponse.json(
      { message: "Department created successfully", department },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create department error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
