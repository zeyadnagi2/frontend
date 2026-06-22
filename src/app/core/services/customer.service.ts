import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Customer } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  public customers$: Observable<Customer[]> = this.customersSubject.asObservable();

  constructor() {
    this.initMockCustomers();
  }

  private initMockCustomers() {
    const data: Customer[] = [
      {
        id: 'CUST001',
        name: 'أحمد محمود العاصي',
        businessName: 'متجر الأناقة',
        phone: '01012345678',
        email: 'elanaka@gmail.com',
        address: 'مدينة نصر، القاهرة',
        branch: 'فرع القاهرة الرئيسي',
        priceListName: 'قائمة القاهرة الكبرى الأساسية',
        status: 'نشط',
        integrationType: 'منصة',
        balance: 14500
      },
      {
        id: 'CUST002',
        name: 'شريف عبد العزيز',
        businessName: 'سوق الكترونيات مصر',
        phone: '01122334455',
        email: 'electro-egy@hotmail.com',
        address: 'المهندسين، الجيزة',
        branch: 'فرع الجيزة',
        priceListName: 'قائمة الإلكترونيات المخفضة',
        status: 'نشط',
        integrationType: 'API',
        balance: -2100
      },
      {
        id: 'CUST003',
        name: 'محمد عبد الله',
        businessName: 'مكتبة النور',
        phone: '01234567890',
        email: 'noor-library@yahoo.com',
        address: 'سموحة، الإسكندرية',
        branch: 'فرع الإسكندرية',
        priceListName: 'قائمة الإسكندرية الكبرى',
        status: 'نشط',
        integrationType: 'يدوي',
        balance: 3800
      },
      {
        id: 'CUST004',
        name: 'هدى مصطفى',
        businessName: 'مستحضرات التجميل الطبيعية',
        phone: '01511223344',
        email: 'beauty-natural@gmail.com',
        address: 'المعادي، القاهرة',
        branch: 'فرع القاهرة الرئيسي',
        priceListName: 'قائمة القاهرة الكبرى الأساسية',
        status: 'نشط',
        integrationType: 'منصة',
        balance: 8900
      },
      {
        id: 'CUST005',
        name: 'ياسر جلال',
        businessName: 'متجر الرياضة للجميع',
        phone: '01099887766',
        email: 'sports4all@outlook.com',
        address: 'أكتوبر، الجيزة',
        branch: 'فرع الجيزة',
        priceListName: 'قائمة القاهرة الكبرى الأساسية',
        status: 'موقوف',
        integrationType: 'يدوي',
        balance: 0
      }
    ];
    this.customersSubject.next(data);
  }

  getCustomers(): Observable<Customer[]> {
    return this.customers$;
  }

  addCustomer(customer: Customer): void {
    const list = this.customersSubject.value;
    this.customersSubject.next([...list, customer]);
  }

  updateCustomer(updated: Customer): void {
    const list = this.customersSubject.value.map(c => c.id === updated.id ? updated : c);
    this.customersSubject.next(list);
  }
}
