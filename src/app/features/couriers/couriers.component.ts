import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourierService } from '../../core/services/courier.service';
import { FinanceService } from '../../core/services/finance.service';
import { ToastService } from '../../core/services/toast.service';
import { Courier } from '../../core/models';

@Component({
  selector: 'app-couriers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './couriers.component.html',
  styleUrls: ['./couriers.component.scss']
})
export class CouriersComponent implements OnInit {
  couriers: Courier[] = [];
  searchTerm = '';
  
  // Settlement state simulation
  showSettleModal = false;
  activeCourier: Courier | null = null;

  constructor(
    private courierService: CourierService,
    private financeService: FinanceService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.courierService.getCouriers().subscribe(list => {
      this.couriers = list;
    });
  }

  openSettleModal(c: Courier) {
    this.activeCourier = c;
    this.showSettleModal = true;
  }

  closeSettleModal() {
    this.showSettleModal = false;
    this.activeCourier = null;
  }

  submitSettlement() {
    if (!this.activeCourier) return;

    // Log the incoming cash in the finance ledger
    const amount = this.activeCourier.walletBalance;
    if (amount > 0) {
      this.financeService.addTransaction({
        type: 'وارد',
        category: 'تحصيلات شحنات',
        amount: amount,
        description: `تسوية عهدة المندوب ${this.activeCourier.name} وتوريد الكاش للخزينة`,
        status: 'مدفوعة'
      });
    }

    // Clear courier wallets
    this.courierService.settleUp(this.activeCourier.id);
    this.closeSettleModal();
    this.loadData();
    this.toastService.show('تم تسوية الحساب وتوريد المبلغ بنجاح إلى الخزنة الرئيسية!', 'success');
  }
}
