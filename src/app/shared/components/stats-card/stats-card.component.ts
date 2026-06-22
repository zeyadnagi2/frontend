import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stats-card">
      <div class="card-inner">
        <div class="card-info">
          <span class="card-title">{{ title }}</span>
          <span class="card-value">{{ value }}</span>
          
          <div class="card-trend" *ngIf="trend">
            <span class="trend-indicator" [ngClass]="trendType">
              <span class="material-symbols-outlined trend-icon">
                {{ trendType === 'up' ? 'arrow_upward' : trendType === 'down' ? 'arrow_downward' : 'trending_flat' }}
              </span>
              <span>{{ trend }}</span>
            </span>
            <span class="trend-text">مقارنة بالشهر الماضي</span>
          </div>
        </div>

        <div class="card-icon-container" [style.background-color]="iconBgColor" [style.color]="iconColor">
          <span class="material-symbols-outlined card-icon">{{ icon }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 20px;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
      cursor: pointer;
      position: relative;
      overflow: hidden;

      &:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-md), var(--shadow-glow);
        border-color: rgba(37, 99, 235, 0.2);
        
        .card-icon-container {
          transform: scale(1.1) rotate(-5deg);
        }
      }
    }

    .card-inner {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }

    .card-info {
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }

    .card-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .card-value {
      font-size: 24px;
      font-weight: 800;
      color: var(--text-title);
      line-height: 1.2;
    }

    .card-trend {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 12px;
      font-size: 11.5px;
    }

    .trend-indicator {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: var(--radius-sm);
      
      &.up {
        background-color: #d1fae5;
        color: #065f46;
      }
      
      &.down {
        background-color: #fee2e2;
        color: #991b1b;
      }

      &.neutral {
        background-color: #f1f5f9;
        color: #475569;
      }
    }

    .trend-icon {
      font-size: 14px;
    }

    .trend-text {
      color: var(--text-muted);
    }

    .card-icon-container {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      flex-shrink: 0;
    }

    .card-icon {
      font-size: 26px;
    }
  `]
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: string = '';
  @Input() icon: string = '';
  @Input() trend?: string;
  @Input() trendType: 'up' | 'down' | 'neutral' = 'neutral';
  
  @Input() iconColor: string = 'var(--brand)';
  @Input() iconBgColor: string = 'var(--brand-light)';
}
