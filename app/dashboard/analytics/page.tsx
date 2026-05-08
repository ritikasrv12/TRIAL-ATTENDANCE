import { DashboardHeader } from '@/components/dashboard-header'
import { AttendanceChart } from '@/components/dashboard/attendance-chart'
import { MonthlyTrendChart } from '@/components/dashboard/monthly-trend-chart'
import { DepartmentChart } from '@/components/dashboard/department-chart'
import { StatsCards } from '@/components/dashboard/stats-cards'

export default function AnalyticsPage() {
  return (
    <>
      <DashboardHeader 
        title="Analytics" 
        description="Comprehensive attendance analytics and insights."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 lg:p-6 space-y-6">
          <StatsCards />
          
          <div className="grid gap-6 lg:grid-cols-2">
            <AttendanceChart />
            <MonthlyTrendChart />
          </div>

          <DepartmentChart />
        </div>
      </div>
    </>
  )
}
