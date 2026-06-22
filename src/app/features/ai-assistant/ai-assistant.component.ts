import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService, ChatMessage } from '../../core/services/ai.service';

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss']
})
export class AiAssistantComponent implements OnInit {
  messages: ChatMessage[] = [];
  queryText = '';
  loading = false;

  suggestedQuestions = [
    'كم عدد الشحنات اليوم؟',
    'ما هي الشحنات المؤجلة؟',
    'ما مديونيات المناديب؟',
    'ما إجمالي تحصيلات اليوم؟'
  ];

  constructor(private aiService: AiService) {}

  ngOnInit() {
    // Initial welcome message
    this.messages.push({
      sender: 'bot',
      text: 'مرحباً بك! أنا مساعد إكسبريس الذكي المدعوم بالذكاء الاصطناعي. كيف يمكنني مساعدتك اليوم في جرد المخزن أو معرفة تحصيلات المناديب؟',
      timestamp: new Date()
    });
  }

  sendQuery(question?: string) {
    const q = question ? question.trim() : this.queryText.trim();
    if (!q) return;

    if (!question) {
      this.queryText = '';
    }

    // Append user message
    this.messages.push({
      sender: 'user',
      text: q,
      timestamp: new Date()
    });

    this.loading = true;

    // Call service with simulated delay
    this.aiService.getAnswer(q).subscribe(reply => {
      this.loading = false;
      this.messages.push({
        sender: 'bot',
        text: reply,
        timestamp: new Date()
      });
      this.scrollToBottom();
    });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const container = document.querySelector('.chat-body');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 100);
  }
}
