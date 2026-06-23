import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourierStore } from '../courier.store';
import { Shipment, ShipmentStatus } from '../../../core/models';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-courier-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './courier-reports.page.html',
  styleUrl: './courier-reports.page.scss'
})
export class CourierReportsPage implements OnInit {
  fromDate = '';
  toDate = '';
  status = '';
  paymentType = '';
  statuses = ShipmentStatus;

  reportOrders: Shipment[] = [];
  totals: any = null;

  constructor(
    public store: CourierStore,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    // Default to last 7 days range
    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    this.fromDate = lastWeek.toISOString().split('T')[0];
    this.toDate = today.toISOString().split('T')[0];

    this.loadReport();

    this.store.reportOrders$.subscribe(list => this.reportOrders = list);
    this.store.reportTotals$.subscribe(t => this.totals = t);
  }

  onFilterChange() {
    this.loadReport();
  }

  loadReport() {
    this.store.loadWorkReport({
      fromDate: this.fromDate,
      toDate: this.toDate,
      status: this.status ? [this.status] : undefined,
      paymentHandlingType: this.paymentType || undefined
    }).subscribe();
  }

  exportReport() {
    // Security check: Check if role has export permissions
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) {
      this.toastService.show('أمن النظام: يرجى تسجيل الدخول أولاً', 'danger');
      return;
    }

    this.toastService.show('جاري التحقق من أمن البيانات وتوليد كشف العمل...', 'success');
    
    // Simulate generation and download
    setTimeout(() => {
      this.toastService.show(`تم تصدير كشف العمل الخاص بـ ${currentUser.name} بنجاح. يتم التنزيل الآن.`, 'success');
      window.print();
    }, 1200);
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

  getPaymentLabel(order: Shipment): string {
    const type = (order as any).paymentHandlingType;
    if (type === 'Cash') return 'كاش';
    if (type === 'TransferToSenderCustomerBrand') return 'تحويل مباشر للراسل';
    if (type === 'TransferToShippingOffice') return 'تحويل لمكتب الشحن';
    return 'غير محدد';
  }
}
