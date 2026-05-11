import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';

interface User {
  id: number;
  username: string;
}

interface Message {
  id: number;
  sender: number;
  sender_username: string;
  recipient: number;
  recipient_username: string;
  content: string;
  timestamp: string;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements OnInit, OnDestroy {
  users: User[] = [];
  selectedUser: User | null = null;
  messages: Message[] = [];
  newMessage = '';
  websocket: WebSocket | null = null;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.connectWebSocket();
  }

  ngOnDestroy() {
    if (this.websocket) {
      this.websocket.close();
    }
  }

  loadUsers() {
    this.http.get<User[]>('http://localhost:8000/api/users/').subscribe({
      next: (users) => this.users = users.filter(u => u.id !== (this.authService.getCurrentUser() as any)?.id),
      error: () => alert('Ошибка загрузки пользователей')
    });
  }

  selectUser(user: User) {
    this.selectedUser = user;
    this.loadMessages();
  }

  loadMessages() {
    if (this.selectedUser) {
      this.http.get<Message[]>(`http://localhost:8000/api/chat/messages/with/${this.selectedUser.id}/`).subscribe({
        next: (messages) => this.messages = messages,
        error: () => alert('Ошибка загрузки сообщений')
      });
    }
  }

  sendMessage() {
    if (this.newMessage.trim() && this.selectedUser && this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify({
        type: 'send_message',
        recipient_id: this.selectedUser.id,
        content: this.newMessage.trim()
      }));
      this.newMessage = '';
    } else {
      // Fallback to HTTP
      this.http.post('http://localhost:8000/api/chat/messages/', {
        recipient: this.selectedUser!.id,
        content: this.newMessage.trim()
      }).subscribe({
        next: () => {
          this.newMessage = '';
          this.loadMessages();
        },
        error: () => alert('Ошибка отправки')
      });
    }
  }

  connectWebSocket() {
    const token = this.authService.getToken();
    if (token) {
      this.websocket = new WebSocket(`ws://localhost:8000/ws/chat/?token=${token}`);

      this.websocket.onopen = () => {
        console.log('WebSocket connected');
      };

      this.websocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'new_message') {
          this.messages.push(data.message);
        }
      };

      this.websocket.onclose = () => {
        console.log('WebSocket closed');
      };

      this.websocket.onerror = (error) => {
        console.error('WebSocket error', error);
      };
    }
  }
}