// chat.page.ts
import { Component, OnInit, ViewChild, AfterViewChecked, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, 
  IonButton, IonAvatar, IonIcon, IonSpinner, 
  IonFooter, IonInput 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  chevronBack, callOutline, videocamOutline, 
  ellipsisVertical, addOutline, send, 
  checkmark, checkmarkDone, chatbubblesOutline 
} from 'ionicons/icons';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatService, Message, Conversation } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: true,
  imports: [
    IonFooter, IonSpinner, IonIcon, IonButton, 
    IonAvatar, IonButtons, IonContent, IonHeader, IonTitle, 
    IonToolbar, IonInput, CommonModule, FormsModule
  ]
})
export class ChatPage implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild(IonContent) content!: IonContent;
  
  conversationId!: number;
  messages: Message[] = [];
  newMessage = '';
  isLoading = false;
  otherUser: any = null;
  isOnline = true;
  lastSeen = 'recently';
  
  private shouldScrollToBottom = true;
  private messagesSubscription!: Subscription;
  private conversationSubscription!: Subscription;
  private conversationsSubscription!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chatService: ChatService,
    private authService: AuthService
  ) {
    addIcons({
      chevronBack,
      callOutline,
      videocamOutline,
      ellipsisVertical,
      addOutline,
      send,
      checkmark,
      checkmarkDone,
      chatbubblesOutline
    });
  }

  ngOnInit() {
    this.conversationId = +this.route.snapshot.paramMap.get('id')!;
    
    this.loadConversationData();
    this.loadMessages();
    
    // Subscribe to messages updates
    this.messagesSubscription = this.chatService.messages$.subscribe((messages: Message[]) => {
      this.messages = messages;
      this.shouldScrollToBottom = true;
    });

    // Subscribe to conversations updates to get real-time updates
    this.conversationsSubscription = this.chatService.conversations$.subscribe((conversations: Conversation[]) => {
      const currentConversation = conversations.find(conv => conv.id === this.conversationId);
      if (currentConversation) {
        this.otherUser = this.chatService.getOtherUser(currentConversation);
      }
    });
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy() {
    if (this.messagesSubscription) {
      this.messagesSubscription.unsubscribe();
    }
    if (this.conversationSubscription) {
      this.conversationSubscription.unsubscribe();
    }
    if (this.conversationsSubscription) {
      this.conversationsSubscription.unsubscribe();
    }
  }

  goBack() {
    this.router.navigate(['/users-chat-list']);
  }

  loadConversationData() {
    this.conversationSubscription = this.chatService.getCurrentConversation().subscribe((conversation: Conversation | null) => {
      if (conversation) {
        this.otherUser = this.chatService.getOtherUser(conversation);
      } else {
        this.loadConversationFromApi();
      }
    });
  }

  loadConversationFromApi() {
    this.chatService.refreshConversations().subscribe({
      next: (conversations: Conversation[]) => {
        const currentConversation = conversations.find(conv => conv.id === this.conversationId);
        if (currentConversation) {
          this.chatService.setCurrentConversation(currentConversation);
          this.otherUser = this.chatService.getOtherUser(currentConversation);
        }
      },
      error: (error: any) => {
        console.error('Error loading conversation:', error);
      }
    });
  }

  loadMessages() {
    this.isLoading = true;
    this.chatService.getMessages(this.conversationId).subscribe({
      next: () => {
        this.isLoading = false;
        this.shouldScrollToBottom = true;
      },
      error: (error: any) => {
        console.error('Error loading messages:', error);
        this.isLoading = false;
      }
    });
  }

  sendMessage() {
    if (!this.newMessage.trim()) return;

    const messageText = this.newMessage.trim();
    this.newMessage = '';

    this.chatService.sendMessage(this.conversationId, messageText).subscribe({
      next: () => {
        this.shouldScrollToBottom = true;
      },
      error: (error: any) => {
        console.error('Error sending message:', error);
        // Restore message if failed
        this.newMessage = messageText;
      }
    });
  }

  onInputKeypress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  isOwnMessage(message: Message): boolean {
    return this.chatService.isCurrentUserMessage(message);
  }

  formatMessageTime(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } catch (error) {
      return 'Now';
    }
  }

  trackByMessageId(index: number, message: Message): number {
    return message.id;
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.content) {
        this.content.scrollToBottom(300);
      }
    }, 100);
  }

  onScroll(event: any) {
    // Implement infinite scroll here if needed
  }

  get otherUserAvatar(): string {
    const userName = this.otherUser?.name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=C62D86&color=fff&rounded=true&size=128`;
  }

  get currentUserId(): number | null {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.id || null;
  }
}