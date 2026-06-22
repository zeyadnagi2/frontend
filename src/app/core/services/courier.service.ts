import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Courier } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CourierService {
  private couriersSubject = new BehaviorSubject<Courier[]>([]);
  public couriers$: Observable<Courier[]> = this.couriersSubject.asObservable();

  constructor() {
    this.initMockCouriers();
  }

  private initMockCouriers() {
    const data: Courier[] = [
      {
        id: 'c1',
        name: 'محمد علي',
        phone: '01011112222',
        governorate: 'القاهرة',
        regions: ['مدينة نصر', 'مصر الجديدة'],
        totalAssigned: 42,
        totalDelivered: 35,
        totalReturned: 4,
        totalDelayed: 3,
        totalCollected: 24500,
        walletBalance: 4200, // العهدة الحالية
        debt: 0,
        commission: 350 // عمولات المندوب
      },
      {
        id: 'c2',
        name: 'أحمد محمود',
        phone: '01133334444',
        governorate: 'القاهرة',
        regions: ['المعادي', 'التجمع الخامس'],
        totalAssigned: 30,
        totalDelivered: 22,
        totalReturned: 5,
        totalDelayed: 3,
        totalCollected: 16800,
        walletBalance: 1200,
        debt: 150,
        commission: 220
      },
      {
        id: 'c3',
        name: 'خالد وليد',
        phone: '01255556666',
        governorate: 'الجيزة',
        regions: ['الدقي', 'المهندسين', 'الهرم'],
        totalAssigned: 38,
        totalDelivered: 32,
        totalReturned: 3,
        totalDelayed: 3,
        totalCollected: 21900,
        walletBalance: 3100,
        debt: 0,
        commission: 320
      },
      {
        id: 'c4',
        name: 'حسن شاكر',
        phone: '01577778888',
        governorate: 'الإسكندرية',
        regions: ['سموحة', 'سيدي بشر', 'الرمل'],
        totalAssigned: 25,
        totalDelivered: 18,
        totalReturned: 5,
        totalDelayed: 2,
        totalCollected: 11200,
        walletBalance: 800,
        debt: 0,
        commission: 180
      }
    ];
    this.couriersSubject.next(data);
  }

  getCouriers(): Observable<Courier[]> {
    return this.couriers$;
  }

  addCourier(courier: Courier): void {
    const list = this.couriersSubject.value;
    this.couriersSubject.next([...list, courier]);
  }

  settleUp(courierId: string): void {
    // تقفيل المندوب (Zeroing his wallet, adding the cash to the vault)
    const list = this.couriersSubject.value.map(c => {
      if (c.id === courierId) {
        return {
          ...c,
          walletBalance: 0,
          debt: 0
        };
      }
      return c;
    });
    this.couriersSubject.next(list);
  }
}
