import { NOTIFICATIONS_API_BASE } from '../registry/config'

export type NotificationStatus = 'none' | 'scheduled' | 'sent' | 'failed'

export type NotificationStatusItem = {
  recordId: string
  status: NotificationStatus
  scheduledFor: string | null
  sentAt: string | null
  error: string | null
}

const base = () => NOTIFICATIONS_API_BASE.replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(base() + path, {
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      ...init,
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export async function scheduleDepartureNotification(input: {
  recordId: string
  childName: string
  guardianEmail: string
  scheduledEndAt: string
}) {
  return request<{ ok: boolean }>('/api/notifications/schedule', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export async function cancelDepartureNotification(recordId: string, reason: string) {
  return request<{ ok: boolean }>('/api/notifications/cancel', {
    method: 'POST',
    body: JSON.stringify({ recordId, reason }),
  })
}

export async function retryDepartureNotification(recordId: string) {
  return request<{ ok: boolean }>('/api/notifications/retry', {
    method: 'POST',
    body: JSON.stringify({ recordId }),
  })
}

export async function fetchNotificationStatuses(recordIds: string[]) {
  if (recordIds.length === 0) return [] as NotificationStatusItem[]
  const q = encodeURIComponent(recordIds.join(','))
  const data = await request<{ items: NotificationStatusItem[] }>(`/api/notifications/status?recordIds=${q}`)
  return data?.items ?? []
}
