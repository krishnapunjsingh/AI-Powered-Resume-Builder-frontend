import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NotificationResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private readonly http: HttpClient) {}

  sendNotification(payload: {
    recipientId: number;
    type: string;
    title: string;
    message: string;
    channel: string;
    relatedId: number;
    relatedType: string;
  }) {
    return this.http.post<NotificationResponse>(`${API_BASE_URL}/notifications/send`, payload);
  }

  getNotifications(recipientId: number) {
    return this.http.get<NotificationResponse>(`${API_BASE_URL}/notifications/recipient/${recipientId}`);
  }

  getUnreadNotifications(recipientId: number) {
    return this.http.get<NotificationResponse>(`${API_BASE_URL}/notifications/recipient/${recipientId}/unread-count`);
  }

  markNotificationRead(notificationId: number) {
    return this.http.put<NotificationResponse>(`${API_BASE_URL}/notifications/${notificationId}/mark-read`, {});
  }

  markAllNotificationsRead(recipientId: number) {
    return this.http.put<NotificationResponse>(`${API_BASE_URL}/notifications/recipient/${recipientId}/mark-all-read`, {});
  }
}
