"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, LogIn, LogOut, CheckCircle2, Coffee, Loader2, AlertCircle } from "lucide-react"
import { format } from "date-fns"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function AttendanceMarking() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data, mutate } = useSWR("/api/attendance/today", fetcher, {
    refreshInterval: 30000,
  })

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleCheckIn = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check-in" }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Failed to check in")
        return
      }

      mutate()
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCheckOut = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check-out" }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Failed to check out")
        return
      }

      mutate()
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const currentDate = format(currentTime, "EEEE, MMMM d, yyyy")
  const timeString = format(currentTime, "hh:mm:ss a")

  const checkInTime = data?.checkInTime
    ? format(new Date(data.checkInTime), "hh:mm a")
    : null
  const checkOutTime = data?.checkOutTime
    ? format(new Date(data.checkOutTime), "hh:mm a")
    : null
  const hasCheckedIn = data?.hasCheckedIn || false
  const hasCheckedOut = data?.hasCheckedOut || false
  const status = data?.status

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Mark Attendance
        </CardTitle>
        <CardDescription>{currentDate}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="text-5xl font-bold tracking-tight tabular-nums">
              {timeString}
            </div>
            <p className="text-sm text-muted-foreground mt-1">Current Time</p>
          </div>
        </div>

        {status && (
          <div className="flex justify-center">
            <Badge
              variant="outline"
              className={
                status === "PRESENT"
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                  : status === "LATE"
                    ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                    : status === "ON_LEAVE"
                      ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                      : "bg-muted text-muted-foreground"
              }
            >
              {status.replace("_", " ")}
            </Badge>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-border/50 p-4 text-center bg-muted/20">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground mb-2">
              <LogIn className="h-4 w-4" />
              Check In
            </div>
            {checkInTime ? (
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-lg font-semibold">{checkInTime}</span>
              </div>
            ) : (
              <span className="text-lg text-muted-foreground">--:--</span>
            )}
          </div>
          <div className="rounded-lg border border-border/50 p-4 text-center bg-muted/20">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground mb-2">
              <LogOut className="h-4 w-4" />
              Check Out
            </div>
            {checkOutTime ? (
              <div className="flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-lg font-semibold">{checkOutTime}</span>
              </div>
            ) : (
              <span className="text-lg text-muted-foreground">--:--</span>
            )}
          </div>
        </div>

        {data?.workingHours && (
          <div className="text-center text-sm text-muted-foreground">
            Working hours: <span className="font-medium">{data.workingHours.toFixed(2)}h</span>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="space-y-3">
          {!hasCheckedIn ? (
            <Button onClick={handleCheckIn} className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              Check In Now
            </Button>
          ) : !hasCheckedOut ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sm text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                You&apos;re checked in for today
              </div>
              <Button
                onClick={handleCheckOut}
                variant="outline"
                className="w-full"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="mr-2 h-4 w-4" />
                )}
                Check Out
              </Button>
            </>
          ) : (
            <div className="text-center space-y-2">
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30 px-4 py-2"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Workday Completed
              </Badge>
              <p className="text-sm text-muted-foreground">Have a great evening!</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border/50">
          <Coffee className="h-3 w-3" />
          Attendance is tracked in real-time
        </div>
      </CardContent>
    </Card>
  )
}
