import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CourierStore } from '../courier.store';
import { Shipment } from '../../../core/models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-courier-scan',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './courier-scan.page.html',
  styleUrl: './courier-scan.page.scss'
})
export class CourierScanPage implements OnDestroy {
  waybillInput = '';
  scannedOrder: Shipment | null = null;
  errorMsg: string | null = null;
  private sub = new Subscription();

  constructor(public store: CourierStore, private router: Router) {}

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  simulateScan(waybill: string) {
    this.clearStates();
    this.waybillInput = waybill;
    this.checkWaybill(waybill);
  }

  onManualSubmit() {
    if (this.waybillInput.trim()) {
      this.clearStates();
      this.checkWaybill(this.waybillInput.trim());
    }
  }

  private checkWaybill(id: string) {
    this.sub.add(
      this.store.scanWaybill(id).subscribe({
        next: (order) => {
          this.scannedOrder = order;
        },
        error: (err) => {
          this.errorMsg = err.message || 'رقم البوليصة غير متوفر بالنظام أو غير مسموح لك بعرضها';
        }
      })
    );
  }

  clearStates() {
    this.scannedOrder = null;
    this.errorMsg = null;
    this.store.clearError();
  }

  clearError() {
    this.clearStates();
    this.waybillInput = '';
  }
}
