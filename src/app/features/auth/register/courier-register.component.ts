import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api.service';

@Component({
  selector: 'app-courier-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="register-wrapper">
      <div class="register-card fade-in" [class.success-card]="success">
        <!-- Branding Logo & Header (normal flow) -->
        <div class="brand-header" *ngIf="!success">
          <div class="logo-box brand-courier">
            <span class="material-symbols-outlined logo-icon">directions_bike</span>
          </div>
          <h1>انضمام كأحد مناديب التوصيل</h1>
          <p class="subtitle">سجل بياناتك الشخصية وارفِق المستندات المطلوبة للبدء</p>
        </div>

        <!-- Success Message -->
        <div class="success-wrapper text-center fade-in" *ngIf="success">
          <div class="success-icon-box animate-pulse">
            <span class="material-symbols-outlined success-icon">task_alt</span>
          </div>
          <h1>تم تقديم طلب الانضمام!</h1>
          <p class="success-desc">
            مرحباً بك يا {{ fullName }}! لقد تم استلام طلب تسجيلك كمندوب شحن جديد بنجاح. طلبك ومستنداتك قيد التدقيق حالياً من قبل قسم الموارد البشرية والتشغيل، وسنتصل بك قريباً لتسليم العهدة وبدء العمل الفعلي.
          </p>
          <div class="success-details card mt-4 p-3 text-right">
            <div><strong>الاسم الرباعي:</strong> {{ fullName }}</div>
            <div><strong>اسم المستخدم:</strong> {{ username }}</div>
            <div><strong>رقم الهاتف المحمول:</strong> {{ phoneNumber }}</div>
            <div><strong>الرقم القومي:</strong> {{ nationalId }}</div>
          </div>
          <button class="btn btn-accent btn-block mt-4" routerLink="/auth/login">
            العودة لصفحة تسجيل الدخول
          </button>
        </div>

        <!-- Registration Form -->
        <form (ngSubmit)="onSubmit()" #registerForm="ngForm" class="register-form" *ngIf="!success" novalidate>
          <div class="form-grid-2">
            <!-- Full Name -->
            <div class="form-group">
              <label for="fullName">الاسم رباعي (كما في بطاقة الرقم القومي)</label>
              <input 
                type="text" 
                id="fullName" 
                name="fullName" 
                [(ngModel)]="fullName" 
                #fullNameInput="ngModel"
                required 
                class="form-control" 
                [class.is-invalid]="submitted && fullNameInput.invalid"
                placeholder="أدخل اسمك الرباعي بالكامل..."
              />
              <div *ngIf="submitted && fullNameInput.invalid" class="validation-message">
                الاسم الرباعي مطلوب بالكامل.
              </div>
            </div>

            <!-- Username -->
            <div class="form-group">
              <label for="username">اسم المستخدم (لتسجيل الدخول)</label>
              <input 
                type="text" 
                id="username" 
                name="username" 
                [(ngModel)]="username" 
                #usernameInput="ngModel"
                required 
                pattern="^[a-zA-Z0-9_]{3,20}$"
                class="form-control" 
                [class.is-invalid]="submitted && usernameInput.invalid"
                placeholder="مثال: courier_ali"
              />
              <div *ngIf="submitted && usernameInput.invalid" class="validation-message">
                اسم مستخدم صالح مطلوب (3-20 حرف/رقم بدون مسافات).
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <!-- Phone Number -->
            <div class="form-group">
              <label for="phoneNumber">رقم الهاتف المحمول الأساسي</label>
              <input 
                type="tel" 
                id="phoneNumber" 
                name="phoneNumber" 
                [(ngModel)]="phoneNumber" 
                #phoneNumberInput="ngModel"
                required 
                pattern="^[0-9]{10,15}$"
                class="form-control" 
                [class.is-invalid]="submitted && phoneNumberInput.invalid"
                placeholder="مثال: 01112345678"
              />
              <div *ngIf="submitted && phoneNumberInput.invalid" class="validation-message">
                رقم هاتف صالح مطلوب (أرقام فقط).
              </div>
            </div>

            <!-- National ID -->
            <div class="form-group">
              <label for="nationalId">الرقم القومي (14 رقماً)</label>
              <input 
                type="text" 
                id="nationalId" 
                name="nationalId" 
                [(ngModel)]="nationalId" 
                #nationalIdInput="ngModel"
                required 
                pattern="^[0-9]{14}$"
                class="form-control" 
                [class.is-invalid]="submitted && nationalIdInput.invalid"
                placeholder="أدخل 14 رقماً بالكامل..."
              />
              <div *ngIf="submitted && nationalIdInput.invalid" class="validation-message">
                الرقم القومي يجب أن يتكون من 14 رقماً تماماً.
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <!-- Password -->
            <div class="form-group">
              <label for="password">كلمة المرور</label>
              <input 
                type="password" 
                id="password" 
                name="password" 
                [(ngModel)]="password" 
                #passwordInput="ngModel"
                required 
                minlength="6"
                class="form-control" 
                [class.is-invalid]="submitted && (passwordInput.invalid || passwordsMismatch)"
                placeholder="أدخل كلمة مرور قوية للعمل..."
              />
              <div *ngIf="submitted && passwordInput.errors?.['required']" class="validation-message">
                كلمة المرور مطلوبة للبرنامج.
              </div>
              <div *ngIf="submitted && passwordInput.errors?.['minlength']" class="validation-message">
                يجب ألا تقل عن 6 أحرف.
              </div>
            </div>

            <!-- Confirm Password -->
            <div class="form-group">
              <label for="confirmPassword">تأكيد كلمة المرور</label>
              <input 
                type="password" 
                id="confirmPassword" 
                name="confirmPassword" 
                [(ngModel)]="confirmPassword" 
                #confirmPasswordInput="ngModel"
                required 
                class="form-control" 
                [class.is-invalid]="submitted && (confirmPasswordInput.invalid || passwordsMismatch)"
                placeholder="أعد كتابة كلمة المرور..."
              />
              <div *ngIf="submitted && confirmPasswordInput.invalid" class="validation-message">
                تأكيد كلمة المرور مطلوب.
              </div>
              <div *ngIf="submitted && !confirmPasswordInput.invalid && passwordsMismatch" class="validation-message">
                كلمتا المرور غير متطابقتين.
              </div>
            </div>
          </div>

          <!-- Courier Address -->
          <div class="form-group">
            <label for="address">العنوان الحالي بالتفصيل</label>
            <textarea 
              id="address" 
              name="address" 
              [(ngModel)]="address" 
              #addressInput="ngModel"
              required 
              class="form-control" 
              [class.is-invalid]="submitted && addressInput.invalid"
              placeholder="مثال: الجيزة، الهرم، شارع العريش، مبنى 5، الدور الثالث..."
            ></textarea>
            <div *ngIf="submitted && addressInput.invalid" class="validation-message">
              العنوان الحالي مطلوب.
            </div>
          </div>

          <!-- Document Upload Grid -->
          <div class="form-grid-2 doc-uploads-container">
            <!-- National ID Image Upload -->
            <div class="form-group file-upload-group">
              <label class="font-bold">صورة بطاقة الرقم القومي</label>
              
              <div class="file-dropzone" *ngIf="!nationalIdPreview">
                <span class="material-symbols-outlined upload-icon text-muted">badge</span>
                <p class="text-sm text-muted">اسحب وأفلت صورة البطاقة أو</p>
                <label class="btn btn-secondary btn-sm browse-btn">
                  تصفح الملفات
                  <input type="file" (change)="onFileSelected($event, 'nationalId')" accept="image/png, image/jpeg, image/jpg" />
                </label>
                <p class="text-xs text-muted mt-1">تنسيقات مقبولة: JPG, PNG فقط</p>
              </div>

              <div class="file-preview-card" *ngIf="nationalIdPreview">
                <img [src]="nationalIdPreview" alt="صورة الرقم القومي" class="image-preview" />
                <div class="preview-actions">
                  <span class="file-name text-xs">{{ nationalIdFile?.name }}</span>
                  <button type="button" class="btn btn-danger btn-sm p-1 btn-round" (click)="removeFile('nationalId')" title="حذف">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
              <div *ngIf="submitted && !nationalIdFile" class="validation-message">
                صورة البطاقة القومية مطلوبة للقبول.
              </div>
            </div>

            <!-- Driver License Image Upload -->
            <div class="form-group file-upload-group">
              <label class="font-bold">صورة رخصة القيادة السارية</label>
              
              <div class="file-dropzone" *ngIf="!driverLicensePreview">
                <span class="material-symbols-outlined upload-icon text-muted">credit_card</span>
                <p class="text-sm text-muted">اسحب وأفلت صورة رخصة القيادة أو</p>
                <label class="btn btn-secondary btn-sm browse-btn">
                  تصفح الملفات
                  <input type="file" (change)="onFileSelected($event, 'driverLicense')" accept="image/png, image/jpeg, image/jpg" />
                </label>
                <p class="text-xs text-muted mt-1">تنسيقات مقبولة: JPG, PNG فقط</p>
              </div>

              <div class="file-preview-card" *ngIf="driverLicensePreview">
                <img [src]="driverLicensePreview" alt="صورة رخصة القيادة" class="image-preview" />
                <div class="preview-actions">
                  <span class="file-name text-xs">{{ driverLicenseFile?.name }}</span>
                  <button type="button" class="btn btn-danger btn-sm p-1 btn-round" (click)="removeFile('driverLicense')" title="حذف">
                    <span class="material-symbols-outlined">delete</span>
                  </button>
                </div>
              </div>
              <div *ngIf="submitted && !driverLicenseFile" class="validation-message">
                صورة رخصة القيادة مطلوبة للقبول.
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex-column gap-2 mt-2">
            <button type="submit" class="btn btn-accent btn-block" [disabled]="loading">
              <span *ngIf="!loading">تقديم طلب التسجيل كمندوب</span>
              <span *ngIf="loading">جاري معالجة ورفع الملفات...</span>
            </button>
            <a routerLink="/auth/register" class="btn btn-secondary btn-block">
              الرجوع للخلف
            </a>
          </div>
        </form>

        <!-- Simulated error status message -->
        <div class="alert alert-danger mt-4" *ngIf="errorMessage">
          <span class="material-symbols-outlined">error</span>
          <div>
            {{ errorMessage }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-wrapper {
      min-height: 100vh;
      width: 100%;
      background: radial-gradient(circle at 10% 20%, #1e293b 0%, #0f172a 90%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 24px;
      direction: rtl;
    }

    .register-card {
      background: rgba(255, 255, 255, 0.98);
      border-radius: var(--radius-lg);
      padding: 40px;
      width: 100%;
      max-width: 780px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), var(--shadow-glow);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }

    .success-card {
      max-width: 550px !important;
      border-top: 5px solid var(--accent);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 28px;

      h1 {
        font-size: 26px;
        font-weight: 800;
        color: var(--primary);
        margin-top: 12px;
        margin-bottom: 6px;
      }

      .subtitle {
        font-size: 13.5px;
        color: var(--text-muted);
        font-weight: 600;
      }
    }

    .logo-box {
      width: 60px;
      height: 60px;
      background: var(--brand);
      color: var(--text-white);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
      box-shadow: var(--shadow-glow);
      
      .logo-icon {
        font-size: 36px;
      }
    }

    .brand-courier {
      background-color: var(--accent) !important;
    }

    .register-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .form-group {
      margin-bottom: 12px;
      
      label {
        display: block;
        margin-bottom: 6px;
        font-size: 13px;
        font-weight: 700;
        color: var(--text-body);
      }
      
      .form-control {
        width: 100%;
        padding: 10px 14px;
        font-size: 14px;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background-color: var(--bg-card);
        transition: var(--transition);
        
        &:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
        }
      }

      textarea.form-control {
        min-height: 80px;
      }
    }

    .is-invalid {
      border-color: var(--color-returned) !important;
      background-color: #fffafb !important;
    }

    .validation-message {
      color: var(--color-returned);
      font-size: 12px;
      font-weight: 600;
      margin-top: 4px;
    }

    /* Document upload dropzone */
    .doc-uploads-container {
      background-color: #fafafa;
      padding: 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      margin-top: 4px;
    }

    .file-upload-group {
      display: flex;
      flex-direction: column;
      height: 100%;
      
      label {
        min-height: 44px;
        display: flex;
        align-items: flex-end;
        margin-bottom: 8px !important;
      }
    }

    .file-dropzone {
      border: 2px dashed #cbd5e1;
      background-color: white;
      border-radius: var(--radius-md);
      padding: 20px 14px;
      text-align: center;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      flex-grow: 1;
      min-height: 150px;

      .upload-icon {
        font-size: 32px;
        margin-bottom: 8px;
      }

      .browse-btn {
        margin-top: 8px;
        cursor: pointer;
        position: relative;

        input[type="file"] {
          position: absolute;
          top: 0;
          left: 0;
          opacity: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }
      }

      &:hover {
        border-color: var(--accent);
        background-color: rgba(249, 115, 22, 0.02);
      }
    }

    .file-preview-card {
      border: 1px solid var(--border);
      background-color: white;
      border-radius: var(--radius-md);
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-items: center;
      box-shadow: var(--shadow-sm);
      flex-grow: 1;
      justify-content: space-between;
      min-height: 150px;

      .image-preview {
        width: 100%;
        max-height: 120px;
        object-fit: contain;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
      }

      .preview-actions {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;

        .file-name {
          color: var(--text-body);
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 180px;
        }

        .btn-round {
          width: 28px;
          height: 28px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;

          span.material-symbols-outlined {
            font-size: 16px;
          }
        }
      }
    }

    .btn-block {
      width: 100%;
      height: 46px;
      font-weight: 700;
    }

    .alert {
      display: flex;
      gap: 12px;
      padding: 14px;
      border-radius: var(--radius-md);
      font-size: 13px;
      line-height: 1.5;
      margin-top: 16px;
      align-items: center;
      
      &.alert-danger {
        background-color: #fee2e2;
        color: #b91c1c;
        border: 1px solid #fecaca;
      }
    }

    /* Success Wrapper Styles */
    .success-wrapper {
      .success-icon-box {
        width: 70px;
        height: 70px;
        color: var(--accent);
        margin: 0 auto 20px;
        
        .success-icon {
          font-size: 70px;
        }
      }

      h1 {
        font-size: 26px;
        font-weight: 800;
        color: var(--primary);
        margin-bottom: 12px;
      }

      .success-desc {
        font-size: 14.5px;
        color: var(--text-body);
        line-height: 1.7;
        margin-bottom: 24px;
      }

      .success-details {
        background-color: #fffbf7;
        border: 1px solid #fed7aa;
        border-radius: var(--radius-md);
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 14px;
        color: #c2410c;
        box-shadow: none;
      }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    
    .animate-pulse {
      animation: pulse 2s infinite ease-in-out;
    }
  `]
})
export class CourierRegisterComponent implements OnDestroy {
  fullName = '';
  username = '';
  phoneNumber = '';
  password = '';
  confirmPassword = '';
  nationalId = '';
  address = '';
  
  nationalIdFile: File | null = null;
  nationalIdPreview: string | null = null;
  
  driverLicenseFile: File | null = null;
  driverLicensePreview: string | null = null;

  submitted = false;
  loading = false;
  success = false;
  passwordsMismatch = false;
  errorMessage = '';

  constructor(private authApiService: AuthApiService, private router: Router) {}

  onFileSelected(event: any, type: 'nationalId' | 'driverLicense') {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.match('image/png') && !file.type.match('image/jpeg') && !file.type.match('image/jpg')) {
        alert('صيغة ملف غير صالحة. يرجى اختيار ملف صورة بصيغة JPG أو PNG فقط.');
        return;
      }

      if (type === 'nationalId') {
        this.nationalIdFile = file;
        if (this.nationalIdPreview) URL.revokeObjectURL(this.nationalIdPreview);
        this.nationalIdPreview = URL.createObjectURL(file);
      } else {
        this.driverLicenseFile = file;
        if (this.driverLicensePreview) URL.revokeObjectURL(this.driverLicensePreview);
        this.driverLicensePreview = URL.createObjectURL(file);
      }
    }
  }

  removeFile(type: 'nationalId' | 'driverLicense') {
    if (type === 'nationalId') {
      this.nationalIdFile = null;
      if (this.nationalIdPreview) {
        URL.revokeObjectURL(this.nationalIdPreview);
        this.nationalIdPreview = null;
      }
    } else {
      this.driverLicenseFile = null;
      if (this.driverLicensePreview) {
        URL.revokeObjectURL(this.driverLicensePreview);
        this.driverLicensePreview = null;
      }
    }
  }

  onSubmit() {
    this.submitted = true;
    this.passwordsMismatch = false;
    this.errorMessage = '';

    // Validate fields
    if (!this.fullName || !this.username || !this.phoneNumber || !this.password || !this.confirmPassword || !this.nationalId || !this.address) {
      return;
    }

    // Validate files
    if (!this.nationalIdFile || !this.driverLicenseFile) {
      return;
    }

    // Validate passwords match
    if (this.password !== this.confirmPassword) {
      this.passwordsMismatch = true;
      return;
    }

    this.loading = true;

    // Build Form Data as required by Section 20.5 Auth Service signature
    const formData = new FormData();
    formData.append('fullName', this.fullName);
    formData.append('username', this.username);
    formData.append('phoneNumber', this.phoneNumber);
    formData.append('password', this.password);
    formData.append('nationalId', this.nationalId);
    formData.append('address', this.address);
    formData.append('nationalIdImage', this.nationalIdFile);
    formData.append('driverLicenseImage', this.driverLicenseFile);

    this.authApiService.registerCourier(formData).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.success = true;
        } else {
          this.errorMessage = res.message || 'فشل تقديم طلب التسجيل كمندوب.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.message || 'حدث خطأ بالشبكة أثناء رفع طلب تسجيل المندوب.';
      }
    });
  }

  ngOnDestroy() {
    // Revoke object URLs to avoid memory leaks
    if (this.nationalIdPreview) URL.revokeObjectURL(this.nationalIdPreview);
    if (this.driverLicensePreview) URL.revokeObjectURL(this.driverLicensePreview);
  }
}
