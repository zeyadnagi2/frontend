import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthApiService } from '../../../core/auth/auth-api.service';
import { CustomerRegisterRequest } from '../../../core/models';

@Component({
  selector: 'app-customer-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="register-wrapper">
      <div class="register-card fade-in" [class.success-card]="success">
        <!-- Branding Logo & Header (normal flow) -->
        <div class="brand-header" *ngIf="!success">
          <div class="logo-box">
            <span class="material-symbols-outlined logo-icon">storefront</span>
          </div>
          <h1>تسجيل حساب تاجر جديد</h1>
          <p class="subtitle">قم بإنشاء حسابك لتبدأ شحن منتجاتك بكل سهولة</p>
        </div>

        <!-- Success Message -->
        <div class="success-wrapper text-center fade-in" *ngIf="success">
          <div class="success-icon-box animate-pulse">
            <span class="material-symbols-outlined success-icon">check_circle</span>
          </div>
          <h1>تم تقديم طلبك بنجاح!</h1>
          <p class="success-desc">
            لقد تم إنشاء حساب التاجر الخاص بك ({{ brandName }}) بنجاح. طلبك الآن قيد المراجعة والنشاط من قبل إدارة التشغيل، وسيتم تفعيله خلال 24 ساعة.
          </p>
          <div class="success-details card mt-4 p-3 text-right">
            <div><strong>الاسم الكامل:</strong> {{ fullName }}</div>
            <div><strong>اسم المستخدم:</strong> {{ username }}</div>
            <div><strong>رقم الهاتف:</strong> {{ phoneNumber }}</div>
            <div><strong>اسم المتجر / البراند:</strong> {{ brandName }}</div>
          </div>
          <button class="btn btn-primary btn-block mt-4" routerLink="/auth/login">
            الذهاب إلى صفحة تسجيل الدخول
          </button>
        </div>

        <!-- Registration Form -->
        <form (ngSubmit)="onSubmit()" #registerForm="ngForm" class="register-form" *ngIf="!success" novalidate>
          <div class="form-grid-2">
            <!-- Full Name -->
            <div class="form-group">
              <label for="fullName">الاسم الكامل للشخص المسؤول</label>
              <input 
                type="text" 
                id="fullName" 
                name="fullName" 
                [(ngModel)]="fullName" 
                #fullNameInput="ngModel"
                required 
                class="form-control" 
                [class.is-invalid]="submitted && fullNameInput.invalid"
                placeholder="أدخل الاسم الثلاثي..."
              />
              <div *ngIf="submitted && fullNameInput.invalid" class="validation-message">
                الاسم المسؤول مطلوب.
              </div>
            </div>

            <!-- Brand Name -->
            <div class="form-group">
              <label for="brandName">اسم المتجر / العلامة التجارية (البراند)</label>
              <input 
                type="text" 
                id="brandName" 
                name="brandName" 
                [(ngModel)]="brandName" 
                #brandNameInput="ngModel"
                required 
                class="form-control" 
                [class.is-invalid]="submitted && brandNameInput.invalid"
                placeholder="مثال: متجر الملابس الأنيقة..."
              />
              <div *ngIf="submitted && brandNameInput.invalid" class="validation-message">
                اسم المتجر مطلوب.
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <!-- Username -->
            <div class="form-group">
              <label for="username">اسم المستخدم (بالأحرف الإنجليزية والأرقام)</label>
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
                placeholder="مثال: brand_shop"
              />
              <div *ngIf="submitted && usernameInput.invalid" class="validation-message">
                اسم مستخدم صالح مطلوب (3-20 حرف/رقم بدون مسافات).
              </div>
            </div>

            <!-- Phone Number -->
            <div class="form-group">
              <label for="phoneNumber">رقم الهاتف للاتصال والواتساب</label>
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
                placeholder="مثال: 01012345678"
              />
              <div *ngIf="submitted && phoneNumberInput.invalid" class="validation-message">
                رقم هاتف صالح مطلوب (أرقام فقط، لا تقل عن 10 أرقام).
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
                placeholder="أدخل كلمة مرور قوية..."
              />
              <div *ngIf="submitted && passwordInput.errors?.['required']" class="validation-message">
                كلمة المرور مطلوبة.
              </div>
              <div *ngIf="submitted && passwordInput.errors?.['minlength']" class="validation-message">
                يجب ألا تقل كلمة المرور عن 6 أحرف.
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
                placeholder="أعد إدخال كلمة المرور..."
              />
              <div *ngIf="submitted && confirmPasswordInput.invalid" class="validation-message">
                تأكيد كلمة المرور مطلوب.
              </div>
              <div *ngIf="submitted && !confirmPasswordInput.invalid && passwordsMismatch" class="validation-message">
                كلمات المرور غير متطابقة.
              </div>
            </div>
          </div>

          <!-- Pickup Address -->
          <div class="form-group">
            <label for="address">عنوان استلام الشحنات الرئيسي (المخزن أو مقر العمل)</label>
            <textarea 
              id="address" 
              name="address" 
              [(ngModel)]="address" 
              #addressInput="ngModel"
              required 
              class="form-control" 
              [class.is-invalid]="submitted && addressInput.invalid"
              placeholder="مثال: القاهرة، مدينة نصر، شارع الطيران، مبنى 15، الدور الأول..."
            ></textarea>
            <div *ngIf="submitted && addressInput.invalid" class="validation-message">
              عنوان استلام الشحنات مطلوب.
            </div>
          </div>

          <!-- Returns Address -->
          <div class="form-group">
            <label for="returnsAddress">عنوان تسليم المرتجعات للراسل (في حالة فشل التسليم)</label>
            <textarea 
              id="returnsAddress" 
              name="returnsAddress" 
              [(ngModel)]="returnsAddress" 
              #returnsAddressInput="ngModel"
              required 
              class="form-control" 
              [class.is-invalid]="submitted && returnsAddressInput.invalid"
              placeholder="أدخل عنوان إرسال المرتجعات إذا كان مختلفاً عن عنوان الاستلام..."
            ></textarea>
            <div *ngIf="submitted && returnsAddressInput.invalid" class="validation-message">
              عنوان تسليم المرتجعات مطلوب.
            </div>
          </div>

          <!-- Allow Receiver Inspection Policy Settings -->
          <div class="form-group checkbox-policy-wrapper">
            <label class="custom-checkbox-setting">
              <input type="checkbox" name="allowReceiverInspection" [(ngModel)]="allowReceiverInspection" />
              <div class="checkbox-box"></div>
              <div class="checkbox-labels">
                <span class="policy-title">السماح بمعاينة الأوردر قبل الاستلام</span>
                <span class="policy-desc">هل تسمح للمستلم بفتح ومعاينة الشحنة والتأكد من المقاس أو المظهر قبل سداد قيمة الـ COD للمندوب؟ (سياستك الافتراضية)</span>
              </div>
            </label>
          </div>

          <!-- Action Buttons -->
          <div class="flex-column gap-2 mt-2">
            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
              <span *ngIf="!loading">إنشاء حساب تاجر جديد</span>
              <span *ngIf="loading">جاري معالجة الطلب...</span>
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
      max-width: 750px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), var(--shadow-glow);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }

    .success-card {
      max-width: 550px !important;
      border-top: 5px solid var(--color-delivered);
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
          border-color: var(--brand);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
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

    /* Custom Inspection Policy Checkbox Layout */
    .checkbox-policy-wrapper {
      background-color: var(--bg-main);
      padding: 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      margin-top: 8px;
      margin-bottom: 16px;
    }

    .custom-checkbox-setting {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      cursor: pointer;
      user-select: none;

      input[type="checkbox"] {
        display: none;
      }

      .checkbox-box {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        border: 2px solid var(--border-focus);
        background-color: white;
        transition: var(--transition);
        flex-shrink: 0;
        position: relative;
        margin-top: 3px;
      }

      input[type="checkbox"]:checked + .checkbox-box {
        background-color: var(--brand);
        border-color: var(--brand);

        &::after {
          content: '✓';
          color: white;
          font-size: 14px;
          font-weight: 900;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }

      .checkbox-labels {
        display: flex;
        flex-direction: column;
        gap: 2px;

        .policy-title {
          font-size: 14px;
          font-weight: 800;
          color: var(--text-title);
        }

        .policy-desc {
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.5;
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
        color: var(--color-delivered);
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
        background-color: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-radius: var(--radius-md);
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 14px;
        color: #14532d;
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
export class CustomerRegisterComponent {
  fullName = '';
  brandName = '';
  username = '';
  phoneNumber = '';
  password = '';
  confirmPassword = '';
  address = '';
  returnsAddress = '';
  allowReceiverInspection = false;

  submitted = false;
  loading = false;
  success = false;
  passwordsMismatch = false;
  errorMessage = '';

  constructor(private authApiService: AuthApiService, private router: Router) {}

  onSubmit() {
    this.submitted = true;
    this.passwordsMismatch = false;
    this.errorMessage = '';

    // Simple validation checks
    if (!this.fullName || !this.brandName || !this.username || !this.phoneNumber || !this.password || !this.confirmPassword || !this.address || !this.returnsAddress) {
      return;
    }

    // Passwords mismatch check
    if (this.password !== this.confirmPassword) {
      this.passwordsMismatch = true;
      return;
    }

    this.loading = true;

    const payload: CustomerRegisterRequest = {
      fullName: this.fullName,
      username: this.username,
      phoneNumber: this.phoneNumber,
      password: this.password,
      brandName: this.brandName,
      address: this.address,
      returnsAddress: this.returnsAddress,
      allowReceiverInspection: this.allowReceiverInspection
    };

    this.authApiService.registerCustomer(payload).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.success = true;
        } else {
          this.errorMessage = res.message || 'فشل تقديم طلب التسجيل.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.message || 'حدث خطأ في شبكة الاتصال أثناء تقديم الطلب.';
      }
    });
  }
}
