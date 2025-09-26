import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private notificationId = 0;

  constructor() {}

  // Show success notification
  success(title: string, message: string, duration: number = 3000): void {
    this.show({
      id: this.generateId(),
      type: 'success',
      title,
      message,
      duration,
      timestamp: new Date()
    });
  }

  // Show error notification
  error(title: string, message: string, duration: number = 5000): void {
    this.show({
      id: this.generateId(),
      type: 'error',
      title,
      message,
      duration,
      timestamp: new Date()
    });
  }

  // Show warning notification
  warning(title: string, message: string, duration: number = 4000): void {
    this.show({
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      duration,
      timestamp: new Date()
    });
  }

  // Show info notification
  info(title: string, message: string, duration: number = 3000): void {
    this.show({
      id: this.generateId(),
      type: 'info',
      title,
      message,
      duration,
      timestamp: new Date()
    });
  }

  private show(notification: Notification): void {
    this.notificationsSubject.next([...this.notificationsSubject.getValue(), notification]);
    if (notification.duration) {
      setTimeout(() => this.remove(notification.id), notification.duration);
    }
  }

  remove(id: string): void {
    this.notificationsSubject.next(this.notificationsSubject.getValue().filter((n: any) => n.id !== id));
  }

  clear(): void {
    this.notificationsSubject.next([]);
  }

  private generateId(): string {
    return `notification-${this.notificationId++}`;
  }
}