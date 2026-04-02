'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

// Mock Notification type (if you use Prisma, replace with `Notification`)
interface Notification {
  id: string
  type: 'status_update' | 'delivery' | 'alert'
  title: string
  message: string
  read: boolean
  createdAt: string
}

interface NotificationCenterProps {
  notifications: Notification[]
  onMarkRead?: (id: string) => Promise<void>
  onMarkAllRead?: () => Promise<void>
}

const typeColors = {
  status_update: 'bg-blue-50 border-blue-200',
  delivery: 'bg-green-50 border-green-200',
  alert: 'bg-red-50 border-red-200',
}

const typeIcons = {
  status_update: '📦',
  delivery: '✓',
  alert: '⚠️',
}

export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
}: NotificationCenterProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length
  const visibleNotifications = notifications.filter((n) => !dismissed.has(n.id))

  const handleMarkRead = async (id: string) => {
    setLoading(true)
    try {
      if (onMarkRead) await onMarkRead(id)
      setDismissed((prev) => new Set(prev).add(id))
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAllRead = async () => {
    setLoading(true)
    try {
      if (onMarkAllRead) await onMarkAllRead()
      setDismissed(new Set(notifications.map((n) => n.id)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Notifications</h3>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-600">
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={loading}
            className="text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications list */}
      <div className="space-y-3">
        {visibleNotifications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No notifications</div>
        ) : (
          visibleNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg border flex items-start justify-between gap-3 transition-opacity ${
                typeColors[notification.type] || typeColors.status_update
              } ${notification.read ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-3 flex-1">
                <span className="text-lg flex-shrink-0">
                  {typeIcons[notification.type] || '📬'}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 text-sm">
                    {notification.title}
                  </h4>
                  <p className="text-sm text-gray-700 mt-1 break-words">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleMarkRead(notification.id)}
                disabled={loading || notification.read}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0 disabled:opacity-50"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}