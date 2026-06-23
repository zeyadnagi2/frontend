import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { AccountType, UserRole } from '../../../core/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card fade-in">
        <!-- Branding Logo -->
        <div class="brand-header">
          <div class="logo-box animate-pulse">
            <span class="material-symbols-outlined logo-icon">electric_bolt</span>
          </div>
          <h1>إكــسبريس</h1>
          <p class="subtitle">بوابة الدخول الموحدة لإدارة الشحنات والتحصيل COD</p>
        </div>

        <form (ngSubmit)="onSubmit()" #loginForm="ngForm" class="login-form" novalidate>
          <!-- Account Type Selector (Segmented Control) -->
          <div class="form-group">
            <label class="font-bold text-base mb-2">نوع الحساب</label>
            <div class="segmented-control">
              <label class="segment-option" [class.active]="accountType === 'Admin'">
                <input 
                  type="radio" 
                  name="accountType" 
                  value="Admin" 
                  [(ngModel)]="accountType" 
                  (change)="onAccountTypeChange()"
                />
                <span class="material-symbols-outlined">admin_panel_settings</span>
                <span>أدمن / تشغيل</span>
              </label>

              <label class="segment-option" [class.active]="accountType === 'Customer'">
                <input 
                  type="radio" 
                  name="accountType" 
                  value="Customer" 
                  [(ngModel)]="accountType" 
                  (change)="onAccountTypeChange()"
                />
                <span class="material-symbols-outlined">storefront</span>
                <span>عميل / تاجر</span>
              </label>

              <label class="segment-option" [class.active]="accountType === 'Courier'">
                <input 
                  type="radio" 
                  name="accountType" 
                  value="Courier" 
                  [(ngModel)]="accountType" 
                  (change)="onAccountTypeChange()"
                />
                <span class="material-symbols-outlined">directions_bike</span>
                <span>مندوب شحن</span>
              </label>
            </div>
          </div>

          <!-- Username field -->
          <div class="form-group">
            <label for="username">اسم المستخدم</label>
            <div class="input-wrapper">
              <span class="material-symbols-outlined input-icon">person</span>
              <input 
                type="text" 
                id="username" 
                name="username" 
                [(ngModel)]="username" 
                #usernameInput="ngModel"
                required 
                class="form-control has-icon" 
                [class.is-invalid]="submitted && usernameInput.invalid"
                placeholder="أدخل اسم المستخدم..."
              />
            </div>
            <div *ngIf="submitted && usernameInput.invalid" class="validation-message">
              اسم المستخدم مطلوب.
            </div>
          </div>

          <!-- Password field -->
          <div class="form-group">
            <label for="password">كلمة المرور</label>
            <div class="input-wrapper">
              <span class="material-symbols-outlined input-icon">lock</span>
              <input 
                [type]="showPassword ? 'text' : 'password'" 
                id="password" 
                name="password" 
                [(ngModel)]="password" 
                #passwordInput="ngModel"
                required 
                class="form-control has-icon" 
                [class.is-invalid]="submitted && passwordInput.invalid"
                placeholder="أدخل كلمة المرور..."
              />
              <button 
                type="button" 
                class="password-toggle-btn" 
                (click)="togglePasswordVisibility()"
                [title]="showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
              >
                <span class="material-symbols-outlined">
                  {{ showPassword ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
            <div *ngIf="submitted && passwordInput.invalid" class="validation-message">
              كلمة المرور مطلوبة.
            </div>
          </div>

          <!-- Sub-roles helper details (only show for Admin role for easy testing) -->
          <div class="form-group testing-helper" *ngIf="accountType === 'Admin'">
            <label class="text-xs text-muted">تلميح تجربة النظام (اسم المستخدم يحدد الصلاحية):</label>
            <div class="helper-tags">
              <span class="helper-tag" (click)="setAdminMock('أحمد_المدير')">مدير النظام</span>
              <span class="helper-tag" (click)="setAdminMock('عمر_الفرع')">مدير فرع</span>
              <span class="helper-tag" (click)="setAdminMock('كريم_التشغيل')">التشغيل</span>
              <span class="helper-tag" (click)="setAdminMock('خالد_الحسابات')">الحسابات</span>
              <span class="helper-tag" (click)="setAdminMock('أيمن_المخزن')">أمين مخزن</span>
            </div>
          </div>

          <!-- Extra details -->
          <div class="form-extra flex-between mt-2">
            <label class="remember-me flex-gap-2">
              <input type="checkbox" name="remember" [(ngModel)]="rememberMe" />
              <span>تذكرني على هذا الجهاز</span>
            </label>
          </div>

          <!-- Submit Button -->
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="!loading">تسجيل الدخول</span>
            <span *ngIf="loading">جاري التحقق...</span>
          </button>
        </form>

        <!-- Simulated error status message -->
        <div class="alert alert-danger mt-4" *ngIf="errorMessage">
          <span class="material-symbols-outlined">error</span>
          <div>
            {{ errorMessage }}
          </div>
        </div>

        <!-- Register Link -->
        <div class="register-footer">
          <p>
            ليس لديك حساب؟
            <a routerLink="/auth/register" class="register-link">سجل حساباً جديداً الآن</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      width: 100%;
      background: radial-gradient(circle at 10% 20%, #1e293b 0%, #0f172a 90%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      direction: rtl;
    }

    .login-card {
      background: rgba(255, 255, 255, 0.98);
      border-radius: var(--radius-lg);
      padding: 40px;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), var(--shadow-glow);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 28px;

      h1 {
        font-size: 28px;
        font-weight: 800;
        color: var(--primary);
        margin-top: 12px;
        margin-bottom: 6px;
        letter-spacing: 1px;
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

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .segmented-control {
      display: flex;
      background-color: #f1f5f9;
      padding: 6px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      gap: 4px;
      width: 100%;

      .segment-option {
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
        font-size: 12.5px;
        font-weight: 700;
        color: var(--text-muted);
        text-align: center;

        input[type="radio"] {
          display: none;
        }

        span.material-symbols-outlined {
          font-size: 22px;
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

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      right: 14px;
      color: var(--text-muted);
      font-size: 20px;
    }

    .form-control.has-icon {
      padding-right: 44px;
      height: 48px;
    }

    .is-invalid {
      border-color: var(--color-returned) !important;
      background-color: #fffafb !important;
    }

    .validation-message {
      color: var(--color-returned);
      font-size: 12.5px;
      font-weight: 600;
      margin-top: 4px;
    }

    .password-toggle-btn {
      position: absolute;
      left: 12px;
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      
      &:hover {
        color: var(--brand);
      }
    }

    .form-extra {
      font-size: 13px;
      font-weight: 600;
    }

    .remember-me {
      cursor: pointer;
      user-select: none;
      color: var(--text-body);
      
      input {
        width: 16px;
        height: 16px;
        accent-color: var(--brand);
        vertical-align: middle;
      }
    }

    .btn-block {
      width: 100%;
      height: 48px;
      font-size: 16px;
      font-weight: 700;
      box-shadow: var(--shadow-md);
      margin-top: 10px;
    }

    .register-footer {
      text-align: center;
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;

      p {
        font-size: 14.5px;
        font-weight: 500;
        color: #64748b;
        letter-spacing: 0.1px;
        font-family: 'Cairo', 'Tajawal', sans-serif;
      }
    }

    .register-link {
      text-decoration: none;
      margin-right: 6px;
      color: var(--brand);
      font-weight: 700;
      font-size: 14.5px;
      font-family: 'Cairo', 'Tajawal', sans-serif;
      transition: var(--transition);
      border-bottom: 2px solid transparent;
      
      &:hover {
        border-bottom-color: var(--brand);
        opacity: 0.85;
      }
    }

    .testing-helper {
      background-color: #f8fafc;
      padding: 10px;
      border-radius: var(--radius-sm);
      border: 1px dashed var(--border);

      .helper-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }

      .helper-tag {
        background-color: #e2e8f0;
        color: var(--text-body);
        padding: 4px 10px;
        border-radius: var(--radius-full);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        transition: var(--transition);

        &:hover {
          background-color: var(--brand);
          color: white;
        }
      }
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

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    
    .animate-pulse {
      animation: pulse 2s infinite ease-in-out;
    }
  `]
})
export class LoginComponent {
  accountType: AccountType = 'Admin';
  username = 'أحمد_المدير';
  password = 'password123';
  showPassword = false;
  rememberMe = true;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onAccountTypeChange() {
    this.errorMessage = '';
    this.submitted = false;
    
    // Set convenient defaults for fast testing
    if (this.accountType === 'Admin') {
      this.username = 'أحمد_المدير';
      this.password = 'password123';
    } else if (this.accountType === 'Customer') {
      this.username = 'merchant_shop';
      this.password = 'merchant123';
    } else {
      this.username = 'courier_mohamed';
      this.password = 'courier123';
    }
  }

  setAdminMock(user: string) {
    this.username = user;
    this.password = 'password123';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.username || !this.password) {
      return;
    }

    this.loading = true;
    const trimmedUsername = this.username.trim();

    this.authService.login({
      accountType: this.accountType,
      username: trimmedUsername,
      password: this.password
    }).subscribe({
      next: (session) => {
        this.loading = false;
        
        // Route according to Account Type and permissions
        if (this.accountType === 'Admin') {
          this.router.navigate(['/dashboard']);
        } else if (this.accountType === 'Customer') {
          this.router.navigate(['/shipments/create']);
        } else if (this.accountType === 'Courier') {
          this.router.navigate(['/courier/dashboard']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.message || 'خطأ في اسم المستخدم أو كلمة المرور.';
      }
    });
  }
}
