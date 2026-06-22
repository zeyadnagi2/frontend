import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card fade-in">
        <!-- Branding Logo -->
        <div class="brand-header">
          <div class="logo-box animate-pulse">
            <span class="material-symbols-outlined logo-icon">electric_bolt</span>
          </div>
          <h1>إكــسبريس</h1>
          <p class="subtitle">نظام إدارة الشحنات والتحصيل الدفع عند الاستلام COD</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="login-form">
          <!-- Role selector -->
          <div class="form-group">
            <label for="role-select">اختر صلاحية الدخول (لتجربة النظام)</label>
            <select id="role-select" name="role" [(ngModel)]="selectedRole" class="form-control select-control">
              <option *ngFor="let r of roles" [value]="r">{{ r }}</option>
            </select>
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
                required 
                class="form-control has-icon" 
                placeholder="أدخل اسم المستخدم..."
              />
            </div>
          </div>

          <!-- Password field -->
          <div class="form-group">
            <label for="password">كلمة المرور</label>
            <div class="input-wrapper">
              <span class="material-symbols-outlined input-icon">lock</span>
              <input 
                type="password" 
                id="password" 
                name="password" 
                [(ngModel)]="password" 
                required 
                class="form-control has-icon" 
                placeholder="أدخل كلمة المرور..."
              />
            </div>
          </div>

          <!-- Extra details -->
          <div class="form-extra flex-between">
            <label class="remember-me flex-gap-2">
              <input type="checkbox" name="remember" [(ngModel)]="rememberMe" />
              <span>تذكرني على هذا الجهاز</span>
            </label>
            <button type="button" class="forgot-link" (click)="onForgotPassword()">
              نسيت كلمة المرور؟
            </button>
          </div>

          <!-- Submit Button -->
          <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
            <span *ngIf="!loading">تسجيل الدخول</span>
            <span *ngIf="loading">جاري التحقق...</span>
          </button>
        </form>

        <!-- Simulated status message -->
        <div class="alert alert-info mt-4" *ngIf="showRecoveryAlert">
          <span class="material-symbols-outlined">info</span>
          <div>
            <strong>محاكاة استعادة الحساب:</strong> تم إرسال رابط إعادة تعيين كلمة المرور إلى البريد المسجل لهذا الحساب.
          </div>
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
      max-width: 500px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), var(--shadow-glow);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .brand-header {
      text-align: center;
      margin-bottom: 32px;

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
    }

    .select-control {
      cursor: pointer;
      font-weight: 700;
      color: var(--primary);
      border-color: rgba(37, 99, 235, 0.3);
      background-color: var(--brand-light);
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
      }
    }

    .forgot-link {
      background: transparent;
      border: none;
      color: var(--brand);
      font-weight: 700;
      cursor: pointer;
      font-size: 13px;

      &:hover {
        text-decoration: underline;
        color: var(--brand-hover);
      }
    }

    .btn-block {
      width: 100%;
      padding: 12px;
      font-size: 16px;
      font-weight: 700;
      box-shadow: var(--shadow-md);
      margin-top: 10px;
    }

    .alert {
      display: flex;
      gap: 12px;
      padding: 14px;
      border-radius: var(--radius-md);
      font-size: 13px;
      line-height: 1.5;
      margin-top: 20px;
      
      &.alert-info {
        background-color: #e0f2fe;
        color: #0369a1;
        border: 1px solid #bae6fd;
      }
    }

    .mt-4 { margin-top: 16px; }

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
  roles = Object.values(UserRole);
  selectedRole: UserRole = UserRole.Admin;
  username: string = 'أحمد_المدير';
  password: string = '••••••••';
  rememberMe = true;
  loading = false;
  showRecoveryAlert = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    if (!this.username) return;
    this.loading = true;
    
    // Simulate API delay
    setTimeout(() => {
      this.authService.login(this.username, this.selectedRole).subscribe(() => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      });
    }, 800);
  }

  onForgotPassword() {
    this.showRecoveryAlert = true;
    setTimeout(() => {
      this.showRecoveryAlert = false;
    }, 5000);
  }
}
