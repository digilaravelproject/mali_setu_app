import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, 
  IonBackButton, IonSegment, IonSegmentButton, IonList, 
  IonItem, IonAvatar, IonLabel, IonButton, IonIcon, 
  IonSpinner, IonText, IonBadge, IonNote, IonChip,
  IonRefresher, IonRefresherContent
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, 
  businessOutline, 
  locationOutline, 
  timeOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  checkmarkDoneOutline,
  closeOutline,
  chatbubbleOutline,
  callOutline,
  chevronBackOutline,
  refreshOutline
} from 'ionicons/icons';
import { ConnectionRequestsService, ConnectionRequest } from '../../services/connection-requests.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-connection-requests',
  templateUrl: './connection-requests.page.html',
  styleUrls: ['./connection-requests.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, 
    IonBackButton, IonSegment, IonSegmentButton, IonList, 
    IonItem, IonAvatar, IonLabel, IonButton, IonIcon, 
    IonSpinner, IonText, IonBadge, IonNote, IonChip,
    IonRefresher, IonRefresherContent,
    CommonModule, FormsModule, RouterModule
  ]
})
export class ConnectionRequestsPage implements OnInit {
  activeTab: 'sent' | 'received' = 'sent';
  sentRequests: ConnectionRequest[] = [];
  receivedRequests: ConnectionRequest[] = [];
  isLoading = true;
  isUpdating = false;

  constructor(
    private connectionRequestsService: ConnectionRequestsService
  ) {
    addIcons({
      chevronBackOutline, personCircleOutline, businessOutline, locationOutline, 
      timeOutline, checkmarkDoneOutline, closeOutline, chatbubbleOutline, 
      callOutline, refreshOutline, checkmarkCircleOutline, closeCircleOutline
    });
  }

  ngOnInit() {
    this.loadConnectionRequests();
  }

  // ✅ FIXED: Load connection requests with better error handling
  loadConnectionRequests() {
    this.isLoading = true;
    console.log('🔄 Loading connection requests...');
    
    this.connectionRequestsService.getConnectionRequests().subscribe({
      next: (response) => {
        console.log('✅ Connection requests loaded:', response);
        
        if (response.success) {
          this.sentRequests = response.data.sent_requests || [];
          this.receivedRequests = response.data.received_requests || [];
          
          console.log(`📊 Loaded: ${this.sentRequests.length} sent, ${this.receivedRequests.length} received`);
          
          // Debug: Log first few requests to verify data
          if (this.sentRequests.length > 0) {
            console.log('📋 Sample sent request:', this.sentRequests[0]);
          }
          if (this.receivedRequests.length > 0) {
            console.log('📋 Sample received request:', this.receivedRequests[0]);
          }
        } else {
          console.warn('⚠️ API returned success: false');
          this.sentRequests = [];
          this.receivedRequests = [];
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading connection requests:', error);
        this.sentRequests = [];
        this.receivedRequests = [];
        this.isLoading = false;
      }
    });
  }

  // ✅ NEW: Manual refresh function
  refreshData() {
    console.log('🔄 Manual refresh triggered');
    this.loadConnectionRequests();
  }

  // ✅ NEW: Pull-to-refresh handler
  handleRefresh(event: any) {
    console.log('🔄 Pull-to-refresh triggered');
    this.connectionRequestsService.getConnectionRequests().subscribe({
      next: (response) => {
        if (response.success) {
          this.sentRequests = response.data.sent_requests || [];
          this.receivedRequests = response.data.received_requests || [];
          console.log(`🔄 Refreshed: ${this.sentRequests.length} sent, ${this.receivedRequests.length} received`);
        }
        event.target.complete();
      },
      error: (error) => {
        console.error('❌ Refresh failed:', error);
        event.target.complete();
      }
    });
  }

  // ✅ NEW: Auto-refresh when tab changes
  onTabChange(event: any) {
    console.log('🔄 Tab changed to:', this.activeTab);
    // Optional: You can add auto-refresh when switching tabs
    // this.loadConnectionRequests();
  }

  acceptRequest(request: ConnectionRequest) {
    this.updateRequestStatus(request, 'accepted');
  }

  rejectRequest(request: ConnectionRequest) {
    this.updateRequestStatus(request, 'rejected');
  }

  private updateRequestStatus(request: ConnectionRequest, status: 'accepted' | 'rejected') {
    this.isUpdating = true;
    
    console.log(`🔄 Updating request ${request.id} to ${status}`);
    
    this.connectionRequestsService.updateRequestStatus(request.id, status).subscribe({
      next: (response) => {
        console.log('✅ Request updated successfully:', response);
        
        // Remove the request from received requests after action
        this.receivedRequests = this.receivedRequests.filter(req => req.id !== request.id);
        this.isUpdating = false;
        
        // Show success message
        const action = status === 'accepted' ? 'accepted' : 'rejected';
        alert(`Request ${action} successfully!`);
        
        // Optional: Refresh data to get latest state
        setTimeout(() => {
          this.loadConnectionRequests();
        }, 1000);
      },
      error: (error) => {
        console.error('❌ Error updating request:', error);
        this.isUpdating = false;
        
        if (error.status === 405) {
          alert('Server rejected the request method. Please contact support.');
        } else if (error.status === 422) {
          alert('Invalid request data. Please try again.');
        } else if (error.status === 401) {
          alert('Authentication failed. Please login again.');
        } else {
          alert(`Failed to ${status} request. Please try again.`);
        }
      }
    });
  }

  // Rest of your existing methods remain exactly the same...
  getStatusColor(status: string): string {
    switch (status) {
      case 'accepted': return 'success';
      case 'rejected': return 'danger';
      case 'pending': return 'warning';
      default: return 'medium';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'accepted': return 'checkmark-circle-outline';
      case 'rejected': return 'close-circle-outline';
      case 'pending': return 'time-outline';
      default: return 'time-outline';
    }
  }

  getUserAvatar(user: any): string {
    const userName = user?.name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=C62D86&color=fff&rounded=true&size=128`;
  }

  getOtherUser(request: ConnectionRequest): any {
    return this.activeTab === 'sent' ? request.receiver : request.sender;
  }

  getDisplayText(request: ConnectionRequest): string {
    const user = this.getOtherUser(request);
    return user?.name || 'Unknown User';
  }

  getOccupation(request: ConnectionRequest): string {
    const user = this.getOtherUser(request);
    return user?.occupation || 'Not specified';
  }

  getLocation(request: ConnectionRequest): string {
    const user = this.getOtherUser(request);
    if (user?.city && user?.state) {
      return `${user.city}, ${user.state}`;
    }
    return user?.city || user?.state || 'Location not specified';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}