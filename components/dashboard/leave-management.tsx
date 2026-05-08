"use client"

import { useState } from "react"
import useSWR from "swr"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Check, X, Clock, Plus, Loader2 } from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { leaveSchema, type LeaveInput } from "@/lib/validations"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  APPROVED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
  REJECTED: "bg-red-500/10 text-red-500 border-red-500/30",
}

const typeColors: Record<string, string> = {
  ANNUAL: "bg-blue-500/10 text-blue-500 border-blue-500/30",
  SICK: "bg-red-500/10 text-red-500 border-red-500/30",
  CASUAL: "bg-purple-500/10 text-purple-500 border-purple-500/30",
  MATERNITY: "bg-pink-500/10 text-pink-500 border-pink-500/30",
  PATERNITY: "bg-cyan-500/10 text-cyan-500 border-cyan-500/30",
  UNPAID: "bg-gray-500/10 text-gray-500 border-gray-500/30",
}

interface Leave {
  id: string
  userId: string
  type: string
  startDate: string
  endDate: string
  reason: string
  status: string
  createdAt: string
  user: {
    firstName: string
    lastName: string
    employeeId: string
    department: { name: string } | null
  }
}

export function LeaveManagement({ isAdmin = false }: { isAdmin?: boolean }) {
  const [activeTab, setActiveTab] = useState("all")
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const { data, isLoading, mutate } = useSWR(
    `/api/leaves${activeTab !== "all" ? `?status=${activeTab.toUpperCase()}` : ""}`,
    fetcher
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LeaveInput>({
    resolver: zodResolver(leaveSchema),
  })

  const onSubmit = async (formData: LeaveInput) => {
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        mutate()
        setIsApplyDialogOpen(false)
        reset()
      }
    } catch (error) {
      console.error("Error applying for leave:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleApprove = async (id: string) => {
    setProcessingId(id)
    try {
      await fetch(`/api/leaves/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" }),
      })
      mutate()
    } catch (error) {
      console.error("Error approving leave:", error)
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (id: string) => {
    setProcessingId(id)
    try {
      await fetch(`/api/leaves/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REJECTED" }),
      })
      mutate()
    } catch (error) {
      console.error("Error rejecting leave:", error)
    } finally {
      setProcessingId(null)
    }
  }

  const leaves: Leave[] = data?.leaves || []
  const pendingCount = leaves.filter((l) => l.status === "PENDING").length

  return (
    <>
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Leave Requests
                {pendingCount > 0 && (
                  <Badge variant="secondary" className="bg-amber-500/10 text-amber-500">
                    {pendingCount} pending
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {isAdmin
                  ? "Review and manage employee leave applications"
                  : "View and apply for leave"}
              </CardDescription>
            </div>
            {!isAdmin && (
              <Button onClick={() => setIsApplyDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Apply for Leave
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            <TabsContent value={activeTab}>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="rounded-md border border-border/50 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="font-semibold">Employee</TableHead>
                        <TableHead className="font-semibold">Type</TableHead>
                        <TableHead className="font-semibold">Duration</TableHead>
                        <TableHead className="font-semibold">Reason</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        {isAdmin && (
                          <TableHead className="font-semibold text-right">Actions</TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaves.map((leave) => (
                        <TableRow key={leave.id} className="hover:bg-muted/30">
                          <TableCell>
                            <div className="font-medium">
                              {leave.user.firstName} {leave.user.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {leave.user.department?.name || "No department"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`${typeColors[leave.type]} capitalize`}
                            >
                              {leave.type.toLowerCase()}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {format(new Date(leave.startDate), "MMM d")} -{" "}
                              {format(new Date(leave.endDate), "MMM d")}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {differenceInDays(
                                new Date(leave.endDate),
                                new Date(leave.startDate)
                              ) + 1}{" "}
                              day(s)
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <p className="truncate text-sm">{leave.reason}</p>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`${statusColors[leave.status]} capitalize`}
                            >
                              {leave.status.toLowerCase()}
                            </Badge>
                          </TableCell>
                          {isAdmin && (
                            <TableCell className="text-right">
                              {leave.status === "PENDING" ? (
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                                    onClick={() => handleApprove(leave.id)}
                                    disabled={processingId === leave.id}
                                  >
                                    {processingId === leave.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <>
                                        <Check className="mr-1 h-4 w-4" />
                                        Approve
                                      </>
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-red-500 hover:text-red-500 hover:bg-red-500/10"
                                    onClick={() => handleReject(leave.id)}
                                    disabled={processingId === leave.id}
                                  >
                                    {processingId === leave.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <>
                                        <X className="mr-1 h-4 w-4" />
                                        Reject
                                      </>
                                    )}
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground flex items-center justify-end gap-1">
                                  <Clock className="h-3 w-3" />
                                  Processed
                                </span>
                              )}
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {!isLoading && leaves.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No leave requests found.
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
            <DialogDescription>
              Fill in the details to submit a leave request.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="type">Leave Type</Label>
                <Select onValueChange={(value) => setValue("type", value as LeaveInput["type"])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ANNUAL">Annual Leave</SelectItem>
                    <SelectItem value="SICK">Sick Leave</SelectItem>
                    <SelectItem value="CASUAL">Casual Leave</SelectItem>
                    <SelectItem value="MATERNITY">Maternity Leave</SelectItem>
                    <SelectItem value="PATERNITY">Paternity Leave</SelectItem>
                    <SelectItem value="UNPAID">Unpaid Leave</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-sm text-destructive">{errors.type.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" type="date" {...register("startDate")} />
                  {errors.startDate && (
                    <p className="text-sm text-destructive">{errors.startDate.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input id="endDate" type="date" {...register("endDate")} />
                  {errors.endDate && (
                    <p className="text-sm text-destructive">{errors.endDate.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  {...register("reason")}
                  placeholder="Please provide a reason for your leave request..."
                  rows={3}
                />
                {errors.reason && (
                  <p className="text-sm text-destructive">{errors.reason.message}</p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsApplyDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
