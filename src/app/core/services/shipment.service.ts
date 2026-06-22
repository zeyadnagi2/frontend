import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Shipment, ShipmentStatus, PaymentStatus, SettlementStatus, UserRole } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ShipmentService {
  private shipmentsSubject = new BehaviorSubject<Shipment[]>([]);
  public shipments$: Observable<Shipment[]> = this.shipmentsSubject.asObservable();

  private mockCustomers = ['متجر الأناقة', 'سوق الكترونيات مصر', 'مكتبة النور', 'مستحضرات التجميل الطبيعية', 'متجر الرياضة للجميع'];
  private mockCouriers = [
    { id: 'c1', name: 'محمد علي' },
    { id: 'c2', name: 'أحمد محمود' },
    { id: 'c3', name: 'خالد وليد' },
    { id: 'c4', name: 'حسن شاكر' }
  ];

  constructor() {
    this.initMockData();
  }

  private initMockData() {
    const data: Shipment[] = [];
    const governorates = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الغربية', 'الدقهلية'];
    const regions: Record<string, string[]> = {
      'القاهرة': ['مدينة نصر', 'مصر الجديدة', 'المعادي', 'التجمع الخامس', 'شبرا'],
      'الجيزة': ['الدقي', 'المهندسين', 'الهرم', 'فيصل', 'أكتوبر'],
      'الإسكندرية': ['سموحة', 'سيدي بشر', 'الرمل', 'العجمي'],
      'القليوبية': ['بنها', 'شبرا الخيمة', 'قليوب'],
      'الغربية': ['طنطا', 'المحلة الكبرى'],
      'الدقهلية': ['المنصورة', 'ميت غمر']
    };
    
    const statuses = Object.values(ShipmentStatus);
    
    // Generate 15 rich mock shipments with different statuses
    for (let i = 1; i <= 20; i++) {
      const id = `EXP${100000 + i}`;
      const customer = this.mockCustomers[i % this.mockCustomers.length];
      const receiverName = `مستلم شحنة رقم ${i}`;
      const phone = `01${Math.floor(100000000 + Math.random() * 900000000)}`;
      const gov = governorates[i % governorates.length];
      const regList = regions[gov] || ['وسط البلد'];
      const reg = regList[i % regList.length];
      const cod = Math.floor(200 + Math.random() * 1500);
      const shipping = Math.floor(40 + Math.random() * 60);
      const weight = parseFloat((1 + Math.random() * 5).toFixed(1));
      const pcs = Math.floor(1 + Math.random() * 3);
      
      const status = statuses[i % statuses.length];
      let payStatus = PaymentStatus.Pending;
      let setStatus = SettlementStatus.Pending;
      let courier = undefined;
      
      if (status === ShipmentStatus.Delivered || status === ShipmentStatus.PartiallyDelivered) {
        payStatus = PaymentStatus.Collected;
      } else if (status === ShipmentStatus.Returned || status === ShipmentStatus.ReturnedToSender) {
        payStatus = PaymentStatus.Returned;
      }
      
      if (payStatus === PaymentStatus.Collected && i % 3 === 0) {
        setStatus = SettlementStatus.Settled;
      } else if (payStatus === PaymentStatus.Collected) {
        setStatus = SettlementStatus.Unsettled;
      }
      
      if (status !== ShipmentStatus.Pending && status !== ShipmentStatus.Accepted) {
        const cr = this.mockCouriers[i % this.mockCouriers.length];
        courier = cr;
      }

      const createdDate = new Date();
      createdDate.setDate(createdDate.getDate() - (20 - i));

      data.push({
        id,
        customerName: customer,
        receiverName,
        receiverPhone: phone,
        governorate: gov,
        region: reg,
        address: `شارع ${i * 3}، مبنى ${i}، الدور ${i % 4 + 1}`,
        content: `طلب ملابس / إلكترونيات رقم ${i}`,
        codAmount: cod,
        shippingFee: shipping,
        piecesCount: pcs,
        weight,
        isExchange: i % 7 === 0,
        notes: i % 5 === 0 ? 'يرجى الاتصال قبل التسليم بنصف ساعة' : undefined,
        courierId: courier?.id,
        courierName: courier?.name,
        status,
        paymentStatus: payStatus,
        settlementStatus: setStatus,
        shelfLocation: status === ShipmentStatus.InWarehouse ? `A-${i % 5 + 1}` : undefined,
        createdDate,
        timeline: [
          {
            status: ShipmentStatus.Pending,
            notes: 'تم إنشاء الشحنة بنجاح على النظام من قبل العميل',
            timestamp: createdDate,
            user: 'أحمد العميل',
            role: UserRole.Customer
          },
          ...(status !== ShipmentStatus.Pending ? [{
            status: ShipmentStatus.Accepted,
            notes: 'تم قبول الشحنة من قبل إدارة التشغيل وجارٍ التجهيز',
            timestamp: new Date(createdDate.getTime() + 3600000),
            user: 'كريم تشغيل',
            role: UserRole.Operations
          }] : []),
          ...(status === ShipmentStatus.Printed || status === ShipmentStatus.InWarehouse ? [{
            status: status,
            notes: status === ShipmentStatus.Printed ? 'تم طباعة البوليصة' : 'تم استلام الشحنة وإسكانها في الرف',
            timestamp: new Date(createdDate.getTime() + 7200000),
            user: 'عمر المخزن',
            role: UserRole.WarehouseKeeper
          }] : []),
          ...(status === ShipmentStatus.OutForDelivery ? [{
            status: ShipmentStatus.OutForDelivery,
            notes: `خرجت الشحنة للتسليم مع المندوب ${courier?.name}`,
            timestamp: new Date(createdDate.getTime() + 18000000),
            user: 'توزيع رئيسي',
            role: UserRole.Operations
          }] : []),
          ...(status === ShipmentStatus.Delivered ? [{
            status: ShipmentStatus.Delivered,
            notes: 'تم تسليم الشحنة للمستلم بنجاح وتحصيل كامل المبلغ COD',
            timestamp: new Date(createdDate.getTime() + 24000000),
            user: courier?.name || 'المندوب',
            role: UserRole.Courier
          }] : [])
        ]
      });
    }

    this.shipmentsSubject.next(data);
  }

  getShipments(): Observable<Shipment[]> {
    return this.shipments$;
  }

  getShipmentById(id: string): Shipment | undefined {
    return this.shipmentsSubject.value.find(s => s.id === id);
  }

  createShipment(shipment: Omit<Shipment, 'id' | 'createdDate' | 'timeline' | 'status' | 'paymentStatus' | 'settlementStatus'>): Shipment {
    const list = this.shipmentsSubject.value;
    const newId = `EXP${100000 + list.length + 1}`;
    
    const newShipment: Shipment = {
      ...shipment,
      id: newId,
      status: ShipmentStatus.Pending,
      paymentStatus: PaymentStatus.Pending,
      settlementStatus: SettlementStatus.Pending,
      createdDate: new Date(),
      timeline: [
        {
          status: ShipmentStatus.Pending,
          notes: 'تم إنشاء الشحنة بنجاح وجارٍ المراجعة والقبول',
          timestamp: new Date(),
          user: 'أحمد العميل',
          role: UserRole.Customer
        }
      ]
    };

    this.shipmentsSubject.next([newShipment, ...list]);
    return newShipment;
  }

  updateShipment(updated: Shipment): void {
    const list = this.shipmentsSubject.value.map(s => s.id === updated.id ? updated : s);
    this.shipmentsSubject.next(list);
  }

  changeStatus(id: string, newStatus: ShipmentStatus, notes: string, user: string, role: UserRole): void {
    const list = this.shipmentsSubject.value.map(s => {
      if (s.id === id) {
        let payStatus = s.paymentStatus;
        if (newStatus === ShipmentStatus.Delivered || newStatus === ShipmentStatus.PartiallyDelivered) {
          payStatus = PaymentStatus.Collected;
        } else if (newStatus === ShipmentStatus.Returned || newStatus === ShipmentStatus.ReturnedToSender) {
          payStatus = PaymentStatus.Returned;
        }

        const timelineEvent = {
          status: newStatus,
          notes: notes || `تغيير حالة الشحنة إلى: ${newStatus}`,
          timestamp: new Date(),
          user,
          role
        };

        return {
          ...s,
          status: newStatus,
          paymentStatus: payStatus,
          timeline: [...s.timeline, timelineEvent]
        };
      }
      return s;
    });

    this.shipmentsSubject.next(list);
  }

  assignCourier(id: string, courierId: string, courierName: string, user: string, role: UserRole): void {
    const list = this.shipmentsSubject.value.map(s => {
      if (s.id === id) {
        const timelineEvent = {
          status: s.status === ShipmentStatus.Pending || s.status === ShipmentStatus.Accepted ? ShipmentStatus.Distributed : s.status,
          notes: `تم تعيين المندوب: ${courierName}`,
          timestamp: new Date(),
          user,
          role
        };
        return {
          ...s,
          courierId,
          courierName,
          status: s.status === ShipmentStatus.Pending || s.status === ShipmentStatus.Accepted ? ShipmentStatus.Distributed : s.status,
          timeline: [...s.timeline, timelineEvent]
        };
      }
      return s;
    });
    this.shipmentsSubject.next(list);
  }

  moveToShelf(id: string, shelfLocation: string, user: string, role: UserRole): void {
    const list = this.shipmentsSubject.value.map(s => {
      if (s.id === id) {
        const timelineEvent = {
          status: ShipmentStatus.InWarehouse,
          notes: `تم تخزين الشحنة في الرف: ${shelfLocation}`,
          timestamp: new Date(),
          user,
          role
        };
        return {
          ...s,
          shelfLocation,
          status: ShipmentStatus.InWarehouse,
          timeline: [...s.timeline, timelineEvent]
        };
      }
      return s;
    });
    this.shipmentsSubject.next(list);
  }
}
