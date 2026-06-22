import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ShipmentService } from '../../core/services/shipment.service';
import { CustomerService } from '../../core/services/customer.service';
import { CourierService } from '../../core/services/courier.service';
import { Shipment, ShipmentStatus, PaymentStatus, SettlementStatus, UserRole } from '../../core/models';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-shipment-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './shipment-form.component.html',
  styleUrls: ['./shipment-form.component.scss']
})
export class ShipmentFormComponent implements OnInit {
  isEditMode = false;
  shipmentId: string | null = null;
  
  // Form model fields
  customerName = 'متجر الأناقة';
  receiverName = '';
  receiverPhone = '';
  governorate = 'القاهرة';
  region = '';
  address = '';
  content = '';
  codAmount = 0;
  shippingFee = 45; // Auto calculated default
  piecesCount = 1;
  weight = 1;
  isExchange = false;
  notes = '';
  selectedCourierId = '';
  
  // Lists
  customers: string[] = [];
  couriers: { id: string; name: string }[] = [];
  governorates = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الغربية', 'الدقهلية'];
  regions: Record<string, string[]> = {
    'القاهرة': ['مدينة نصر', 'مصر الجديدة', 'المعادي', 'التجمع الخامس', 'شبرا'],
    'الجيزة': ['الدقي', 'المهندسين', 'الهرم', 'فيصل', 'أكتوبر'],
    'الإسكندرية': ['سموحة', 'سيدي بشر', 'الرمل', 'العجمي'],
    'القليوبية': ['بنها', 'شبرا الخيمة', 'قليوب'],
    'الغربية': ['طنطا', 'المحلة الكبرى'],
    'الدقهلية': ['المنصورة', 'ميت غمر']
  };
  availableRegions: string[] = [];

  constructor(
    private shipmentService: ShipmentService,
    private customerService: CustomerService,
    private courierService: CourierService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadLists();
    this.onGovChange();

    // Check for edit mode
    this.shipmentId = this.route.snapshot.paramMap.get('id');
    if (this.shipmentId) {
      this.isEditMode = true;
      this.loadShipmentForEdit(this.shipmentId);
    }
  }

  loadLists() {
    this.customerService.getCustomers().subscribe(list => {
      this.customers = list.map(c => c.businessName);
    });

    this.courierService.getCouriers().subscribe(list => {
      this.couriers = list.map(c => ({ id: c.id, name: c.name }));
    });
  }

  loadShipmentForEdit(id: string) {
    const s = this.shipmentService.getShipmentById(id);
    if (!s) {
      this.router.navigate(['/shipments']);
      return;
    }

    this.customerName = s.customerName;
    this.receiverName = s.receiverName;
    this.receiverPhone = s.receiverPhone;
    this.governorate = s.governorate;
    this.onGovChange();
    this.region = s.region;
    this.address = s.address;
    this.content = s.content;
    this.codAmount = s.codAmount;
    this.shippingFee = s.shippingFee;
    this.piecesCount = s.piecesCount;
    this.weight = s.weight;
    this.isExchange = s.isExchange;
    this.notes = s.notes || '';
    this.selectedCourierId = s.courierId || '';
  }

  onGovChange() {
    this.availableRegions = this.regions[this.governorate] || [];
    this.region = this.availableRegions[0] || '';
    
    // Auto calculate delivery fee
    if (this.governorate === 'القاهرة' || this.governorate === 'الجيزة') {
      this.shippingFee = 45;
    } else if (this.governorate === 'الإسكندرية') {
      this.shippingFee = 55;
    } else {
      this.shippingFee = 65;
    }
  }

  onSubmit() {
    const courierName = this.couriers.find(c => c.id === this.selectedCourierId)?.name || undefined;
    
    if (this.isEditMode && this.shipmentId) {
      const existing = this.shipmentService.getShipmentById(this.shipmentId);
      if (existing) {
        const updatedShipment: Shipment = {
          ...existing,
          customerName: this.customerName,
          receiverName: this.receiverName,
          receiverPhone: this.receiverPhone,
          governorate: this.governorate,
          region: this.region,
          address: this.address,
          content: this.content,
          codAmount: this.codAmount,
          shippingFee: this.shippingFee,
          piecesCount: this.piecesCount,
          weight: this.weight,
          isExchange: this.isExchange,
          notes: this.notes || undefined,
          courierId: this.selectedCourierId || undefined,
          courierName: courierName
        };
        
        // Log editing
        const user = this.authService.currentUserValue?.name || 'مستخدم النظام';
        const role = this.authService.currentUserValue?.role || UserRole.Admin;
        updatedShipment.timeline.push({
          status: updatedShipment.status,
          notes: 'تم تعديل بيانات الشحنة وتحديث التفاصيل',
          timestamp: new Date(),
          user,
          role
        });

        this.shipmentService.updateShipment(updatedShipment);
      }
    } else {
      // Create new
      this.shipmentService.createShipment({
        customerName: this.customerName,
        receiverName: this.receiverName,
        receiverPhone: this.receiverPhone,
        governorate: this.governorate,
        region: this.region,
        address: this.address,
        content: this.content,
        codAmount: this.codAmount,
        shippingFee: this.shippingFee,
        piecesCount: this.piecesCount,
        weight: this.weight,
        isExchange: this.isExchange,
        notes: this.notes || undefined,
        courierId: this.selectedCourierId || undefined,
        courierName: courierName
      });
    }

    this.router.navigate(['/shipments']);
  }
}
