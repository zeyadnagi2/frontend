import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { FinanceTransaction } from '../models';

@Injectable({
  providedIn: 'root'
})
export class FinanceService {
  private transactionsSubject = new BehaviorSubject<FinanceTransaction[]>([]);
  public transactions$: Observable<FinanceTransaction[]> = this.transactionsSubject.asObservable();

  private vaultBalanceSubject = new BehaviorSubject<number>(128450); // الرصيد الحالي بالخزنة
  public vaultBalance$: Observable<number> = this.vaultBalanceSubject.asObservable();

  constructor() {
    this.initMockTransactions();
  }

  private initMockTransactions() {
    const data: FinanceTransaction[] = [
      { id: 'TX001', type: 'وارد', category: 'تحصيلات شحنات', amount: 24500, date: new Date(Date.now() - 3600000 * 24), description: 'تحصيل ورديات المندوب محمد علي', status: 'مدفوعة' },
      { id: 'TX002', type: 'منصرف', category: 'مستحقات عملاء', amount: 12000, date: new Date(Date.now() - 3600000 * 18), description: 'تسوية مستحقات متجر الأناقة لشهر يونيو', status: 'مدفوعة' },
      { id: 'TX003', type: 'منصرف', category: 'مصاريف تشغيلية', amount: 450, date: new Date(Date.now() - 3600000 * 12), description: 'شراء ورق طباعة بوالص ومحابر', status: 'مدفوعة' },
      { id: 'TX004', type: 'منصرف', category: 'إيجار وصيانة', amount: 2500, date: new Date(Date.now() - 3600000 * 6), description: 'صيانة مكيفات فرع القاهرة الرئيسي', status: 'مدفوعة' },
      { id: 'TX005', type: 'وارد', category: 'تحصيلات شحنات', amount: 16800, date: new Date(Date.now() - 3600000 * 2), description: 'تحصيل ورديات المندوب أحمد محمود', status: 'مدفوعة' },
      { id: 'TX006', type: 'منصرف', category: 'رواتب وعمولات', amount: 180, date: new Date(), description: 'عمولة المندوب حسن شاكر عن شحنات الإسكندرية', status: 'غير مدفوعة' }
    ];
    this.transactionsSubject.next(data);
  }

  getTransactions(): Observable<FinanceTransaction[]> {
    return this.transactions$;
  }

  addTransaction(tx: Omit<FinanceTransaction, 'id' | 'date'>): void {
    const list = this.transactionsSubject.value;
    const newTx: FinanceTransaction = {
      ...tx,
      id: `TX${100 + list.length + 1}`,
      date: new Date()
    };
    
    this.transactionsSubject.next([newTx, ...list]);
    
    // Update vault balance
    const currentVault = this.vaultBalanceSubject.value;
    if (newTx.type === 'وارد') {
      this.vaultBalanceSubject.next(currentVault + newTx.amount);
    } else {
      this.vaultBalanceSubject.next(currentVault - newTx.amount);
    }
  }

  getExpenseCategories(): string[] {
    return ['رواتب وعمولات', 'إيجار وصيانة', 'مصاريف تشغيلية', 'مستحقات عملاء', 'حسابات وكلاء', 'أخرى'];
  }
}
