"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, UserX, CalendarClock, Clock, TrendingUp } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function StatsCards() {
  const { data, isLoading, error } = useSWR("/api/dashboard", fetcher, {
    refreshInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="border-border/50 animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-24 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Failed to load statistics. Please check your database connection.
      </div>
    )
  }

  const stats = data?.stats || {
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    onLeaveToday: 0,
    pendingLeaves: 0,
    averageAttendance: 0,
  }

  const cards = [
    {
      title: "Total Employees",
      value: stats.totalEmployees,
      icon: Users,
      description: "Active workforce",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Present Today",
      value: stats.presentToday,
      icon: UserCheck,
      description: "Checked in",
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Absent Today",
      value: stats.absentToday,
      icon: UserX,
      description: "Not checked in",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      title: "On Leave",
      value: stats.onLeaveToday,
      icon: CalendarClock,
      description: "Approved leaves",
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      title: "Pending Leaves",
      value: stats.pendingLeaves,
      icon: Clock,
      description: "Awaiting approval",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Avg. Attendance",
      value: `${stats.averageAttendance}%`,
      icon: TrendingUp,
      description: "This month",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.title} className="border-border/50 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
