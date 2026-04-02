'use client'

import { useState } from 'react'
import { NotificationCenter } from './track-notification'
import type { ShipmentNotification } from "@/domain/tracking";

// Mock Notifications with explicit type
const mockNotifications: ShipmentNotification[] = [
  {
    id: 'notif-1',
    type: 'status_update', // ✅ TS knows this is allowed
    title: 'Shipment Update',
    message: 'Your shipment TRK-1001 has left the warehouse.',
    read: false,
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-2',
    type: 'delivery',
    title: 'Shipment Delivered',
    message: 'Shipment TRK-1002 has been delivered successfully.',
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-3',
    type: 'alert',
    title: 'Delivery Delay',
    message: 'Shipment TRK-1003 is delayed due to traffic.',
    read: true,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
]

export function NotificationPage() {
  const [notifications, setNotifications] =
    useState<ShipmentNotification[]>(mockNotifications);

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  return (
    <div className="p-8 max-w-md mx-auto">
      <NotificationCenter
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />
    </div>
  )
}