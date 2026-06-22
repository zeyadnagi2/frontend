import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { ShipmentService } from '../../core/services/shipment.service';
import { ToastService } from '../../core/services/toast.service';
import { Shipment } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ShipmentTimelineComponent } from '../../shared/components/timeline/timeline.component';

@Component({
  selector: 'app-shipment-details',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent, ShipmentTimelineComponent],
  templateUrl: './shipment-details.component.html',
  styleUrls: ['./shipment-details.component.scss']
})
export class ShipmentDetailsComponent implements OnInit {
  shipmentId: string | null = null;
  shipment: Shipment | undefined;

  constructor(
    private shipmentService: ShipmentService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.shipmentId = params.get('id');
      if (this.shipmentId) {
        this.loadDetails(this.shipmentId);
      }
    });
  }

  loadDetails(id: string) {
    this.shipment = this.shipmentService.getShipmentById(id);
    if (!this.shipment) {
      this.router.navigate(['/shipments']);
    }
  }

  simulatePrint() {
    if (this.shipment) {
      this.toastService.show(`جاري تحضير وطباعة البوليصة للشحنة ${this.shipment.id} بنجاح!`, 'info');
    }
  }
}
