// services/chat.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface Conversation {
  id: number;
  user1_id: number;
  user2_id: number;
  last_message_at: string;
  created_at: string;
  updated_at: string;
  user1: any;
  user2: any;
  messages: Message[];
  unread_count?: number;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  message_text: string;
  message_type: string;
  attachment_path: string | null;
  is_read: boolean;
  created_at: string;
  updated_at: string;
  sender?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'https://greenyellow-grouse-707123.hostingersite.com/public/api';
  
  // BehaviorSubjects for state management
  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  public conversations$ = this.conversationsSubject.asObservable();
  
  private currentConversationSubject = new BehaviorSubject<Conversation | null>(null);
  public currentConversation$ = this.currentConversationSubject.asObservable();
  
  private messagesSubject = new BehaviorSubject<Message[]>([]);
  public messages$ = this.messagesSubject.asObservable();
  
  private currentUserId: number | null = null;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initializeCurrentUser();
  }

  private initializeCurrentUser(): void {
    const currentUser = this.authService.getCurrentUser();
    this.currentUserId = currentUser?.id || null;
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Get all conversations and update BehaviorSubject
  getConversations(): Observable<Conversation[]> {
    const url = `${this.apiUrl}/matrimony/conversations`;
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      map(response => {
        if (response.success && response.data.conversations) {
          const conversations = response.data.conversations.map((conv: Conversation) => ({
            ...conv,
            unread_count: this.calculateUnreadCount(conv)
          }));
          
          // Sort by last message date (most recent first)
          conversations.sort((a: Conversation, b: Conversation) => 
            new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
          );
          
          this.conversationsSubject.next(conversations);
          return conversations;
        }
        return [];
      }),
      catchError(error => {
        console.error('Error fetching conversations:', error);
        return throwError(() => error);
      })
    );
  }

  // Refresh conversations (same as getConversations but for pull-to-refresh)
  refreshConversations(): Observable<Conversation[]> {
    return this.getConversations();
  }

  // Get messages for a specific conversation
  getMessages(conversationId: number): Observable<Message[]> {
    const url = `${this.apiUrl}/matrimony/messages/${conversationId}`;
    
    return this.http.get<any>(url, { headers: this.getHeaders() }).pipe(
      map(response => {
        if (response.success && response.data.messages) {
          const messages = response.data.messages.data || response.data.messages;
          
          // Sort messages by creation date (oldest first for chat display)
          const sortedMessages = messages.sort((a: Message, b: Message) => 
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
          
          this.messagesSubject.next(sortedMessages);
          return sortedMessages;
        }
        return [];
      }),
      catchError(error => {
        console.error('Error fetching messages:', error);
        return throwError(() => error);
      })
    );
  }

  // Send a message
  sendMessage(conversationId: number, messageText: string): Observable<any> {
    const url = `${this.apiUrl}/matrimony/send-message`;
    const payload = {
      conversation_id: conversationId.toString(),
      message_text: messageText,
      message_type: 'text'
    };

    return this.http.post<any>(url, payload, { headers: this.getHeaders() }).pipe(
      map(response => {
        if (response.success) {
          // Add the new message to current messages with optimistic update
          const currentMessages = this.messagesSubject.value;
          const newMessage = response.data.message;
          const updatedMessages = [...currentMessages, newMessage];
          this.messagesSubject.next(updatedMessages);
          
          // Update conversations list with new last message
          this.updateConversationWithNewMessage(conversationId, newMessage);
          
          return newMessage;
        }
        throw new Error('Failed to send message');
      }),
      catchError(error => {
        console.error('Error sending message:', error);
        return throwError(() => error);
      })
    );
  }

  // Update conversation with new message
  private updateConversationWithNewMessage(conversationId: number, newMessage: Message): void {
    const currentConversations = this.conversationsSubject.value;
    const updatedConversations = currentConversations.map(conversation => {
      if (conversation.id === conversationId) {
        return {
          ...conversation,
          last_message_at: newMessage.created_at,
          messages: conversation.messages ? 
            [...conversation.messages, newMessage] : 
            [newMessage],
          unread_count: this.isCurrentUserMessage(newMessage) ? 
            0 : (conversation.unread_count || 0) + 1
        };
      }
      return conversation;
    });

    // Sort conversations by last_message_at (most recent first)
    updatedConversations.sort((a, b) => 
      new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
    );

    this.conversationsSubject.next(updatedConversations);
  }

  // Calculate unread messages count
  private calculateUnreadCount(conversation: Conversation): number {
    if (!this.currentUserId || !conversation?.messages) return 0;

    return conversation.messages.filter((msg: Message) => 
      msg.sender_id !== this.currentUserId && !msg.is_read
    ).length;
  }

  // Get other user in conversation
  getOtherUser(conversation: Conversation): any {
    if (!this.currentUserId || !conversation) {
      return null;
    }

    return conversation.user1_id === this.currentUserId ? conversation.user2 : conversation.user1;
  }

  // Check if message is from current user
  isCurrentUserMessage(message: Message): boolean {
    if (!this.currentUserId) {
      this.initializeCurrentUser();
    }
    
    return message.sender_id === this.currentUserId;
  }

  // Set current conversation
  setCurrentConversation(conversation: Conversation) {
    this.currentConversationSubject.next(conversation);
  }

  // Get current conversation
  getCurrentConversation(): Observable<Conversation | null> {
    return this.currentConversation$;
  }

  // Get messages observable
  getMessagesObservable(): Observable<Message[]> {
    return this.messages$;
  }
}