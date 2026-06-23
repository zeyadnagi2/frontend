import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CourierStore } from '../courier.store';
import { CourierDashboardKPIs } from '../courier.models';
import { Shipment, ShipmentStatus } from '../../../core/models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-courier-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './courier-dashboard.page.html',
  styleUrl: './courier-dashboard.page.scss'
})
export class CourierDashboardPage implements OnInit {
  kpis: CourierDashboardKPIs | null = null;
  recentOrders: Shipment[] = [];
  statuses = ShipmentStatus;

  constructor(
    public store: CourierStore,
    private router: Router
  ) {}

  ngOnInit() {
    this.store.loadDashboard().subscribe();
    this.store.dashboardKPIs$.subscribe(data => this.kpis = data);

    // Fetch orders to display a few that need action
    this.store.loadAssignedOrders({ page: 1, pageSize: 4 }).subscribe(res => {
      this.recentOrders = res.data.filter(s => 
        s.status === ShipmentStatus.Distributed || 
        s.status === ShipmentStatus.OutForDelivery || 
        s.status === ShipmentStatus.Delayed
      ).slice(0, 3);
    });
  }

  getBadgeClass(status: ShipmentStatus): string {
    const map: Record<ShipmentStatus, string> = {
      [ShipmentStatus.Pending]: 'badge-wait',
      [ShipmentStatus.Accepted]: 'badge-accepted',
      [ShipmentStatus.Printed]: 'badge-printed',
      [ShipmentStatus.InWarehouse]: 'badge-warehouse',
      [ShipmentStatus.Distributed]: 'badge-distributed',
      [ShipmentStatus.OutForDelivery]: 'badge-delivery',
      [ShipmentStatus.Delivered]: 'badge-delivered',
      [ShipmentStatus.PartiallyDelivered]: 'badge-partial',
      [ShipmentStatus.Delayed]: 'badge-delayed',
      [ShipmentStatus.Returned]: 'badge-returned',
      [ShipmentStatus.ReturnedInWarehouse]: 'badge-returned',
      [ShipmentStatus.ReturnedToSender]: 'badge-returned',
      [ShipmentStatus.Cancelled]: 'badge-cancelled',
    };
    return map[status] || 'badge-wait';
  }

  navigateToOrdersWithStatus(status: ShipmentStatus) {
    this.router.navigate(['/courier/orders'], {
      queryParams: { status: status }
    });
  }
}
