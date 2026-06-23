import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { CourierStore } from '../courier.store';
import { Shipment, ShipmentStatus, PaymentStatus } from '../../../core/models';
import { CourierOrderFilter, CourierPaymentHandlingType } from '../courier.models';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CourierOrderActionDialogComponent } from './courier-order-action-dialog.component';

@Component({
  selector: 'app-courier-orders',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    CourierOrderActionDialogComponent
  ],
  templateUrl: './courier-orders.page.html',
  styleUrl: './courier-orders.page.scss'
})
export class CourierOrdersPage implements OnInit, OnDestroy {
  orders: Shipment[] = [];
  totalCount = 0;
  currentPage = 1;
  pageSize = 10;
  
  // Local Filter state
  searchQuery = '';
  selectedStatus = '';
  selectedArea = '';
  selectedPaymentType = '';

  private searchSubject = new Subject<string>();
  private sub = new Subscription();

  statuses = ShipmentStatus;
  
  // Modals state
  showStatusModal = false;
  selectedOrder: Shipment | null = null;

  constructor(
    public store: CourierStore,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Sync queries from active URL parameters
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.selectedStatus = params['status'] || '';
      this.selectedArea = params['area'] || '';
      this.selectedPaymentType = params['paymentType'] || '';
      this.currentPage = +params['page'] || 1;
      
      this.loadOrders();
    });

    // Debounce search input
    this.sub.add(
      this.searchSubject.pipe(
        debounceTime(350),
        distinctUntilChanged()
      ).subscribe(() => {
        this.currentPage = 1;
        this.updateQueryParams();
      })
    );

    // Subscribe to store updates
    this.sub.add(
      this.store.assignedOrders$.subscribe(list => this.orders = list)
    );
    this.sub.add(
      this.store.totalOrdersCount$.subscribe(count => this.totalCount = count)
    );
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  loadOrders() {
    const filters: CourierOrderFilter = {
      search: this.searchQuery,
      status: this.selectedStatus ? [this.selectedStatus] : undefined,
      areaId: this.selectedArea || undefined,
      paymentHandlingType: this.selectedPaymentType ? this.selectedPaymentType as CourierPaymentHandlingType : undefined,
      page: this.currentPage,
      pageSize: this.pageSize
    };
    this.store.loadAssignedOrders(filters).subscribe();
  }

  onSearchInput() {
    this.searchSubject.next(this.searchQuery);
  }

  onFilterChange() {
    this.currentPage = 1;
    this.updateQueryParams();
  }

  setPage(page: number) {
    this.currentPage = page;
    this.updateQueryParams();
  }

  updateQueryParams() {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.searchQuery || null,
        status: this.selectedStatus || null,
        area: this.selectedArea || null,
        paymentType: this.selectedPaymentType || null,
        page: this.currentPage > 1 ? this.currentPage : null
      },
      queryParamsHandling: 'merge'
    });
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  getPagesArray(): number[] {
    const total = this.totalPages();
    const arr = [];
    for(let i = 1; i <= total; i++) arr.push(i);
    return arr;
  }

  getBadgeClass(status: ShipmentStatus): string {
    const map: Record<ShipmentStatus, string> = {
      [ShipmentStatus.Pending]: 'badge-wait',
      [ShipmentStatus.Accepted]: 'badge-accepted',
      [ShipmentStatus.Printed]: 'badge-printed',
      [ShipmentStatus.InWarehouse]: 'badge-warehouse',
      [ShipmentStatus.Distributed]: 'badge-distributed',
      [ShipmentStatus.OutForDelivery]: 'badge-delivery',
      [ShipmentStatus.Delivered]: 'badge-delivered',
      [ShipmentStatus.PartiallyDelivered]: 'badge-partial',
      [ShipmentStatus.Delayed]: 'badge-delayed',
      [ShipmentStatus.Returned]: 'badge-returned',
      [ShipmentStatus.ReturnedInWarehouse]: 'badge-returned',
      [ShipmentStatus.ReturnedToSender]: 'badge-returned',
      [ShipmentStatus.Cancelled]: 'badge-cancelled',
    };
    return map[status] || 'badge-wait';
  }

  getPaymentLabel(order: Shipment): string {
    const type = (order as any).paymentHandlingType;
    if (type === 'Cash') return 'كاش (' + order.codAmount + ' ج.م)';
    if (type === 'TransferToSenderCustomerBrand') return 'حول للعميل (' + order.codAmount + ' ج.م)';
    if (type === 'TransferToShippingOffice') return 'حول للمكتب (' + order.codAmount + ' ج.م)';
    return 'غير محدد';
  }

  isActionDisabled(order: Shipment): boolean {
    // Action is disabled if status is final
    return (
      order.status === ShipmentStatus.Delivered ||
      order.status === ShipmentStatus.Returned ||
      order.status === ShipmentStatus.ReturnedToSender ||
      order.status === ShipmentStatus.Cancelled
    );
  }

  isPaymentDisabled(order: Shipment): boolean {
    // Can only register payment if status is Delivered or Partially Delivered and payment is pending
    const statusAllows = order.status === ShipmentStatus.Delivered || order.status === ShipmentStatus.PartiallyDelivered;
    const paymentPending = order.paymentStatus === 'انتظار';
    return !statusAllows || !paymentPending;
  }

  // Action Dialog hooks
  openStatusDialog(order: Shipment) {
    this.selectedOrder = order;
    this.showStatusModal = true;
  }

  closeStatusDialog() {
    this.showStatusModal = false;
    this.selectedOrder = null;
  }

  onStatusConfirm(event: { status: ShipmentStatus; notes: string; nextAttemptDate?: string; photo?: File; payment?: any }) {
    if (this.selectedOrder) {
      const orderId = this.selectedOrder.id;
      this.store.changeOrderStatus(
        orderId, 
        event.status, 
        event.notes, 
        undefined, 
        event.nextAttemptDate
      ).subscribe(() => {
        const handlePhotoAndClose = () => {
          if (event.photo) {
            const category = event.status === ShipmentStatus.Returned ? 'شحنة مرتجعة' :
                             event.status === ShipmentStatus.Cancelled ? 'شحنة ملغاة' : 'إثبات تسليم';
            this.store.submitAttachment(
              orderId,
              event.photo,
              category,
              'تم الرفع تلقائياً أثناء مرحلة تحديث الحالة والتحصيل'
            ).subscribe(() => {
              this.closeStatusDialog();
              this.loadOrders();
            });
          } else {
            this.closeStatusDialog();
            this.loadOrders();
          }
        };

        if (event.payment) {
          this.store.submitPayment(orderId, event.payment).subscribe(() => {
            handlePhotoAndClose();
          });
        } else {
          handlePhotoAndClose();
        }
      });
    }
  }
}
