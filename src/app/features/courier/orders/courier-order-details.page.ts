import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { CourierStore } from '../courier.store';
import { Shipment, ShipmentStatus, PaymentStatus, UserRole } from '../../../core/models';
import { Subscription } from 'rxjs';
import { CourierOrderActionDialogComponent } from './courier-order-action-dialog.component';

@Component({
  selector: 'app-courier-order-details',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    CourierOrderActionDialogComponent
  ],
  templateUrl: './courier-order-details.page.html',
  styleUrl: './courier-order-details.page.scss'
})
export class CourierOrderDetailsPage implements OnInit, OnDestroy {
  order: Shipment | null = null;
  private sub = new Subscription();
  statuses = ShipmentStatus;

  // Modal triggers
  showStatusModal = false;

  // Note log state
  newNoteText = '';

  // Attachments form state
  attachCategory = '';
  selectedFile: File | null = null;
  attachNote = '';
  isUploading = false;

  constructor(
    private store: CourierStore,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.store.loadOrderDetails(id).subscribe({
          error: () => this.router.navigate(['/courier/orders'])
        });
      }
    });

    this.sub.add(
      this.store.currentOrder$.subscribe(o => this.order = o)
    );
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getReceiverPhoneSecond(): string {
    return (this.order as any)?.receiverPhoneSecond || '';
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

  getPaymentMethodLabel(): string {
    if (!this.order) return 'غير محدد';
    const type = (this.order as any).paymentHandlingType;
    if (type === 'Cash') return 'دفع نقدي (كاش)';
    if (type === 'TransferToSenderCustomerBrand') return 'تحويل مباشر للراسل';
    if (type === 'TransferToShippingOffice') return 'تحويل لمكتب الشحن';
    return 'غير محدد بعد';
  }

  isActionDisabled(): boolean {
    if (!this.order) return true;
    return (
      this.order.status === ShipmentStatus.Delivered ||
      this.order.status === ShipmentStatus.Returned ||
      this.order.status === ShipmentStatus.ReturnedToSender ||
      this.order.status === ShipmentStatus.Cancelled
    );
  }

  isPaymentDisabled(): boolean {
    if (!this.order) return true;
    const statusAllows = this.order.status === ShipmentStatus.Delivered || this.order.status === ShipmentStatus.PartiallyDelivered;
    const paymentPending = this.order.paymentStatus === PaymentStatus.Pending;
    return !statusAllows || !paymentPending;
  }

  // Action Dialog hooks
  openStatusDialog() {
    this.showStatusModal = true;
  }

  closeStatusDialog() {
    this.showStatusModal = false;
  }

  onStatusConfirm(event: { status: ShipmentStatus; notes: string; nextAttemptDate?: string; photo?: File; payment?: any }) {
    if (this.order) {
      const orderId = this.order.id;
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
            });
          } else {
            this.closeStatusDialog();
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

  // Add Note Hook
  onAddNote() {
    if (this.order && this.newNoteText.trim()) {
      this.store.submitNote(this.order.id, this.newNoteText.trim()).subscribe(() => {
        this.newNoteText = '';
      });
    }
  }

  // Attachments Hooks
  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onUploadAttachment() {
    if (this.order && this.selectedFile && this.attachCategory) {
      this.isUploading = true;
      this.store.submitAttachment(
        this.order.id, 
        this.selectedFile, 
        this.attachCategory, 
        this.attachNote || undefined
      ).subscribe({
        next: () => {
          this.isUploading = false;
          this.selectedFile = null;
          this.attachCategory = '';
          this.attachNote = '';
        },
        error: () => this.isUploading = false
      });
    }
  }

  getAttachments(): any[] {
    return (this.order as any)?.attachments || [];
  }
}
