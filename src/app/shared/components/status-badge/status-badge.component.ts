import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShipmentStatus } from '../../../core/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="getBadgeClass()">
      <span class="material-symbols-outlined badge-icon">{{ getBadgeIcon() }}</span>
      <span>{{ status }}</span>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      font-size: 12.5px;
      font-weight: 700;
      border-radius: var(--radius-full);
      white-space: nowrap;
    }
    .badge-icon {
      font-size: 16px;
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  getBadgeClass(): string {
    switch (this.status) {
      case ShipmentStatus.Pending: return 'badge-wait';
      case ShipmentStatus.Accepted: return 'badge-accepted';
      case ShipmentStatus.Printed: return 'badge-printed';
      case ShipmentStatus.InWarehouse: return 'badge-warehouse';
      case ShipmentStatus.Distributed: return 'badge-distributed';
      case ShipmentStatus.OutForDelivery: return 'badge-delivery';
      case ShipmentStatus.Delivered: return 'badge-delivered';
      case ShipmentStatus.PartiallyDelivered: return 'badge-partial';
      case ShipmentStatus.Delayed: return 'badge-delayed';
      case ShipmentStatus.Returned: return 'badge-returned';
      case ShipmentStatus.ReturnedInWarehouse: return 'badge-returned';
      case ShipmentStatus.ReturnedToSender: return 'badge-returned';
      case ShipmentStatus.Cancelled: return 'badge-cancelled';
      default: return 'badge-wait';
    }
  }

  getBadgeIcon(): string {
    switch (this.status) {
      case ShipmentStatus.Pending: return 'schedule';
      case ShipmentStatus.Accepted: return 'check_circle';
      case ShipmentStatus.Printed: return 'print';
      case ShipmentStatus.InWarehouse: return 'warehouse';
      case ShipmentStatus.Distributed: return 'inventory';
      case ShipmentStatus.OutForDelivery: return 'local_shipping';
      case ShipmentStatus.Delivered: return 'task_alt';
      case ShipmentStatus.PartiallyDelivered: return 'rule';
      case ShipmentStatus.Delayed: return 'pending_actions';
      case ShipmentStatus.Returned: return 'assignment_return';
      case ShipmentStatus.ReturnedInWarehouse: return 'keyboard_return';
      case ShipmentStatus.ReturnedToSender: return 'assignment_turned_in';
      case ShipmentStatus.Cancelled: return 'cancel';
      default: return 'help';
    }
  }
}
