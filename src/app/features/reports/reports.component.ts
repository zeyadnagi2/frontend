import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShipmentService } from '../../core/services/shipment.service';
import { ToastService } from '../../core/services/toast.service';
import { Shipment, ShipmentStatus } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {
  shipments: Shipment[] = [];
  filteredShipments: Shipment[] = [];
  
  // Filter variables
  startDate = '2026-06-01';
  endDate = '2026-06-30';
  selectedStatus = '';
  selectedCustomer = '';
  
  statuses = Object.values(ShipmentStatus);
  customers: string[] = [];

  constructor(
    private shipmentService: ShipmentService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.shipmentService.getShipments().subscribe(list => {
      this.shipments = list;
      this.customers = Array.from(new Set(list.map(s => s.customerName)));
      this.applyFilters();
    });
  }

  applyFilters() {
    let result = [...this.shipments];

    if (this.selectedStatus) {
      result = result.filter(s => s.status === this.selectedStatus);
    }

    if (this.selectedCustomer) {
      result = result.filter(s => s.customerName === this.selectedCustomer);
    }

    // Filter by date (mock check)
    if (this.startDate) {
      const start = new Date(this.startDate);
      result = result.filter(s => new Date(s.createdDate) >= start);
    }
    if (this.endDate) {
      const end = new Date(this.endDate);
      result = result.filter(s => new Date(s.createdDate) <= end);
    }

    this.filteredShipments = result;
  }

  simulateExport(type: 'excel' | 'pdf' | 'print') {
    let msg = '';
    let toastType: 'success' | 'info' = 'success';
    if (type === 'excel') {
      msg = 'جاري تحضير ملف Excel... تم تصدير التقرير وتحميله بصيغة (.xlsx)';
    } else if (type === 'pdf') {
      msg = 'جاري توليد ملف PDF للتقرير... تم تحميل الملف بنجاح.';
    } else {
      msg = 'جاري إعداد التقرير للطباعة... تم فتح نافذة الطباعة الخاصة بالمتصفح.';
      toastType = 'info';
    }
    
    this.toastService.show(msg, toastType);
  }

  calculateTotalCod(): number {
    return this.filteredShipments.reduce((sum, s) => sum + s.codAmount, 0);
  }

  calculateTotalShipping(): number {
    return this.filteredShipments.reduce((sum, s) => sum + s.shippingFee, 0);
  }
}
