import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShipmentService } from '../../core/services/shipment.service';
import { CourierService } from '../../core/services/courier.service';
import { ToastService } from '../../core/services/toast.service';
import { Shipment, ShipmentStatus, UserRole } from '../../core/models';
import { AuthService } from '../../core/auth/auth.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-distribution',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './distribution.component.html',
  styleUrls: ['./distribution.component.scss']
})
export class DistributionComponent implements OnInit {
  shipments: Shipment[] = [];
  couriers: { id: string; name: string }[] = [];
  
  // Selections
  selectedShipmentIds: Record<string, boolean> = {};
  selectedCourierId = '';
  selectedCourierName = 'اختر مندوباً للتسليم...';
  selectAllChecked = false;
  
  // Custom dropdown state
  showCourierDropdown = false;

  constructor(
    private shipmentService: ShipmentService,
    private courierService: CourierService,
    private toastService: ToastService,
    private authService: AuthService
  ) {}

  toggleCourierDropdown(event: Event) {
    event.stopPropagation();
    this.showCourierDropdown = !this.showCourierDropdown;
  }

  selectCourier(id: string, name: string) {
    this.selectedCourierId = id;
    this.selectedCourierName = name;
    this.showCourierDropdown = false;
  }

  @HostListener('document:click')
  closeDropdown() {
    this.showCourierDropdown = false;
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.selectedCourierId = '';
    this.selectedCourierName = 'اختر مندوباً للتسليم...';
    
    // Show only shipments waiting to be assigned to couriers
    this.shipmentService.getShipments().pipe(take(1)).subscribe(list => {
      this.shipments = list.filter(s => !s.courierId);
      this.selectedShipmentIds = {};
      this.selectAllChecked = false;
    });

    this.courierService.getCouriers().pipe(take(1)).subscribe(list => {
      this.couriers = list.map(c => ({ id: c.id, name: c.name }));
    });
  }

  toggleSelectAll() {
    this.selectAllChecked = !this.selectAllChecked;
    this.shipments.forEach(s => {
      this.selectedShipmentIds[s.id] = this.selectAllChecked;
    });
  }

  hasSelected(): boolean {
    return Object.values(this.selectedShipmentIds).some(v => v);
  }

  get selectCount(): number {
    return Object.keys(this.selectedShipmentIds).filter(id => this.selectedShipmentIds[id]).length;
  }

  submitBulkAssignment() {
    if (!this.selectedCourierId) return;
    
    const courierName = this.couriers.find(c => c.id === this.selectedCourierId)?.name || '';
    const user = this.authService.currentUserValue?.name || 'مسؤول التوزيع';
    const role = this.authService.currentUserValue?.role || UserRole.Operations;
    
    const selectedIds = Object.keys(this.selectedShipmentIds).filter(id => this.selectedShipmentIds[id]);
    
    selectedIds.forEach(id => {
      this.shipmentService.assignCourier(id, this.selectedCourierId, courierName, user, role);
    });

    this.toastService.show(`تم بنجاح إسناد عدد ${selectedIds.length} شحنة إلى المندوب: ${courierName}`, 'success');
    this.selectedCourierId = '';
    this.selectedCourierName = 'اختر مندوباً للتسليم...';
    this.loadData();
  }
}
