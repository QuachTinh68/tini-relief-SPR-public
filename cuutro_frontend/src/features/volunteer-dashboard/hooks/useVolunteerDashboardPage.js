import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  acceptVolunteerTask,
  fetchVolunteerDashboard,
  fetchVolunteerNotifications,
  readVolunteerNotification,
  reportVolunteerTaskIssue,
  startVolunteerTask,
  submitVolunteerTask,
} from '../api/volunteerDashboardApi'

export function useVolunteerDashboardPage() {
  const queryClient = useQueryClient()
  const [taskFilter, setTaskFilter] = useState('ALL')

  const dashboardQuery = useQuery({
    queryKey: ['volunteer', 'dashboard'],
    queryFn: fetchVolunteerDashboard,
    staleTime: 30_000,
    refetchInterval: 60_000,
  })

  const notificationsQuery = useQuery({
    queryKey: ['volunteer', 'notifications'],
    queryFn: fetchVolunteerNotifications,
    staleTime: 15_000,
  })

  const actionMutation = useMutation({
    mutationFn: async ({ taskId, action }) => {
      if (action === 'accept') return acceptVolunteerTask(taskId)
      if (action === 'start') return startVolunteerTask(taskId)
      if (action === 'submit') return submitVolunteerTask(taskId)
      return reportVolunteerTaskIssue(taskId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer'] })
    },
  })

  const readNotificationMutation = useMutation({
    mutationFn: readVolunteerNotification,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['volunteer', 'notifications'] }),
  })

  const filteredTasks = useMemo(() => {
    const tasks = dashboardQuery.data?.tasksToday || []
    const st = (s) => String(s || '').toUpperCase()
    const done = (s) => ['ADMIN_VERIFIED', 'APPROVED', 'CLOSED', 'COMPLETED', 'VERIFIED'].includes(st(s))
    const cancelled = (s) => ['CANCELLED', 'ADMIN_REJECTED', 'REJECTED'].includes(st(s))
    const now = Date.now()

    if (taskFilter === 'ALL') return tasks
    if (taskFilter === 'TODAY') return tasks
    if (taskFilter === 'URGENT') return tasks.filter((t) => ['HIGH', 'CRITICAL', 'SOS'].includes(st(t.priority)))
    if (taskFilter === 'PENDING') return tasks.filter((t) => !['SUBMITTED', 'APPROVED', 'CLOSED'].includes(st(t.status)))
    if (taskFilter === 'OVERDUE') {
      return tasks.filter((t) => {
        if (!t.dueAt || done(t.status) || cancelled(t.status)) return false
        return new Date(t.dueAt).getTime() < now
      })
    }
    if (taskFilter === 'WAIT_ADMIN') return tasks.filter((t) => st(t.status) === 'SUBMITTED')
    if (taskFilter === 'DONE') return tasks.filter((t) => done(t.status))
    return tasks
  }, [dashboardQuery.data?.tasksToday, taskFilter])

  return {
    dashboardQuery,
    notificationsQuery,
    taskFilter,
    setTaskFilter,
    tasks: filteredTasks,
    onTaskAction: (taskId, action) => actionMutation.mutate({ taskId, action }),
    onReadNotification: (id) => readNotificationMutation.mutate(id),
    actionLoading: actionMutation.isPending,
  }
}

