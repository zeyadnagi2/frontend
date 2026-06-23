import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map, tap, finalize } from 'rxjs/operators';
import { Shipment, ShipmentStatus, PaymentStatus, UserRole, SettlementStatus } from '../../core/models';
import { 
  CourierOrderFilter, 
  CourierPaymentRequest, 
  CourierDashboardKPIs, 
  CourierLedgerEntry 
} from './courier.models';
import { ToastService } from '../../core/services/toast.service';

@Injectable({
  providedIn: 'root'
})
export class CourierStore {
  private currentCourierId = 'c1';
  private currentCourierName = 'محمد علي (مندوب)';

  // Static in-memory mock dataset
  private staticShipments: Shipment[] = [];
  private ledgerEntries: CourierLedgerEntry[] = [];
  
  // Financial metrics
  private directTransfersToSender = 8400;
  private directTransfersToOffice = 4500;

  // BehaviorSubjects for Page States
  private assignedOrdersSubject = new BehaviorSubject<Shipment[]>([]);
  public assignedOrders$: Observable<Shipment[]> = this.assignedOrdersSubject.asObservable();
  
  private totalOrdersCountSubject = new BehaviorSubject<number>(0);
  public totalOrdersCount$: Observable<number> = this.totalOrdersCountSubject.asObservable();

  private currentOrderSubject = new BehaviorSubject<Shipment | null>(null);
  public currentOrder$: Observable<Shipment | null> = this.currentOrderSubject.asObservable();

  private dashboardKPIsSubject = new BehaviorSubject<CourierDashboardKPIs | null>(null);
  public dashboardKPIs$: Observable<CourierDashboardKPIs | null> = this.dashboardKPIsSubject.asObservable();

  private ledgerEntriesSubject = new BehaviorSubject<CourierLedgerEntry[]>([]);
  public ledgerEntries$: Observable<CourierLedgerEntry[]> = this.ledgerEntriesSubject.asObservable();

  private reportOrdersSubject = new BehaviorSubject<Shipment[]>([]);
  public reportOrders$: Observable<Shipment[]> = this.reportOrdersSubject.asObservable();

  private reportTotalsSubject = new BehaviorSubject<any | null>(null);
  public reportTotals$: Observable<any | null> = this.reportTotalsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$: Observable<boolean> = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$: Observable<string | null> = this.errorSubject.asObservable();

  constructor(private toastService: ToastService) {
    this.initStaticData();
  }

  private initStaticData() {
    this.staticShipments = [
      {
        id: 'EXP100001',
        receiverName: 'أحمد محمود العشري',
        receiverPhone: '01012345678',
        governorate: 'القاهرة',
        region: 'مدينة نصر',
        address: 'شارع عباس العقاد، عمارة 12، الدور الرابع',
        customerName: 'محل الفاخر للملابس',
        codAmount: 1450,
        shippingFee: 50,
        status: ShipmentStatus.Distributed,
        paymentStatus: PaymentStatus.Pending,
        settlementStatus: SettlementStatus.Pending,
        content: 'ملابس جاهزة',
        piecesCount: 2,
        weight: 1.2,
        isExchange: false,
        courierId: 'c1',
        courierName: 'محمد علي',
        createdDate: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        timeline: [
          {
            status: ShipmentStatus.Pending,
            notes: 'تم تسجيل الشحنة على النظام',
            timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000),
            user: 'السيستم',
            role: UserRole.Admin
          },
          {
            status: ShipmentStatus.Distributed,
            notes: 'تم تعيين الشحنة للمندوب محمد علي وتوزيعها خط سير',
            timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000),
            user: 'مشرف التشغيل',
            role: UserRole.Admin
          }
        ]
      },
      {
        id: 'EXP100002',
        receiverName: 'مريم عمر فاروق',
        receiverPhone: '01123456789',
        governorate: 'الجيزة',
        region: 'الدقي',
        address: 'شارع التحرير، أمام سينما التحرير، شقة 5',
        customerName: 'مكتبة العبيكان',
        codAmount: 850,
        shippingFee: 40,
        status: ShipmentStatus.Delivered,
        paymentStatus: PaymentStatus.Collected,
        settlementStatus: SettlementStatus.Pending,
        content: 'روايات وكتب علمية',
        piecesCount: 3,
        weight: 2.0,
        isExchange: false,
        courierId: 'c1',
        courierName: 'محمد علي',
        createdDate: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        timeline: [
          {
            status: ShipmentStatus.OutForDelivery,
            notes: 'خرجت الشحنة للتسليم مع المندوب',
            timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000),
            user: 'محمد علي',
            role: UserRole.Courier
          },
          {
            status: ShipmentStatus.Delivered,
            notes: 'تم التسليم للمستلم يدوياً كاش',
            timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000 + 4 * 3600 * 1000),
            user: 'محمد علي',
            role: UserRole.Courier
          }
        ]
      },
      {
        id: 'EXP100003',
        receiverName: 'خالد سليم الأنصاري',
        receiverPhone: '01234567890',
        governorate: 'القاهرة',
        region: 'مصر الجديدة',
        address: 'ميدان روكسي، بجوار البنك الأهلي، الدور الثاني',
        customerName: 'براند شوز للمصنوعات الجلدية',
        codAmount: 2300,
        shippingFee: 60,
        status: ShipmentStatus.OutForDelivery,
        paymentStatus: PaymentStatus.Pending,
        settlementStatus: SettlementStatus.Pending,
        content: 'حذاء جلدي فاخر',
        piecesCount: 1,
        weight: 0.8,
        isExchange: false,
        courierId: 'c1',
        courierName: 'محمد علي',
        createdDate: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        timeline: [
          {
            status: ShipmentStatus.OutForDelivery,
            notes: 'خرجت الشحنة للتسليم مع المندوب خط سير روكسي',
            timestamp: new Date(Date.now() - 5 * 3600 * 1000),
            user: 'محمد علي',
            role: UserRole.Courier
          }
        ]
      },
      {
        id: 'EXP100004',
        receiverName: 'وليد محمود حسن',
        receiverPhone: '01512345678',
        governorate: 'القاهرة',
        region: 'المعادي',
        address: 'شارع 9، أمام محطة مترو المعادي',
        customerName: 'متجر التكنولوجيا الحديثة',
        codAmount: 5600,
        shippingFee: 65,
        status: ShipmentStatus.OutForDelivery,
        paymentStatus: PaymentStatus.Pending,
        settlementStatus: SettlementStatus.Pending,
        content: 'شاشة حاسوب 27 بوصة',
        piecesCount: 1,
        weight: 5.5,
        isExchange: false,
        courierId: 'c2',
        courierName: 'سيد أحمد (مندوب المعادي)',
        createdDate: new Date(Date.now()),
        timeline: [
          {
            status: ShipmentStatus.OutForDelivery,
            notes: 'خرجت للتسليم مع المندوب سيد أحمد',
            timestamp: new Date(),
            user: 'سيد أحمد',
            role: UserRole.Courier
          }
        ]
      },
      {
        id: 'EXP100005',
        receiverName: 'سارة عبد الرحمن',
        receiverPhone: '01098765432',
        governorate: 'القاهرة',
        region: 'التجمع الخامس',
        address: 'النرجس عمارات، عمارة 88، شقة 1',
        customerName: 'بوتيك الأناقة',
        codAmount: 3100,
        shippingFee: 70,
        status: ShipmentStatus.Delayed,
        paymentStatus: PaymentStatus.Pending,
        settlementStatus: SettlementStatus.Pending,
        content: 'فستان سواريه أحمر',
        piecesCount: 1,
        weight: 1.0,
        isExchange: false,
        courierId: 'c1',
        courierName: 'محمد علي',
        createdDate: new Date(Date.now() - 4 * 24 * 3600 * 1000),
        timeline: [
          {
            status: ShipmentStatus.Delayed,
            notes: 'تأجيل بناء على طلب المستلم للتسليم بنهاية الأسبوع',
            timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000),
            user: 'محمد علي',
            role: UserRole.Courier
          }
        ]
      },
      {
        id: 'EXP100006',
        receiverName: 'مصطفى كمال الدين',
        receiverPhone: '01199887766',
        governorate: 'الإسكندرية',
        region: 'سموحة',
        address: 'شارع فوزي معاذ، برج المروة، الدور العاشر',
        customerName: 'الشركة العربية للعطور',
        codAmount: 1100,
        shippingFee: 80,
        status: ShipmentStatus.Returned,
        paymentStatus: PaymentStatus.Pending,
        settlementStatus: SettlementStatus.Pending,
        content: 'مجموعة عطور وبخور',
        piecesCount: 2,
        weight: 1.6,
        isExchange: false,
        courierId: 'c1',
        courierName: 'محمد علي',
        createdDate: new Date(Date.now() - 5 * 24 * 3600 * 1000),
        timeline: [
          {
            status: ShipmentStatus.Returned,
            notes: 'مرتجع: العميل رفض استلام الطرد لاختلاف اللون عن المطلوب',
            timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000),
            user: 'محمد علي',
            role: UserRole.Courier
          }
        ]
      }
    ];

    (this.staticShipments[1] as any).paymentHandlingType = 'Cash';
    (this.staticShipments[1] as any).collectedAmount = 850;
    (this.staticShipments[1] as any).shippingFeeCollected = 40;

    this.ledgerEntries = [
      {
        id: 'TX101',
        date: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        description: 'تحصيل كاش شحنة EXP100002',
        amount: 850,
        type: 'cash',
        referenceId: 'EXP100002'
      },
      {
        id: 'TX102',
        date: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        description: 'عمولة توصيل شحنة EXP100002',
        amount: 15,
        type: 'commission',
        referenceId: 'EXP100002'
      },
      {
        id: 'TX103',
        date: new Date(Date.now() - 2 * 24 * 3600 * 1000),
        description: 'تحويل مباشر للعميل شحنة EXP100007',
        amount: -1200,
        type: 'transfer',
        referenceId: 'EXP100007'
      },
      {
        id: 'TX104',
        date: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        description: 'تسوية حساب وعهدة جزئية مع الفرع الرئيسي',
        amount: -3000,
        type: 'settlement'
      }
    ];
  }

  clearError() {
    this.errorSubject.next(null);
  }

  loadAssignedOrders(filters: CourierOrderFilter) {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return of(null).pipe(
      delay(300),
      map(() => {
        let filtered = this.staticShipments.filter(s => s.courierId === this.currentCourierId);

        if (filters.search) {
          const searchLower = filters.search.toLowerCase().trim();
          filtered = filtered.filter(s => 
            s.id.toLowerCase().includes(searchLower) ||
            s.receiverName.toLowerCase().includes(searchLower) ||
            s.receiverPhone.includes(searchLower) ||
            s.customerName.toLowerCase().includes(searchLower) ||
            s.region.toLowerCase().includes(searchLower) ||
            s.governorate.toLowerCase().includes(searchLower) ||
            (s.address && s.address.toLowerCase().includes(searchLower))
          );
        }

        if (filters.status && filters.status.length > 0) {
          filtered = filtered.filter(s => filters.status!.includes(s.status));
        }

        if (filters.paymentHandlingType) {
          filtered = filtered.filter(s => (s as any).paymentHandlingType === filters.paymentHandlingType);
        }

        if (filters.areaId) {
          filtered = filtered.filter(s => s.region === filters.areaId || s.governorate === filters.areaId);
        }

        if (filters.fromDate) {
          const from = new Date(filters.fromDate);
          filtered = filtered.filter(s => new Date(s.createdDate) >= from);
        }
        if (filters.toDate) {
          const to = new Date(filters.toDate);
          to.setHours(23, 59, 59, 999);
          filtered = filtered.filter(s => new Date(s.createdDate) <= to);
        }

        const total = filtered.length;
        const start = (filters.page - 1) * filters.pageSize;
        const data = filtered.slice(start, start + filters.pageSize);

        return { data, total };
      }),
      tap({
        next: (res) => {
          this.assignedOrdersSubject.next(res.data);
          this.totalOrdersCountSubject.next(res.total);
        },
        error: (err) => {
          this.errorSubject.next(err.message || 'خطأ في تحميل الشحنات');
          this.toastService.show(err.message || 'خطأ في تحميل الشحنات', 'danger');
        }
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  loadOrderDetails(id: string) {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return of(null).pipe(
      delay(200),
      map(() => {
        const order = this.staticShipments.find(s => s.id === id);
        if (!order) {
          throw new Error('الشحنة المطلوبة غير موجودة');
        }
        if (order.courierId !== this.currentCourierId) {
          throw new Error('أمن النظام: لا تملك صلاحية عرض هذا الطلب المخصص لمندوب آخر');
        }
        return order;
      }),
      tap({
        next: (order) => this.currentOrderSubject.next(order),
        error: (err) => {
          this.errorSubject.next(err.message || 'خطأ في تحميل تفاصيل الشحنة');
          this.toastService.show(err.message || 'خطأ في تحميل تفاصيل الشحنة', 'danger');
        }
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  loadDashboard() {
    this.loadingSubject.next(true);
    return of(null).pipe(
      delay(200),
      map(() => {
        const myShipments = this.staticShipments.filter(s => s.courierId === this.currentCourierId);
        
        const todayAssigned = myShipments.filter(s => 
          s.status !== ShipmentStatus.Delivered && 
          s.status !== ShipmentStatus.Returned && 
          s.status !== ShipmentStatus.Cancelled
        ).length;

        const deliveredCount = myShipments.filter(s => s.status === ShipmentStatus.Delivered).length;
        const totalCompleted = myShipments.filter(s => 
          s.status === ShipmentStatus.Delivered || 
          s.status === ShipmentStatus.Returned || 
          s.status === ShipmentStatus.PartiallyDelivered
        ).length;
        
        const deliverySuccessRate = totalCompleted > 0 ? Math.round((deliveredCount / totalCompleted) * 100) : 0;

        const postponedCount = myShipments.filter(s => s.status === ShipmentStatus.Delayed).length;
        const returnedCount = myShipments.filter(s => s.status === ShipmentStatus.Returned).length;
        
        const failedCount = myShipments.filter(s => 
          s.status === ShipmentStatus.Cancelled || 
          s.status === ShipmentStatus.ReturnedInWarehouse
        ).length;

        const cashCollected = myShipments
          .filter(s => s.status === ShipmentStatus.Delivered && (s as any).paymentHandlingType === 'Cash')
          .reduce((sum, s) => sum + (s.codAmount || 0), 0);

        const commission = deliveredCount * 15;

        const debt = cashCollected - this.ledgerEntries
          .filter(e => e.type === 'settlement')
          .reduce((sum, e) => sum + Math.abs(e.amount), 0);

        return {
          todayAssigned,
          deliveredCount,
          deliverySuccessRate,
          postponedCount,
          returnedCount,
          failedCount,
          cashCollected,
          cashPendingHandover: Math.max(0, debt),
          transferredToSender: this.directTransfersToSender,
          transferredToOffice: this.directTransfersToOffice,
          commission,
          debt: Math.max(0, debt),
          lastClosingSummary: 'تم تسوية الحساب جزئياً أمس بقيمة 3,000 ج.م'
        };
      }),
      tap({
        next: (kpis) => this.dashboardKPIsSubject.next(kpis),
        error: () => this.toastService.show('خطأ في تحميل لوحة البيانات', 'danger')
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  loadLedger() {
    this.loadingSubject.next(true);
    return of(this.ledgerEntries).pipe(
      delay(200),
      tap({
        next: (entries) => this.ledgerEntriesSubject.next(entries),
        error: () => this.toastService.show('خطأ في تحميل سجل الحسابات', 'danger')
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  loadWorkReport(filters: any) {
    this.loadingSubject.next(true);
    return of(null).pipe(
      delay(300),
      map(() => {
        let filtered = this.staticShipments.filter(s => s.courierId === this.currentCourierId);

        if (filters.fromDate) {
          const from = new Date(filters.fromDate);
          filtered = filtered.filter(s => new Date(s.createdDate) >= from);
        }
        if (filters.toDate) {
          const to = new Date(filters.toDate);
          to.setHours(23, 59, 59, 999);
          filtered = filtered.filter(s => new Date(s.createdDate) <= to);
        }
        if (filters.status && filters.status.length > 0) {
          filtered = filtered.filter(s => filters.status.includes(s.status));
        }
        if (filters.paymentHandlingType) {
          filtered = filtered.filter(s => (s as any).paymentHandlingType === filters.paymentHandlingType);
        }

        const delivered = filtered.filter(s => s.status === ShipmentStatus.Delivered).length;
        const returned = filtered.filter(s => s.status === ShipmentStatus.Returned).length;
        const postponed = filtered.filter(s => s.status === ShipmentStatus.Delayed).length;
        const failed = filtered.filter(s => 
          s.status === ShipmentStatus.Cancelled || 
          s.status === ShipmentStatus.ReturnedInWarehouse
        ).length;

        const cashCollected = filtered
          .filter(s => s.status === ShipmentStatus.Delivered && (s as any).paymentHandlingType === 'Cash')
          .reduce((sum, s) => sum + (s.codAmount || 0), 0);

        const transfers = filtered
          .filter(s => s.status === ShipmentStatus.Delivered && 
            ((s as any).paymentHandlingType === 'TransferToSenderCustomerBrand' || 
             (s as any).paymentHandlingType === 'TransferToShippingOffice')
          )
          .reduce((sum, s) => sum + (s.codAmount || 0), 0);

        const shippingFees = filtered.reduce((sum, s) => sum + (s.shippingFee || 0), 0);
        const commission = delivered * 15;
        const debt = Math.max(0, cashCollected - 3000);

        return {
          data: filtered,
          totals: {
            delivered,
            returned,
            postponed,
            failed,
            cashCollected,
            transfers,
            shippingFees,
            commission,
            debt
          }
        };
      }),
      tap({
        next: (res) => {
          this.reportOrdersSubject.next(res.data);
          this.reportTotalsSubject.next(res.totals);
        },
        error: () => this.toastService.show('خطأ في تحميل التقارير', 'danger')
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  changeOrderStatus(
    id: string, 
    status: ShipmentStatus, 
    notes: string, 
    location?: string, 
    nextAttemptDate?: string
  ): Observable<boolean> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return of(null).pipe(
      delay(300),
      map(() => {
        const order = this.staticShipments.find(s => s.id === id);
        if (!order) {
          throw new Error('الشحنة غير موجودة');
        }

        let detailedNotes = notes;
        if (location) {
          detailedNotes += ` (الموقع: ${location})`;
        }
        if (nextAttemptDate && status === ShipmentStatus.Delayed) {
          detailedNotes += ` - موعد المحاولة القادمة: ${nextAttemptDate}`;
          (order as any).nextAttemptDate = nextAttemptDate;
        }

        order.status = status;
        order.timeline.push({
          status: status,
          notes: detailedNotes,
          timestamp: new Date(),
          user: this.currentCourierName,
          role: UserRole.Courier
        });

        return true;
      }),
      tap({
        next: () => {
          this.toastService.show('تم تحديث حالة الشحنة بنجاح', 'success');
          this.refreshAll(id);
        },
        error: (err) => {
          this.errorSubject.next(err.message || 'خطأ في تحديث الحالة');
          this.toastService.show(err.message || 'خطأ في تحديث الحالة', 'danger');
        }
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  submitPayment(id: string, payment: CourierPaymentRequest): Observable<boolean> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return of(null).pipe(
      delay(300),
      map(() => {
        const order = this.staticShipments.find(s => s.id === id);
        if (!order) {
          throw new Error('الشحنة غير موجودة');
        }

        (order as any).paymentHandlingType = payment.paymentHandlingType;
        (order as any).collectedAmount = payment.collectedAmount;
        (order as any).shippingFeeCollected = payment.shippingFeeCollected;
        (order as any).directTransferAmount = payment.directTransferAmount;
        (order as any).transferReference = payment.transferReference;
        (order as any).paymentProofAttachmentId = payment.paymentProofAttachmentId;

        if (payment.paymentHandlingType === 'TransferToSenderCustomerBrand') {
          this.directTransfersToSender += payment.directTransferAmount || 0;
        } else if (payment.paymentHandlingType === 'TransferToShippingOffice') {
          this.directTransfersToOffice += payment.directTransferAmount || 0;
        }

        let description = '';
        let amount = 0;
        
        if (payment.paymentHandlingType === 'Cash') {
          description = `تحصيل كاش شحنة ${id}`;
          amount = payment.collectedAmount || order.codAmount;
          order.paymentStatus = PaymentStatus.Collected;
        } else if (payment.paymentHandlingType === 'TransferToSenderCustomerBrand') {
          description = `تحويل مباشر للراسل شحنة ${id}`;
          amount = payment.directTransferAmount || order.codAmount;
          order.paymentStatus = PaymentStatus.Collected;
        } else {
          description = `تحويل لمكتب الشحن شحنة ${id}`;
          amount = payment.directTransferAmount || order.codAmount;
          order.paymentStatus = PaymentStatus.Collected;
        }

        this.ledgerEntries.unshift({
          id: `TX${100 + this.ledgerEntries.length + 1}`,
          date: new Date(),
          description,
          amount,
          type: payment.paymentHandlingType === 'Cash' ? 'cash' : 'transfer',
          referenceId: id
        });

        this.ledgerEntries.unshift({
          id: `TX${100 + this.ledgerEntries.length + 1}`,
          date: new Date(),
          description: `عمولة توصيل شحنة ${id}`,
          amount: 15,
          type: 'commission',
          referenceId: id
        });

        const timelineNotes = `تم تحديد طريقة السداد: ${
          payment.paymentHandlingType === 'Cash' ? 'دفع كاش' :
          payment.paymentHandlingType === 'TransferToSenderCustomerBrand' ? 'تحويل مباشر للراسل' : 'تحويل لمكتب الشحن'
        }. القيمة: ${amount} ج.م. ${payment.note ? 'ملاحظة: ' + payment.note : ''}`;
        
        order.timeline.push({
          status: order.status,
          notes: timelineNotes,
          timestamp: new Date(),
          user: this.currentCourierName,
          role: UserRole.Courier
        });

        return true;
      }),
      tap({
        next: () => {
          this.toastService.show('تم حفظ طريقة التحصيل المالي بنجاح', 'success');
          this.refreshAll(id);
        },
        error: (err) => {
          this.errorSubject.next(err.message || 'خطأ في حفظ عملية السداد');
          this.toastService.show(err.message || 'خطأ في حفظ عملية السداد', 'danger');
        }
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  submitNote(id: string, noteText: string): Observable<boolean> {
    this.loadingSubject.next(true);

    return of(null).pipe(
      delay(200),
      map(() => {
        const order = this.staticShipments.find(s => s.id === id);
        if (!order) {
          throw new Error('الشحنة غير موجودة');
        }

        order.timeline.push({
          status: order.status,
          notes: `ملاحظة المندوب: ${noteText}`,
          timestamp: new Date(),
          user: this.currentCourierName,
          role: UserRole.Courier
        });

        return true;
      }),
      tap({
        next: () => {
          this.toastService.show('تمت إضافة الملاحظة بنجاح', 'success');
          this.refreshAll(id);
        },
        error: () => this.toastService.show('حدث خطأ أثناء إضافة الملاحظة', 'danger')
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  submitAttachment(id: string, file: File, category: string, note?: string): Observable<boolean> {
    this.loadingSubject.next(true);

    return of(null).pipe(
      delay(200),
      map(() => {
        const order = this.staticShipments.find(s => s.id === id);
        if (!order) {
          throw new Error('الشحنة غير موجودة');
        }

        if (!(order as any).attachments) {
          (order as any).attachments = [];
        }
        
        (order as any).attachments.push({
          name: file.name,
          category,
          date: new Date(),
          note
        });

        order.timeline.push({
          status: order.status,
          notes: `تم إرفاق صورة (${category})${note ? ': ' + note : ''}`,
          timestamp: new Date(),
          user: this.currentCourierName,
          role: UserRole.Courier
        });

        return true;
      }),
      tap({
        next: () => {
          this.toastService.show('تم رفع المرفق بنجاح وإدراجه في السجل', 'success');
          this.refreshAll(id);
        },
        error: () => this.toastService.show('فشل رفع الملف المرفق', 'danger')
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  scanWaybill(barcode: string): Observable<Shipment> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    return of(null).pipe(
      delay(300),
      map(() => {
        const order = this.staticShipments.find(s => s.id.toLowerCase() === barcode.toLowerCase().trim());
        if (!order) {
          throw new Error('رقم البوليصة غير موجود بالنظام. يرجى التأكد وإعادة المحاولة.');
        }

        if (order.courierId !== this.currentCourierId) {
          throw new Error('تنبيه أمني: هذه الشحنة ليست معينة لحسابك. يمنع النظام استعراض تفاصيلها لأسباب تتعلق بالخصوصية.');
        }

        return order;
      }),
      tap({
        next: (order) => this.toastService.show(`تم العثور على الشحنة ${order.id}`, 'success'),
        error: (err) => {
          this.errorSubject.next(err.message);
          this.toastService.show(err.message || 'فشل البحث عن الشحنة', 'danger');
        }
      }),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  private refreshAll(currentOrderId?: string) {
    if (currentOrderId) {
      const order = this.staticShipments.find(s => s.id === currentOrderId);
      if (order) {
        this.currentOrderSubject.next(order);
      }
    }
    this.loadDashboard().subscribe();
    this.loadLedger().subscribe();
  }
}
