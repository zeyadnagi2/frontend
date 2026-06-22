import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ShipmentService } from '../../core/services/shipment.service';
import { CourierService } from '../../core/services/courier.service';
import { WarehouseService } from '../../core/services/warehouse.service';
import { ToastService } from '../../core/services/toast.service';
import { Shipment, ShipmentStatus, PaymentStatus, SettlementStatus, UserRole } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-shipments-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent],
  templateUrl: './shipments-list.component.html',
  styleUrls: ['./shipments-list.component.scss']
})
export class ShipmentsListComponent implements OnInit {
  shipments: Shipment[] = [];
  filteredShipments: Shipment[] = [];
  
  // Filters
  searchTerm = '';
  selectedStatus = '';
  selectedGov = '';
  selectedCourier = '';
  
  statuses = Object.values(ShipmentStatus);
  governorates = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الغربية', 'الدقهلية'];
  couriersList: { id: string; name: string }[] = [];
  shelvesList: { id: string; name: string }[] = [];

  // Modals / Action simulation states
  activeShipmentId: string | null = null;
  showCourierModal = false;
  showShelfModal = false;
  showDelayModal = false;
  
  selectedCourierForAssign = '';
  selectedShelfForMove = '';
  delayNotes = '';

  constructor(
    private shipmentService: ShipmentService,
    private courierService: CourierService,
    private warehouseService: WarehouseService,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.shipmentService.getShipments().subscribe(list => {
      this.shipments = list;
      this.applyFilters();
    });

    this.courierService.getCouriers().subscribe(couriers => {
      this.couriersList = couriers.map(c => ({ id: c.id, name: c.name }));
    });

    this.warehouseService.getShelves().subscribe(shelves => {
      this.shelvesList = shelves.map(s => ({ id: s.id, name: s.name }));
    });
  }

  applyFilters() {
    let result = [...this.shipments];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(s => 
        s.id.toLowerCase().includes(term) ||
        s.customerName.toLowerCase().includes(term) ||
        s.receiverName.toLowerCase().includes(term) ||
        s.receiverPhone.includes(term)
      );
    }

    if (this.selectedStatus) {
      result = result.filter(s => s.status === this.selectedStatus);
    }

    if (this.selectedGov) {
      result = result.filter(s => s.governorate === this.selectedGov);
    }

    if (this.selectedCourier) {
      result = result.filter(s => s.courierId === this.selectedCourier);
    }

    this.filteredShipments = result;
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedGov = '';
    this.selectedCourier = '';
    this.applyFilters();
  }

  // Quick Action triggers
  openAssignCourier(shipmentId: string) {
    this.activeShipmentId = shipmentId;
    this.showCourierModal = true;
  }

  submitCourierAssignment() {
    if (!this.activeShipmentId || !this.selectedCourierForAssign) return;
    const courierName = this.couriersList.find(c => c.id === this.selectedCourierForAssign)?.name || '';
    
    const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
    const role = this.authService.currentUserValue?.role || UserRole.Admin;
    
    this.shipmentService.assignCourier(this.activeShipmentId, this.selectedCourierForAssign, courierName, user, role);
    this.toastService.show(`تم إسناد الشحنة للمندوب ${courierName} بنجاح!`, 'success');
    this.closeModals();
    this.loadData();
  }

  openMoveToShelf(shipmentId: string) {
    this.activeShipmentId = shipmentId;
    this.showShelfModal = true;
  }

  submitShelfMovement() {
    if (!this.activeShipmentId || !this.selectedShelfForMove) return;
    
    const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
    const role = this.authService.currentUserValue?.role || UserRole.Admin;
    
    this.shipmentService.moveToShelf(this.activeShipmentId, this.selectedShelfForMove, user, role);
    this.toastService.show(`تم تسكين الشحنة بالرف ${this.selectedShelfForMove} بنجاح!`, 'success');
    this.closeModals();
    this.loadData();
  }

  openDelayAction(shipmentId: string) {
    this.activeShipmentId = shipmentId;
    this.showDelayModal = true;
  }

  submitDelay() {
    if (!this.activeShipmentId) return;
    const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
    const role = this.authService.currentUserValue?.role || UserRole.Admin;
    
    this.shipmentService.changeStatus(
      this.activeShipmentId,
      ShipmentStatus.Delayed,
      this.delayNotes || 'تم تأجيل الشحنة بناء على طلب المستلم',
      user,
      role
    );
    this.toastService.show('تم تسجيل تأجيل تسليم الشحنة وتحديث السجل.', 'warning');
    this.closeModals();
    this.loadData();
  }

  // Fast direct status triggers
  updateStatus(shipmentId: string, status: any) {
    const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
    const role = this.authService.currentUserValue?.role || UserRole.Admin;
    
    let notes = '';
    if (status === ShipmentStatus.Accepted || status === 'مقبولة') {
      notes = 'تم مراجعة وقبول الشحنة';
      status = ShipmentStatus.Accepted;
    } else if (status === ShipmentStatus.OutForDelivery || status === 'خرج للتسليم') {
      notes = 'خرجت الشحنة مع المندوب للتسليم';
      status = ShipmentStatus.OutForDelivery;
    } else if (status === ShipmentStatus.Delivered || status === 'تم التسليم') {
      notes = 'تم تسليم الشحنة وتحصيل المبلغ الكلي';
      status = ShipmentStatus.Delivered;
    } else if (status === ShipmentStatus.Returned || status === 'مرتجعة') {
      notes = 'تم تسجيل الشحنة كمرتجعة';
      status = ShipmentStatus.Returned;
    }
    
    this.shipmentService.changeStatus(shipmentId, status, notes, user, role);
    this.toastService.show(`تم تحديث حالة الشحنة إلى: ${status} بنجاح!`, 'success');
    this.loadData();
  }

  simulatePrint(shipmentId: string) {
    const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
    const role = this.authService.currentUserValue?.role || UserRole.Admin;
    
    this.shipmentService.changeStatus(shipmentId, ShipmentStatus.Printed, 'تم طباعة البوليصة وتجهيز الشحنة', user, role);
    this.toastService.show(`جاري محاكاة طباعة البوليصة للشحنة ${shipmentId}... تم إرسال الأمر للطابعة بنجاح!`, 'info');
    this.loadData();
  }

  closeModals() {
    this.activeShipmentId = null;
    this.showCourierModal = false;
    this.showShelfModal = false;
    this.showDelayModal = false;
    this.selectedCourierForAssign = '';
    this.selectedShelfForMove = '';
    this.delayNotes = '';
  }
}
