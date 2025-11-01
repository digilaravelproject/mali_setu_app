// services/notification.service.ts - FIXED FOR YOUR API STRUCTURE
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Notification {
  id: number;
  title?: string;
  message: string;
  type?: string;
  is_read: boolean;
  created_at: string;
  data?: any;
  action_url?: string;
  channel?: string;
  email_sent?: boolean;
  email_sent_at?: string;
}

export interface NotificationCount {
  unread_count: number;
  total_count: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  testAllEndpoints() {
    throw new Error('Method not implemented.');
  }
  private apiUrl = environment.apiUrl;
  
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  
  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken');
    if (!token) {
      console.warn('🚨 No auth token found');
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
  }

  // 1. Get all notifications - FIXED FOR YOUR API STRUCTURE
  getNotifications(): Observable<Notification[]> {
    const url = `${this.apiUrl}/api/notifications`;
    console.log('🔔 Fetching notifications from:', url);
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      map(response => {
        console.log('📦 Raw API response structure:', response);
        
        // Handle your specific API response structure: { data: { notifications: [] } }
        if (response && response.data && Array.isArray(response.data.notifications)) {
          console.log('✅ Found notifications in response.data.notifications');
          return response.data.notifications;
        } 
        // Handle other possible structures
        else if (Array.isArray(response)) {
          console.log('✅ Found notifications as direct array');
          return response;
        } else if (response && Array.isArray(response.data)) {
          console.log('✅ Found notifications in response.data');
          return response.data;
        } else if (response && response.notifications) {
          console.log('✅ Found notifications in response.notifications');
          return response.notifications;
        } else {
          console.warn('⚠️ Unexpected notifications response structure:', response);
          return [];
        }
      }),
      tap(notifications => {
        console.log('✅ Notifications loaded:', notifications.length, 'items');
        if (notifications.length > 0) {
          console.log('📝 First notification:', notifications[0]);
        }
        this.notificationsSubject.next(notifications);
        
        // Update unread count based on loaded notifications
        const unreadCount = notifications.filter((n: Notification) => !n.is_read).length;
        console.log('🔴 Unread count from data:', unreadCount);
        this.unreadCountSubject.next(unreadCount);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Error fetching notifications:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        return of([]);
      })
    );
  }

  // 2. Get unread count - FIXED FOR YOUR API STRUCTURE
  getUnreadCount(): Observable<NotificationCount> {
    const url = `${this.apiUrl}/api/notifications/unread-count`;
    console.log('🔔 Fetching unread count from:', url);
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      map(response => {
        console.log('📦 Raw unread count response:', response);
        
        // Handle your specific API response structure
        if (response && response.data && typeof response.data.unread_count === 'number') {
          return response.data;
        } else if (response && typeof response.unread_count === 'number') {
          return response;
        } else if (response && response.data) {
          return response.data;
        } else if (response && typeof response === 'number') {
          return { unread_count: response, total_count: 0 };
        } else {
          console.warn('⚠️ Unexpected unread count response structure:', response);
          return { unread_count: 0, total_count: 0 };
        }
      }),
      tap(count => {
        console.log('✅ Unread count from API:', count.unread_count);
        this.unreadCountSubject.next(count.unread_count);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Error fetching unread count:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        return of({ unread_count: 0, total_count: 0 });
      })
    );
  }

  // Mark notification as read
  markAsRead(notificationId: number): Observable<any> {
    const url = `${this.apiUrl}/api/notifications/${notificationId}/read`;
    console.log('🔔 Marking notification as read:', notificationId, 'URL:', url);
    
    return this.http.post(url, {}, { headers: this.getHeaders() }).pipe(
      tap((response) => {
        console.log('✅ Mark as read successful:', response);
        
        // Update local state
        const notifications = this.notificationsSubject.value.map(notification => 
          notification.id === notificationId 
            ? { ...notification, is_read: true }
            : notification
        );
        this.notificationsSubject.next(notifications);
        
        // Update unread count
        const currentCount = this.unreadCountSubject.value;
        this.unreadCountSubject.next(Math.max(0, currentCount - 1));
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Error marking notification as read:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        throw error;
      })
    );
  }

  // 3. Delete single notification
  deleteNotification(notificationId: number): Observable<any> {
    const url = `${this.apiUrl}/api/notifications/${notificationId}`;
    console.log('🔔 Deleting notification:', notificationId, 'URL:', url);
    
    return this.http.delete(url, { headers: this.getHeaders() }).pipe(
      tap((response) => {
        console.log('✅ Delete notification successful:', response);
        
        // Update local state
        const notifications = this.notificationsSubject.value.filter(
          notification => notification.id !== notificationId
        );
        this.notificationsSubject.next(notifications);
        
        // Update unread count if needed
        const deletedNotification = this.notificationsSubject.value.find(
          n => n.id === notificationId
        );
        if (deletedNotification && !deletedNotification.is_read) {
          const currentCount = this.unreadCountSubject.value;
          this.unreadCountSubject.next(Math.max(0, currentCount - 1));
        }
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Error deleting notification:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        throw error;
      })
    );
  }

  // 4. Delete all notifications
  deleteAllNotifications(): Observable<any> {
    const url = `${this.apiUrl}/api/notifications`;
    console.log('🔔 Deleting all notifications. URL:', url);
    
    return this.http.delete(url, { headers: this.getHeaders() }).pipe(
      tap((response) => {
        console.log('✅ Delete all notifications successful:', response);
        this.notificationsSubject.next([]);
        this.unreadCountSubject.next(0);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Error deleting all notifications:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        throw error;
      })
    );
  }

  // Refresh both notifications and count
  refreshNotifications(): void {
    console.log('🔄 Refreshing notifications...');
    this.getNotifications().subscribe();
    this.getUnreadCount().subscribe();
  }

  // Get current notifications (synchronous)
  getCurrentNotifications(): Notification[] {
    return this.notificationsSubject.value;
  }

  // Get current unread count (synchronous)
  getCurrentUnreadCount(): number {
    return this.unreadCountSubject.value;
  }
}