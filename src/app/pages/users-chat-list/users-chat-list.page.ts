// users-chat-list.page.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, 
  IonButton, IonIcon, IonList, IonItem, IonAvatar, IonLabel, 
  IonBadge 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  chevronBackOutline, searchOutline, 
  chatbubblesOutline, checkmarkDoneOutline, addOutline
} from 'ionicons/icons';
import { Router } from '@angular/router';
import { ChatService, Conversation } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-users-chat-list',
  templateUrl: './users-chat-list.page.html',
  styleUrls: ['./users-chat-list.page.scss'],
  standalone: true,
  imports: [
    IonBadge, IonLabel, IonAvatar, IonItem, IonList, 
    IonIcon, IonButton, IonButtons, IonContent, 
    IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class UsersChatListPage implements OnInit, OnDestroy {

  conversations: Conversation[] = [];
  isLoading = true;
  private conversationsSubscription!: Subscription;

  constructor(
    private chatService: ChatService,
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      chevronBackOutline, searchOutline, checkmarkDoneOutline, 
      chatbubblesOutline, addOutline
    });
  }

  ngOnInit() {
    this.loadConversations();
    
    // Subscribe to conversations updates
    this.conversationsSubscription = this.chatService.conversations$.subscribe(
      (conversations: Conversation[]) => {
        this.conversations = conversations;
        this.isLoading = false;
      }
    );
  }

  ngOnDestroy() {
    if (this.conversationsSubscription) {
      this.conversationsSubscription.unsubscribe();
    }
  }

  loadConversations() {
    this.isLoading = true;
    this.chatService.refreshConversations().subscribe({
      error: (error: any) => {
        console.error('Error loading conversations:', error);
        this.isLoading = false;
      }
    });
  }

  getOtherUser(conversation: Conversation): any {
    return this.chatService.getOtherUser(conversation);
  }

  getUserAvatar(conversation: Conversation): string {
    const user = this.getOtherUser(conversation);
    const userName = user?.name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=C62D86&color=fff&bold=true&rounded=true&size=128`;
  }

  getLastMessage(conversation: Conversation): string {
    if (conversation.messages && conversation.messages.length > 0) {
      const lastMessage = conversation.messages[conversation.messages.length - 1];
      return lastMessage.message_text || '📎 Attachment';
    }
    return 'Start a conversation...';
  }

  getMessageTime(conversation: Conversation): string {
    if (conversation.last_message_at) {
      return this.formatTime(conversation.last_message_at);
    }
    return '';
  }

  formatTime(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      if (days === 0) {
        // Today - show time
        return date.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit', 
          hour12: false 
        });
      } else if (days === 1) {
        return 'Yesterday';
      } else if (days < 7) {
        // Within a week - show day name
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      } else {
        // More than a week - show date
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      }
    } catch (error) {
      return '';
    }
  }

  isUserOnline(conversation: Conversation): boolean {
    const user = this.getOtherUser(conversation);
    return user?.is_online || false;
  }

  isMessageSent(conversation: Conversation): boolean {
    if (conversation.messages && conversation.messages.length > 0) {
      const lastMessage = conversation.messages[conversation.messages.length - 1];
      return this.chatService.isCurrentUserMessage(lastMessage);
    }
    return false;
  }

  openChat(conversation: Conversation) {
    this.chatService.setCurrentConversation(conversation);
    this.router.navigate(['/chat', conversation.id]);
  }

  goBack() {
    this.router.navigate(['/tabs/matrimony']);
  }

  doRefresh(event: any) {
    this.chatService.refreshConversations().subscribe({
      next: () => {
        event.target.complete();
      },
      error: (error: any) => {
        console.error('Error refreshing:', error);
        event.target.complete();
      }
    });
  }

  startNewChat() {
    // Implement new chat logic here
    console.log('Start new chat');
  }
}