"use client"

import useSWR from "swr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { Loader2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const statusColors: Record<string, string> = {
  PRESENT: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
  ABSENT: "bg-red-500/10 text-red-500 border-red-500/30",
  LATE: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  HALF_DAY: "bg-purple-500/10 text-purple-500 border-purple-500/30",
  ON_LEAVE: "bg-blue-500/10 text-blue-500 border-blue-500/30",
}

interface RecentAttendance {
  id: string
  checkIn: string | null
  checkOut: string | null
  status: string
  user: {
    firstName: string
    lastName: string
    avatar: string | null
  }
}

export function RecentActivity() {
  const { data, isLoading } = useSWR("/api/dashboard", fetcher, {
    refreshInterval: 30000,
  })

  if (isLoading) {
    return (
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest attendance updates from today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  const recentRecords: RecentAttendance[] = data?.recentActivity || []

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest attendance updates from today</CardDescription>
      </CardHeader>
      <CardContent>
        {recentRecords.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No activity recorded today yet.
          </div>
        ) : (
          <div className="space-y-4">
            {recentRecords.map((record) => {
              const initials = `${record.user.firstName[0]}${record.user.lastName[0]}`
              const fullName = `${record.user.firstName} ${record.user.lastName}`

              return (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 bg-primary/10">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-sm">{fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        {record.checkIn
                          ? `Check in: ${format(new Date(record.checkIn), "hh:mm a")}`
                          : "Not checked in"}
                        {record.checkOut &&
                          ` - Out: ${format(new Date(record.checkOut), "hh:mm a")}`}
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${statusColors[record.status] || ""} capitalize text-xs`}
                  >
                    {record.status.replace("_", " ").toLowerCase()}
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
