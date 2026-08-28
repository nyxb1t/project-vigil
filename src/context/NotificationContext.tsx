'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { OfficerAlertResponse } from '@/types/vigil';

export interface ToastNotification {
  id: string;
  type: 'ALERT_DISPATCHED' | 'SMS_SENT' | 'INFO' | 'ERROR' | 'success' | 'warning';
  title: string;
  description?: string;
  message?: string;
  caseId?: string;
  riskTier?: 'HIGH' | 'MEDIUM' | 'LOW';
  channel?: string;
  timestamp: string;
  duration?: number;
}

interface NotificationContextType {
  toasts: ToastNotification[];
  showToast: (toast: Omit<ToastNotification, 'id' | 'timestamp'>) => void;
  addToast: (toast: { title: string; message?: string; description?: string; type?: any }) => void;
  showOfficerAlert: (response: OfficerAlertResponse, riskTier: 'HIGH' | 'MEDIUM' | 'LOW') => void;
  removeToast: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastNotification, 'id' | 'timestamp'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newToast: ToastNotification = {
        ...toast,
        id,
        description: toast.description || toast.message || '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        duration: toast.duration || 6500,
      };

      setToasts((prev) => [newToast, ...prev]);

      if (newToast.duration) {
        setTimeout(() => {
          removeToast(id);
        }, newToast.duration);
      }
    },
    [removeToast]
  );

  const addToast = useCallback(
    (toast: { title: string; message?: string; description?: string; type?: any }) => {
      showToast({
        title: toast.title,
        description: toast.description || toast.message || '',
        type: toast.type || 'INFO',
      });
    },
    [showToast]
  );

  const showOfficerAlert = useCallback(
    (response: OfficerAlertResponse, riskTier: 'HIGH' | 'MEDIUM' | 'LOW') => {
      showToast({
        type: 'ALERT_DISPATCHED',
        title: 'Alert Dispatched',
        description: 'Officer notification sent successfully to command terminal.',
        caseId: response.case_id,
        riskTier: riskTier,
        channel: response.channel,
        duration: 7500,
      });
    },
    [showToast]
  );

  return (
    <NotificationContext.Provider value={{ toasts, showToast, addToast, showOfficerAlert, removeToast }}>
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
