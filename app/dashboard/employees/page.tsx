import { DashboardHeader } from '@/components/dashboard-header'
import { EmployeeTable } from '@/components/dashboard/employee-table'

export default function EmployeesPage() {
  return (
    <>
      <DashboardHeader 
        title="Employees" 
        description="Manage your team members and their details."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 lg:p-6">
          <EmployeeTable />
        </div>
      </div>
    </>
  )
}
