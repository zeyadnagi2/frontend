import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourierStore } from '../courier.store';
import { CourierLedgerEntry } from '../courier.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-courier-account',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './courier-account.page.html',
  styleUrl: './courier-account.page.scss'
})
export class CourierAccountPage implements OnInit {
  ledgerEntries: CourierLedgerEntry[] = [];
  custodyTotal = 0;
  commissionTotal = 0;
  transferTotal = 0;

  constructor(public store: CourierStore) {}

  ngOnInit() {
    this.store.loadLedger().subscribe();
    this.store.ledgerEntries$.subscribe(entries => {
      this.ledgerEntries = entries;
      this.calculateBalances();
    });
  }

  calculateBalances() {
    // Current custody: sum of all cash collections minus settlements
    const cashIn = this.ledgerEntries
      .filter(e => e.type === 'cash')
      .reduce((sum, e) => sum + e.amount, 0);

    const cashOut = this.ledgerEntries
      .filter(e => e.type === 'settlement')
      .reduce((sum, e) => sum + Math.abs(e.amount), 0);

    this.custodyTotal = Math.max(0, cashIn - cashOut);

    // Commissions
    this.commissionTotal = this.ledgerEntries
      .filter(e => e.type === 'commission')
      .reduce((sum, e) => sum + e.amount, 0);

    // Electronic direct transfers
    this.transferTotal = this.ledgerEntries
      .filter(e => e.type === 'transfer')
      .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  }

  getTypeLabel(type: string): string {
    const map: Record<string, string> = {
      cash: 'تحصيل كاش',
      transfer: 'تحويل إلكتروني',
      commission: 'عمولة توصيل',
      settlement: 'تسوية حساب'
    };
    return map[type] || type;
  }

  getTypeBadgeClass(type: string): string {
    const map: Record<string, string> = {
      cash: 'badge-delivery',
      transfer: 'badge-partial',
      commission: 'badge-delivered',
      settlement: 'badge-wait'
    };
    return map[type] || 'badge-wait';
  }
}
