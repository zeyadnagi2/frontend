import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';
import { FinanceTransaction } from '../../core/models';

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './finance.component.html',
  styleUrls: ['./finance.component.scss']
})
export class FinanceComponent implements OnInit {
  vaultBalance = 0;
  transactions: FinanceTransaction[] = [];
  
  // Modal states
  showTxModal = false;
  txType: 'وارد' | 'منصرف' = 'وارد';
  txCategory = 'تحصيلات شحنات';
  txAmount = 0;
  txDesc = '';
  
  categories = {
    'وارد': ['تحصيلات شحنات', 'تمويل الخزينة', 'فروقات تسوية', 'أخرى'],
    'منصرف': ['بدلات مناديب', 'إيجار ومرافق', 'مرتبات موظفين', 'أدوات مكتبية', 'صيانة سيارات', 'أخرى']
  };

  constructor(private financeService: FinanceService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.financeService.vaultBalance$.subscribe((b: number) => this.vaultBalance = b);
    this.financeService.getTransactions().subscribe(list => this.transactions = list);
  }

  onTypeChange() {
    this.txCategory = this.categories[this.txType][0];
  }

  openTxModal(type: 'وارد' | 'منصرف') {
    this.txType = type;
    this.onTypeChange();
    this.showTxModal = true;
  }

  closeTxModal() {
    this.showTxModal = false;
    this.txAmount = 0;
    this.txDesc = '';
  }

  submitTransaction() {
    if (this.txAmount <= 0) return;

    this.financeService.addTransaction({
      type: this.txType,
      category: this.txCategory,
      amount: this.txAmount,
      description: this.txDesc || (this.txType === 'وارد' ? 'توريد يدوي للخزينة' : 'صرف يدوي من الخزينة'),
      status: 'مدفوعة'
    });

    this.closeTxModal();
    this.loadData();
  }
}
