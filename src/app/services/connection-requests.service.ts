// services/connection-requests.service.ts - FIXED VERSION
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface ConnectionRequest {
  id: number;
  sender_id: number;
  receiver_id: number;
  status: 'pending' | 'accepted' | 'rejected';
  message: string | null;
  response_message: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
  receiver?: any;
  sender?: any;
}

export interface ConnectionRequestsResponse {
  success: boolean;
  data: {
    sent_requests: ConnectionRequest[];
    received_requests: ConnectionRequest[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class ConnectionRequestsService {
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // ✅ FIXED: Get all connection requests with proper data extraction
  getConnectionRequests(): Observable<ConnectionRequestsResponse> {
    const url = `${this.apiUrl}/matrimony/connection-requests`;
    
    console.log('📥 Fetching connection requests from:', url);
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      map(response => {
        console.log('🔍 Raw API response:', response);
        
        // Extract data from the response structure
        let sentRequests: ConnectionRequest[] = [];
        let receivedRequests: ConnectionRequest[] = [];

        if (response && response.success) {
          // Handle different response structures
          if (response.data && response.data.sent_requests) {
            sentRequests = Array.isArray(response.data.sent_requests) ? response.data.sent_requests : [];
          }
          if (response.data && response.data.received_requests) {
            receivedRequests = Array.isArray(response.data.received_requests) ? response.data.received_requests : [];
          }
          
          // Alternative: if data is directly an array
          if (Array.isArray(response.data) && !response.data.sent_requests && !response.data.received_requests) {
            // You might need to filter based on sender_id/receiver_id logic here
            console.log('📊 Data is direct array, needs filtering');
          }
        }

        console.log(`✅ Extracted: ${sentRequests.length} sent, ${receivedRequests.length} received requests`);
        
        return {
          success: true,
          data: {
            sent_requests: sentRequests,
            received_requests: receivedRequests
          }
        };
      }),
      catchError(error => {
        console.error('❌ Error fetching connection requests:', error);
        return throwError(() => error);
      })
    );
  }

  // Update connection request status
  updateRequestStatus(requestId: number, status: 'accepted' | 'rejected'): Observable<any> {
    const url = `${this.apiUrl}/matrimony/connection-request/${requestId}`;
    
    const payload = {
      status: status,
      response_message: 'NA'
    };

    console.log('🔄 Updating request status:', { url, payload });

    return this.http.put(url, payload, { headers: this.getHeaders() }).pipe(
      map(response => {
        console.log('✅ Update successful:', response);
        return response;
      }),
      catchError(error => {
        console.error('❌ Error updating request:', error);
        return throwError(() => error);
      })
    );
  }
}