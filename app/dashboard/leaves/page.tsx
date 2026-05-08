import { DashboardHeader } from "@/components/dashboard-header"
import { LeaveManagement } from "@/components/dashboard/leave-management"
import { auth } from "@/lib/auth"

export default async function LeavesPage() {
  const session = await auth()
  const isAdmin = session?.user?.role === "ADMIN"

  return (
    <>
      <DashboardHeader
        title="Leave Management"
        description={
          isAdmin
            ? "Review and manage employee leave requests."
            : "View and apply for leave."
        }
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 lg:p-6">
          <LeaveManagement isAdmin={isAdmin} />
        </div>
      </div>
    </>
  )
}
