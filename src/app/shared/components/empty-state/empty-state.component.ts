import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="empty-state">
      <div class="icon-circle">
        <span class="material-symbols-outlined empty-icon">{{ icon }}</span>
      </div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
      background: var(--bg-card);
      border-radius: var(--radius-md);
      border: 1px dashed var(--border);
      margin: 20px 0;
    }

    .icon-circle {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background-color: var(--bg-main);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      margin-bottom: 16px;
    }

    .empty-icon {
      font-size: 32px;
    }

    h3 {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-title);
      margin-bottom: 6px;
    }

    p {
      font-size: 13.5px;
      color: var(--text-muted);
      max-width: 320px;
    }
  `]
})
export class EmptyStateComponent {
  @Input() title: string = 'لا توجد بيانات متاحة';
  @Input() description: string = 'لم نجد أي سجلات لعرضها حالياً.';
  @Input() icon: string = 'inbox';
}
