import { DashboardHeader } from '@/components/dashboard-header'
import { AttendanceMarking } from '@/components/dashboard/attendance-marking'
import { AttendanceChart } from '@/components/dashboard/attendance-chart'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export default function AttendancePage() {
  return (
    <>
      <DashboardHeader 
        title="Attendance" 
        description="Track and manage daily attendance records."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 lg:p-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <AttendanceMarking />
            <div className="lg:col-span-2">
              <AttendanceChart />
            </div>
          </div>
          <RecentActivity />
        </div>
      </div>
    </>
  )
}
