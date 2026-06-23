import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShipmentStatus } from '../../../core/models';
import { CourierPaymentHandlingType, CourierPaymentRequest } from '../courier.models';

@Component({
  selector: 'app-courier-order-action-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="onClose()">
      <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="modal-header">
          <h3>اتخاذ إجراء وتحديث الحالة ({{ orderId }})</h3>
          <button class="close-btn" (click)="onClose()">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Form -->
        <form (ngSubmit)="onSubmit()" #actionForm="ngForm" class="modal-body">
          <div class="info-alert">
            <span class="material-symbols-outlined icon">info</span>
            <div>الحالة الحالية للشحنة: <strong>{{ currentStatus }}</strong></div>
          </div>

          <!-- Select New Status -->
          <div class="form-group">
            <label for="newStatus">الحالة الجديدة *</label>
            <select 
              id="newStatus" 
              name="newStatus" 
              [(ngModel)]="selectedStatus" 
              class="form-control" 
              required
              (change)="onStatusChange()"
            >
              <option value="" disabled>اختر الحالة الجديدة...</option>
              <option [value]="statuses.Delivered">تم التسليم بالكامل</option>
              <option [value]="statuses.PartiallyDelivered">تسليم جزئي</option>
              <option [value]="statuses.Delayed">تأجيل الشحنة (موعد آخر)</option>
              <option [value]="statuses.Returned">مرتجع كامل / رفض الاستلام</option>
              <option [value]="statuses.Cancelled">ملغي</option>
            </select>
          </div>

          <!-- Exception Reason (For Returned, Partially Delivered, Postponed, Cancelled) -->
          <div class="form-group" *ngIf="isReasonRequired()">
            <label for="reason">سبب الإجراء *</label>
            <select 
              id="reason" 
              name="reason" 
              [(ngModel)]="reason" 
              class="form-control" 
              required
            >
              <option value="" disabled>اختر السبب...</option>
              <option *ngFor="let r of getReasonsList()" [value]="r">{{ r }}</option>
            </select>
          </div>

          <!-- Next Attempt Date (Only for Postponed/Delayed) -->
          <div class="form-group" *ngIf="selectedStatus === statuses.Delayed">
            <label for="nextAttemptDate">تاريخ المحاولة القادمة *</label>
            <input 
              type="date" 
              id="nextAttemptDate" 
              name="nextAttemptDate" 
              [(ngModel)]="nextAttemptDate" 
              class="form-control" 
              required
              [min]="today"
            />
          </div>

          <!-- Payment collection fields (Only when Delivered or Partially Delivered) -->
          <div *ngIf="selectedStatus === statuses.Delivered || selectedStatus === statuses.PartiallyDelivered" class="payment-section animate-slide-up">
            <h4 class="payment-header">بيانات التحصيل المالي والسداد *</h4>
            
            <!-- Select Payment Option -->
            <div class="form-group">
              <label class="font-bold text-base mb-2">طريقة التحصيل / السداد *</label>
              <div class="payment-tabs">
                <label class="payment-tab" [class.active]="paymentType === 'Cash'">
                  <input 
                    type="radio" 
                    name="paymentType" 
                    value="Cash" 
                    [(ngModel)]="paymentType"
                  />
                  <span class="material-symbols-outlined icon">payments</span>
                  <span>دفع كاش</span>
                </label>

                <label class="payment-tab" [class.active]="paymentType === 'TransferToSenderCustomerBrand'">
                  <input 
                    type="radio" 
                    name="paymentType" 
                    value="TransferToSenderCustomerBrand" 
                    [(ngModel)]="paymentType"
                  />
                  <span class="material-symbols-outlined icon">account_balance</span>
                  <span>تحويل مباشر للراسل</span>
                </label>

                <label class="payment-tab" [class.active]="paymentType === 'TransferToShippingOffice'">
                  <input 
                    type="radio" 
                    name="paymentType" 
                    value="TransferToShippingOffice" 
                    [(ngModel)]="paymentType"
                  />
                  <span class="material-symbols-outlined icon">domain</span>
                  <span>تحويل لمكتب الشحن</span>
                </label>
              </div>
            </div>

            <!-- Dynamic Explanation Box -->
            <div class="explanation-box" [ngClass]="paymentType">
              <span class="material-symbols-outlined icon">info</span>
              <div class="explanation-text">
                <p *ngIf="paymentType === 'Cash'" class="text-xs">
                  <strong>الشرح المالي:</strong> المندوب مسؤول مسؤولية تامة عن المبلغ النقدي المستلم من العميل (العهدة). يجب تسليم هذا المبلغ يدوياً أو إيداعه في حساب شركة الشحن لاحقاً لتسوية العهدة وصرف عمولتك.
                </p>
                <p *ngIf="paymentType === 'TransferToSenderCustomerBrand'" class="text-xs">
                  <strong>الشرح المالي:</strong> قام المستلم بتحويل قيمة الشحنة مباشرةً إلى حساب التاجر/الراسل (عن طريق إنستاباي أو المحفظة). لا يتحمل المندوب أو شركة الشحن عهدة مالية هنا، ويتم خصم رسوم الشحن فقط من حساب التاجر. عمولة التوصيل مستحقة لك.
                </p>
                <p *ngIf="paymentType === 'TransferToShippingOffice'" class="text-xs">
                  <strong>الشرح المالي:</strong> قام المستلم بالتحويل الإلكتروني المباشر لحساب شركة الشحن (إنستاباي أو البنك). المندوب لا يحمل كاش لهذه الشحنة، ويصبح مكتب الشحن هو المسؤول عن سداد قيمة البضاعة للراسل. عمولتك مستحقة بالكامل.
                </p>
              </div>
            </div>

            <!-- Fields for Cash Option -->
            <div *ngIf="paymentType === 'Cash'" class="flex-column gap-3 animate-fade mt-2">
              <div class="form-grid">
                <div class="form-group">
                  <label for="collectedAmount">المبلغ المحصل الفعلي (COD) *</label>
                  <input 
                    type="number" 
                    id="collectedAmount" 
                    name="collectedAmount" 
                    [(ngModel)]="collectedAmount" 
                    class="form-control" 
                    min="0"
                  />
                </div>
                <div class="form-group">
                  <label for="shippingFeeCollected">قيمة الشحن المحصلة *</label>
                  <input 
                    type="number" 
                    id="shippingFeeCollected" 
                    name="shippingFeeCollected" 
                    [(ngModel)]="shippingFeeCollected" 
                    class="form-control" 
                    min="0"
                  />
                </div>
              </div>

              <div class="form-group checkbox-group mt-2">
                <label class="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="receiverConfirm" 
                    [(ngModel)]="receiverConfirm"
                  />
                  <span>أؤكد استلام المبلغ المذكور يدوياً من المستلم وتوقيعه على كشف الاستلام. *</span>
                </label>
              </div>
            </div>

            <!-- Fields for Direct Transfer to Customer/Brand -->
            <div *ngIf="paymentType === 'TransferToSenderCustomerBrand'" class="flex-column gap-3 animate-fade mt-2">
              <div class="form-grid">
                <div class="form-group">
                  <label for="transferDestCustomer">الجهة المستلمة (محفظة / بنك العميل) *</label>
                  <select 
                    id="transferDestCustomer" 
                    name="transferDestCustomer" 
                    [(ngModel)]="transferDestination" 
                    class="form-control"
                  >
                    <option value="">اختر حساب العميل...</option>
                    <option value="instapay">InstaPay (إنستاباي التاجر)</option>
                    <option value="vodafone">Vodafone Cash (محفظة التاجر)</option>
                    <option value="bank">البنك الأهلي / بنك مصر (حساب التاجر)</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="transferAmountCust">مبلغ التحويل المباشر *</label>
                  <input 
                    type="number" 
                    id="transferAmountCust" 
                    name="transferAmount" 
                    [(ngModel)]="transferAmount" 
                    class="form-control" 
                    min="1"
                  />
                </div>
              </div>

              <div class="form-group mt-2">
                <label for="transferRefCust">الرقم المرجعي للتحويل / رقم المعاملة *</label>
                <input 
                  type="text" 
                  id="transferRefCust" 
                  name="transferReference" 
                  [(ngModel)]="transferReference" 
                  class="form-control" 
                  placeholder="أدخل رقم العملية أو الرقم المرجعي..." 
                />
              </div>
            </div>

            <!-- Fields for Transfer to Shipping Office -->
            <div *ngIf="paymentType === 'TransferToShippingOffice'" class="flex-column gap-3 animate-fade mt-2">
              <div class="form-grid">
                <div class="form-group">
                  <label for="transferDestOffice">حساب مكتب الشحن المستلم *</label>
                  <select 
                    id="transferDestOffice" 
                    name="transferDestOffice" 
                    [(ngModel)]="transferDestination" 
                    class="form-control"
                  >
                    <option value="">اختر حساب المكتب...</option>
                    <option value="office_instapay">InstaPay (إنستاباي إكسبريس)</option>
                    <option value="office_bank">حساب بنك مصر (الشركة)</option>
                    <option value="office_wallet">المحفظة الذكية للشركة</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="transferAmountOffice">مبلغ التحويل المستلم *</label>
                  <input 
                    type="number" 
                    id="transferAmountOffice" 
                    name="transferAmount" 
                    [(ngModel)]="transferAmount" 
                    class="form-control" 
                    min="1"
                  />
                </div>
              </div>

              <div class="form-group mt-2">
                <label for="transferRefOffice">رقم العملية / المرجع الإلكتروني *</label>
                <input 
                  type="text" 
                  id="transferRefOffice" 
                  name="transferReference" 
                  [(ngModel)]="transferReference" 
                  class="form-control" 
                  placeholder="رقم معاملة التحويل البنكي..." 
                />
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div class="form-group">
            <label for="notes">ملاحظات إضافية</label>
            <textarea 
              id="notes" 
              name="notes" 
              [(ngModel)]="notes" 
              class="form-control" 
              placeholder="اكتب أي تفاصيل أخرى هنا..."
            ></textarea>
          </div>

          <!-- Photo Attachment section (Visible when Delivered, Partially Delivered, or Returned) -->
          <div class="form-group animate-slide-up" *ngIf="selectedStatus === statuses.Delivered || selectedStatus === statuses.PartiallyDelivered || selectedStatus === statuses.Returned">
            <label>صورة إثبات التحصيل أو الارتجاع {{ isProofPhotoRequired() ? '*' : '(اختياري)' }}</label>
            <div class="photo-upload-box">
              <div class="photo-actions">
                <button 
                  type="button" 
                  class="btn btn-secondary flex-1 flex-gap-2" 
                  (click)="triggerCameraSimulation()"
                  [class.captured]="capturedPhoto"
                >
                  <span class="material-symbols-outlined">
                    {{ capturedPhoto ? 'check_circle' : 'photo_camera' }}
                  </span>
                  <span>{{ capturedPhoto ? 'تم التقاط الصورة' : 'التقاط صورة الكاميرا' }}</span>
                </button>
                
                <label class="btn btn-secondary flex-1 flex-gap-2 upload-label">
                  <span class="material-symbols-outlined">upload</span>
                  <span>{{ selectedFileName || 'رفع من الجهاز' }}</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    (change)="onFileSelected($event)" 
                    style="display: none;" 
                  />
                </label>
              </div>

              <!-- Live camera simulation box -->
              <div class="camera-simulation animate-slide-up" *ngIf="cameraActive">
                <div class="camera-sim-view">
                  <div class="camera-overlay"></div>
                  <div class="camera-content">
                    <span class="material-symbols-outlined animate-pulse text-primary">videocam</span>
                    <p class="text-xs font-bold">شاشة محاكاة الكاميرا النشطة</p>
                    <p class="text-xxs text-muted">اضغط التقاط أدناه لحفظ لقطة الإثبات</p>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm capture-btn" (click)="captureCameraPhoto()">
                    <span class="material-symbols-outlined">camera</span>
                    <span>التقاط لقطة</span>
                  </button>
                </div>
              </div>

              <!-- Preview of the selected/captured image -->
              <div class="photo-preview mt-2 animate-slide-up" *ngIf="capturedPhoto || selectedFileName">
                <div class="preview-thumbnail">
                  <span class="material-symbols-outlined img-icon">image</span>
                  <div class="preview-text">
                    <span class="text-xs font-bold text-success">{{ capturedPhoto ? 'صورة تم التقاطها بالكاميرا' : selectedFileName }}</span>
                    <span class="text-xs text-muted">{{ capturedPhoto ? 'جاهز للإرسال كإثبات' : 'ملف مرفق جاهز' }}</span>
                  </div>
                  <button type="button" class="remove-btn" (click)="clearPhoto()" title="حذف الصورة">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Warning text -->
          <div class="warning-box" *ngIf="selectedStatus">
            <span class="material-symbols-outlined icon">warning</span>
            <span>تنبيه: لا يمكن التراجع عن هذا الإجراء بمجرد تأكيده وإرساله إلى خادم النظام.</span>
          </div>

          <!-- Footer Buttons -->
          <div class="modal-footer">
            <button 
              type="submit" 
              class="btn btn-primary" 
              [disabled]="isFormInvalid(actionForm) || isSubmitting"
            >
              <span *ngIf="!isSubmitting">تأكيد وتحديث الحالة</span>
              <span *ngIf="isSubmitting" class="flex-gap-2">
                <span class="spinner"></span>
                جاري الإرسال...
              </span>
            </button>
            <button 
              type="button" 
              class="btn btn-secondary" 
              (click)="onClose()" 
              [disabled]="isSubmitting"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      direction: rtl;
    }

    .modal-card {
      background-color: var(--bg-card);
      border-radius: var(--radius-lg);
      width: 100%;
      max-width: 540px;
      box-shadow: var(--shadow-lg);
      border: 1px solid var(--border);
      overflow: hidden;
    }

    .modal-header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;

      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
        color: var(--text-title);
      }

      .close-btn {
        background: transparent;
        border: none;
        cursor: pointer;
        color: var(--text-muted);
        &:hover {
          color: var(--text-title);
        }
      }
    }

    .modal-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-height: calc(100vh - 120px);
      overflow-y: auto;
    }

    .info-alert {
      background-color: var(--brand-light);
      border: 1px solid rgba(37, 99, 235, 0.2);
      border-radius: var(--radius-md);
      padding: 10px 14px;
      color: var(--brand);
      font-size: 13.5px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .payment-section {
      background-color: #f8fafc;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .payment-header {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-title);
      margin: 0 0 6px 0;
      border-bottom: 2px solid var(--brand);
      padding-bottom: 6px;
      width: fit-content;
    }

    .payment-tabs {
      display: flex;
      background-color: #e2e8f0;
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      gap: 4px;
      width: 100%;

      .payment-tab {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 4px;
        border-radius: var(--radius-sm);
        cursor: pointer;
        transition: var(--transition);
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        text-align: center;

        input[type="radio"] {
          display: none;
        }

        .icon {
          font-size: 20px;
        }

        &:hover {
          background-color: rgba(37, 99, 235, 0.05);
          color: var(--brand);
        }

        &.active {
          background-color: var(--bg-card);
          color: var(--brand);
          box-shadow: var(--shadow-sm);
          border: 1px solid rgba(37, 99, 235, 0.1);
        }
      }
    }

    .explanation-box {
      display: flex;
      gap: 10px;
      padding: 10px;
      border-radius: var(--radius-md);
      font-size: 12px;
      line-height: 1.5;
      border: 1px solid transparent;

      &.Cash {
        background-color: #f0fdf4;
        border-color: #bbf7d0;
        color: #15803d;
      }
      &.TransferToSenderCustomerBrand {
        background-color: #eff6ff;
        border-color: #bfdbfe;
        color: #1d4ed8;
      }
      &.TransferToShippingOffice {
        background-color: #f8fafc;
        border-color: #e2e8f0;
        color: #475569;
      }

      .icon {
        font-size: 18px;
        margin-top: 2px;
      }
    }

    .checkbox-group {
      background: white;
      padding: 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }

    .checkbox-label {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;

      input {
        margin-top: 3px;
        width: 14px;
        height: 14px;
        accent-color: var(--brand);
      }
    }

    .photo-upload-box {
      border: 1px dashed var(--border);
      padding: 14px;
      border-radius: var(--radius-md);
      background-color: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .photo-actions {
      display: flex;
      gap: 8px;
    }

    .upload-label {
      cursor: pointer;
      margin: 0;
    }

    .camera-simulation {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      overflow: hidden;
      margin-top: 8px;
    }

    .camera-sim-view {
      position: relative;
      height: 160px;
      background: #0f172a;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #94a3b8;
    }

    .camera-overlay {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      bottom: 10px;
      border: 1px dashed rgba(255,255,255,0.15);
      pointer-events: none;
    }

    .camera-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      z-index: 2;

      span {
        font-size: 32px;
        color: var(--brand);
      }
    }

    .capture-btn {
      position: absolute;
      bottom: 10px;
      z-index: 5;
    }

    .photo-preview {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 12px;
    }

    .preview-thumbnail {
      display: flex;
      align-items: center;
      gap: 12px;

      .img-icon {
        font-size: 28px;
        color: var(--brand);
      }

      .preview-text {
        display: flex;
        flex-direction: column;
        flex-grow: 1;
      }

      .remove-btn {
        background: transparent;
        border: none;
        cursor: pointer;
        color: var(--color-returned);
        display: flex;
        align-items: center;
        justify-content: center;
        &:hover {
          color: #dc2626;
        }
      }
    }

    .warning-box {
      background-color: #fff7ed;
      border: 1px solid #fed7aa;
      border-radius: var(--radius-md);
      padding: 10px 12px;
      color: #c2410c;
      font-size: 12px;
      display: flex;
      gap: 8px;
      align-items: flex-start;
      line-height: 1.5;

      .icon {
        font-size: 18px;
      }
    }

    .modal-footer {
      display: flex;
      gap: 12px;
      margin-top: 10px;
      border-top: 1px solid var(--border);
      padding-top: 16px;

      .btn {
        flex: 1;
      }
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 50%;
      border-top-color: white;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .animate-slide-up {
      animation: slideUp 0.3s ease-out forwards;
    }

    button.captured {
      background-color: #d1fae5 !important;
      border-color: #a7f3d0 !important;
      color: #065f46 !important;
    }

    .text-xxs {
      font-size: 10px;
    }
  `]
})
export class CourierOrderActionDialogComponent implements OnInit {
  @Input() orderId!: string;
  @Input() currentStatus!: string;
  @Input() codAmount = 0;
  @Input() shippingFee = 0;

  @Output() confirm = new EventEmitter<{
    status: ShipmentStatus;
    notes: string;
    nextAttemptDate?: string;
    photo?: File;
    payment?: CourierPaymentRequest;
  }>();
  @Output() cancel = new EventEmitter<void>();

  statuses = ShipmentStatus;
  selectedStatus: ShipmentStatus | '' = '';
  reason = '';
  nextAttemptDate = '';
  notes = '';
  isSubmitting = false;
  today = new Date().toISOString().split('T')[0];

  // Payment State
  paymentType: CourierPaymentHandlingType = 'Cash';
  collectedAmount = 0;
  shippingFeeCollected = 0;
  transferDestination = '';
  transferAmount = 0;
  transferReference = '';
  receiverConfirm = false;

  // Camera & upload state
  cameraActive = false;
  capturedPhoto = false;
  selectedFile: File | null = null;
  selectedFileName = '';

  ngOnInit() {
    this.collectedAmount = this.codAmount;
    this.shippingFeeCollected = this.shippingFee;
    this.transferAmount = this.codAmount;
  }

  onStatusChange() {
    this.reason = '';
    this.nextAttemptDate = '';
    this.clearPhoto();

    // Reset payment states
    this.paymentType = 'Cash';
    this.collectedAmount = this.codAmount;
    this.shippingFeeCollected = this.shippingFee;
    this.transferAmount = this.codAmount;
    this.transferDestination = '';
    this.transferReference = '';
    this.receiverConfirm = false;
  }

  isReasonRequired(): boolean {
    return (
      this.selectedStatus === ShipmentStatus.PartiallyDelivered ||
      this.selectedStatus === ShipmentStatus.Delayed ||
      this.selectedStatus === ShipmentStatus.Returned ||
      this.selectedStatus === ShipmentStatus.Cancelled
    );
  }

  isProofPhotoRequired(): boolean {
    if (this.selectedStatus === ShipmentStatus.Delivered || this.selectedStatus === ShipmentStatus.PartiallyDelivered) {
      return this.paymentType !== 'Cash';
    }
    return false;
  }

  getReasonsList(): string[] {
    if (this.selectedStatus === ShipmentStatus.PartiallyDelivered) {
      return [
        'المستلم رفض بعض القطع لعدم المقاس أو اللون',
        'محتوى الشحنة تالف جزئياً وتم استلام السليم',
        'اتفاق مسبق مع العميل على تجربة قطع واسترجاع الباقي'
      ];
    }
    if (this.selectedStatus === ShipmentStatus.Delayed) {
      return [
        'المستلم طلب التأجيل ليوم آخر',
        'المستلم لا يرد على الهاتف',
        'المستلم خارج المنطقة حالياً',
        'تأخر وقت التسليم والمنطقة مغلقة',
        'ظرف قاهر للمندوب (أحوال جوية أو أعطال)'
      ];
    }
    if (this.selectedStatus === ShipmentStatus.Returned) {
      return [
        'المستلم رفض الاستلام نهائياً (لم يعجبه المنتج)',
        'السعر مختلف عما تم الاتفاق عليه مع المتجر',
        'محتويات الشحنة تالفة أو مكسورة بالكامل',
        'رقم الهاتف خاطئ وعنوان المستلم غير دقيق',
        'المستلم ألغى الطلب قبل وصول المندوب'
      ];
    }
    if (this.selectedStatus === ShipmentStatus.Cancelled) {
      return [
        'طلب العميل إلغاء الطلب نهائياً',
        'مكرر / تم تسجيل الشحنة مرتين بالخطأ',
        'التاجر طلب استرجاع الشحنة وإلغائها قبل خروجها'
      ];
    }
    return [];
  }

  isFormInvalid(actionForm: any): boolean {
    if (actionForm.invalid) return true;
    
    if (this.selectedStatus === ShipmentStatus.Delivered || this.selectedStatus === ShipmentStatus.PartiallyDelivered) {
      if (this.paymentType === 'Cash') {
        if (this.collectedAmount < 0 || this.shippingFeeCollected < 0 || !this.receiverConfirm) {
          return true;
        }
      } else {
        // Electronic transfers
        if (!this.transferDestination || this.transferAmount <= 0 || !this.transferReference) {
          return true;
        }
        // Transfer requires photo receipt
        if (!this.selectedFile && !this.capturedPhoto) {
          return true;
        }
      }
    }
    return false;
  }

  triggerCameraSimulation() {
    this.cameraActive = true;
    this.capturedPhoto = false;
  }

  captureCameraPhoto() {
    this.capturedPhoto = true;
    this.cameraActive = false;
    this.selectedFileName = 'camera_capture_' + Date.now() + '.jpg';
    
    // Create a mock File object for simulation
    const blob = new Blob([''], { type: 'image/jpeg' });
    this.selectedFile = new File([blob], this.selectedFileName, { type: 'image/jpeg' });
  }

  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
      this.capturedPhoto = false;
      this.cameraActive = false;
    }
  }

  clearPhoto() {
    this.selectedFile = null;
    this.selectedFileName = '';
    this.capturedPhoto = false;
    this.cameraActive = false;
  }

  onSubmit() {
    if (this.selectedStatus) {
      this.isSubmitting = true;
      let finalNotes = this.notes;
      if (this.reason) {
        finalNotes = `السبب: ${this.reason}. ${finalNotes}`;
      }

      let paymentRequest: CourierPaymentRequest | undefined = undefined;
      if (this.selectedStatus === ShipmentStatus.Delivered || this.selectedStatus === ShipmentStatus.PartiallyDelivered) {
        paymentRequest = {
          paymentHandlingType: this.paymentType,
          note: finalNotes || undefined
        };

        if (this.paymentType === 'Cash') {
          paymentRequest.collectedAmount = this.collectedAmount;
          paymentRequest.shippingFeeCollected = this.shippingFeeCollected;
        } else {
          paymentRequest.directTransferAmount = this.transferAmount;
          paymentRequest.transferReference = this.transferReference;
          paymentRequest.paymentProofAttachmentId = this.selectedFile ? 'file-' + Math.random().toString(36).substring(7) : undefined;
        }
      }

      setTimeout(() => {
        this.confirm.emit({
          status: this.selectedStatus as ShipmentStatus,
          notes: finalNotes,
          nextAttemptDate: this.selectedStatus === ShipmentStatus.Delayed ? this.nextAttemptDate : undefined,
          photo: this.selectedFile || undefined,
          payment: paymentRequest
        });
        this.isSubmitting = false;
      }, 500);
    }
  }

  onClose() {
    this.cancel.emit();
  }
}
