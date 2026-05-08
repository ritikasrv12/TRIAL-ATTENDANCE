import { DashboardHeader } from '@/components/dashboard-header'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { AttendanceChart } from '@/components/dashboard/attendance-chart'
import { MonthlyTrendChart } from '@/components/dashboard/monthly-trend-chart'
import { AttendanceMarking } from '@/components/dashboard/attendance-marking'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader 
        title="Dashboard" 
        description="Welcome back! Here's your team overview."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 lg:p-6 space-y-6">
          <StatsCards />
          
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <AttendanceChart />
            </div>
            <div>
              <AttendanceMarking />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <MonthlyTrendChart />
            <RecentActivity />
          </div>
        </div>
      </div>
    </>
  )
}
