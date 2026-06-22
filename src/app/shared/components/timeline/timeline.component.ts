import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShipmentTimelineEvent } from '../../../core/models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-shipment-timeline',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent],
  template: `
    <div class="timeline-container">
      <div class="timeline-item" *ngFor="let ev of events; let last = last">
        <!-- Connecting Line -->
        <div class="timeline-line" *ngIf="!last"></div>
        
        <!-- Timeline Dot Indicator -->
        <div class="timeline-dot-wrapper">
          <div class="timeline-dot">
            <span class="material-symbols-outlined dot-icon">adjust</span>
          </div>
        </div>

        <!-- Event Box Details -->
        <div class="timeline-content card">
          <div class="timeline-header">
            <app-status-badge [status]="ev.status"></app-status-badge>
            <span class="timeline-time">{{ ev.timestamp | date:'yyyy-MM-dd HH:mm' }}</span>
          </div>
          
          <p class="timeline-notes">{{ ev.notes }}</p>
          
          <div class="timeline-operator">
            <span class="operator-icon material-symbols-outlined">person</span>
            <span class="operator-info">بواسطة: <strong>{{ ev.user }}</strong> ({{ ev.role }})</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .timeline-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding: 10px 0;
      position: relative;
    }

    .timeline-item {
      display: flex;
      gap: 20px;
      position: relative;
    }

    .timeline-line {
      position: absolute;
      top: 36px;
      right: 17px;
      bottom: -24px;
      width: 2px;
      background-color: var(--border);
      z-index: 1;
    }

    .timeline-dot-wrapper {
      position: relative;
      z-index: 2;
    }

    .timeline-dot {
      width: 36px;
      height: 36px;
      background-color: var(--bg-card);
      border: 2px solid var(--brand);
      color: var(--brand);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: var(--shadow-sm);
      
      .dot-icon {
        font-size: 20px;
      }
    }

    .timeline-content {
      flex-grow: 1;
      padding: 16px !important;
      margin: 0;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .timeline-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 8px;
      border-bottom: 1px dashed var(--border);
      padding-bottom: 8px;
    }

    .timeline-time {
      font-size: 12px;
      color: var(--text-muted);
      font-weight: 600;
    }

    .timeline-notes {
      font-size: 13.5px;
      color: var(--text-body);
      margin-bottom: 10px;
      font-weight: 500;
    }

    .timeline-operator {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      color: var(--text-muted);
      background-color: var(--bg-main);
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      width: fit-content;
    }

    .operator-icon {
      font-size: 14px;
    }
  `]
})
export class ShipmentTimelineComponent {
  @Input() events: ShipmentTimelineEvent[] = [];
}
