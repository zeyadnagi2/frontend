import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WarehouseService } from '../../core/services/warehouse.service';
import { ShipmentService } from '../../core/services/shipment.service';
import { ToastService } from '../../core/services/toast.service';
import { WarehouseShelf, Shipment, ShipmentStatus, UserRole } from '../../core/models';

@Component({
  selector: 'app-warehouse',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './warehouse.component.html',
  styleUrls: ['./warehouse.component.scss']
})
export class WarehouseComponent implements OnInit {
  shelves: WarehouseShelf[] = [];
  returnedShipments: Shipment[] = [];
  delayedShipments: Shipment[] = [];
  inWarehouseShipments: Shipment[] = [];
  
  // Tab state
  activeTab: 'shelves' | 'in-warehouse' | 'returns' | 'delayed' = 'shelves';
  
  // Scanning simulator
  scanBarcode = '';
  scanResult: Shipment | null = null;
  scanShelfInput = '';
  scanMessage = '';
  scanMessageType: 'success' | 'danger' | 'info' = 'info';

  constructor(
    private warehouseService: WarehouseService,
    private shipmentService: ShipmentService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.warehouseService.getShelves().subscribe(list => {
      this.shelves = list;
    });

    this.shipmentService.getShipments().subscribe(list => {
      this.inWarehouseShipments = list.filter(s => s.status === ShipmentStatus.InWarehouse);
      this.returnedShipments = list.filter(s => 
        s.status === ShipmentStatus.Returned || 
        s.status === ShipmentStatus.ReturnedInWarehouse
      );
      this.delayedShipments = list.filter(s => s.status === ShipmentStatus.Delayed);
    });
  }

  simulateScan() {
    this.scanResult = null;
    this.scanMessage = '';
    
    if (!this.scanBarcode) return;
    
    const term = this.scanBarcode.trim().toUpperCase();
    const ship = this.shipmentService.getShipmentById(term);
    
    if (ship) {
      this.scanResult = ship;
      this.scanShelfInput = ship.shelfLocation || '';
      this.scanMessageType = 'success';
      this.scanMessage = `تم العثور على الشحنة بنجاح. حالة الشحنة الحالية: ${ship.status}`;
    } else {
      this.scanMessageType = 'danger';
      this.scanMessage = `خطأ: لم يتم العثور على أي شحنة بالبوليصة رقم ${term}`;
    }
  }

  updateShelfHousing() {
    if (!this.scanResult || !this.scanShelfInput) return;
    
    const user = 'أحمد أمين المخزن';
    
    // Move on system
    this.shipmentService.moveToShelf(this.scanResult.id, this.scanShelfInput, user, UserRole.WarehouseKeeper);
    
    // Update local shelf counts
    this.warehouseService.getShelves().subscribe(list => {
      this.shelves = list;
    });
    
    // Update local scanner result
    this.scanResult.shelfLocation = this.scanShelfInput;
    this.scanResult.status = ShipmentStatus.InWarehouse;
    
    this.scanMessageType = 'success';
    this.scanMessage = `تم تسكين الشحنة ${this.scanResult.id} بنجاح في الرف ${this.scanShelfInput}`;
    this.toastService.show(`تم تسكين الشحنة ${this.scanResult.id} بنجاح بالرف ${this.scanShelfInput}!`, 'success');
    this.loadData();
  }

  addShelfSim() {
    this.toastService.show('تم فتح طلب إضافة رف جديد بالمخزن للإدارة اللوجستية.', 'info');
  }
}
