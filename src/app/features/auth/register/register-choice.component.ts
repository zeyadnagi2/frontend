import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register-choice',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="register-choice-wrapper">
      <div class="choice-container fade-in">
        <!-- Branding Logo -->
        <div class="brand-header">
          <div class="logo-box">
            <span class="material-symbols-outlined logo-icon">electric_bolt</span>
          </div>
          <h1>انضم إلينا في إكسبريس</h1>
          <p class="subtitle">اختر نوع الحساب المناسب لبدء التسجيل</p>
        </div>

        <div class="choices-grid">
          <!-- Customer Merchant Registration Card -->
          <div class="choice-card clickable-card" routerLink="/auth/register/customer">
            <div class="card-icon-wrapper customer-bg">
              <span class="material-symbols-outlined card-icon">storefront</span>
            </div>
            <h2>تسجيل عميل / تاجر راسل</h2>
            <p>أنت صاحب عمل، متجر إلكتروني، أو علامة تجارية وتريد شحن منتجاتك لعملائك وتتبع التحصيلات والدفع عند الاستلام COD بكل سهولة.</p>
            <div class="action-btn">
              <span>بدء التسجيل كتاجر</span>
              <span class="material-symbols-outlined">arrow_back</span>
            </div>
          </div>

          <!-- Courier Registration Card -->
          <div class="choice-card clickable-card" routerLink="/auth/register/courier">
            <div class="card-icon-wrapper courier-bg">
              <span class="material-symbols-outlined card-icon">directions_bike</span>
            </div>
            <h2>تسجيل مندوب شحن</h2>
            <p>تريد الانضمام إلى أسطول مناديب إكسبريس لتوصيل الشحنات، تحصيل الأموال، والحصول على عمولات ممتازة مع تسوية دورية لعهدتك المالية.</p>
            <div class="action-btn">
              <span>تقديم طلب الانضمام كمندوب</span>
              <span class="material-symbols-outlined">arrow_back</span>
            </div>
          </div>
        </div>

        <!-- Back to Login Footer -->
        <div class="choice-footer">
          <p>
            لديك حساب بالفعل؟
            <a routerLink="/auth/login" class="login-link">تسجيل الدخول من هنا</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-choice-wrapper {
      min-height: 100vh;
      width: 100%;
      background: radial-gradient(circle at 10% 20%, #1e293b 0%, #0f172a 90%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      direction: rtl;
    }

    .choice-container {
      width: 100%;
      max-width: 900px;
    }

    .brand-header {
      text-align: center;
      margin-bottom: 40px;

      h1 {
        font-size: 32px;
        font-weight: 800;
        color: white;
        margin-top: 16px;
        margin-bottom: 6px;
      }

      .subtitle {
        font-size: 15px;
        color: #94a3b8;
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

    .choices-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .choice-card {
      background: rgba(255, 255, 255, 0.98);
      border-radius: var(--radius-lg);
      padding: 36px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.1);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      .card-icon-wrapper {
        width: 80px;
        height: 80px;
        border-radius: var(--radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
        box-shadow: var(--shadow-sm);

        .card-icon {
          font-size: 40px;
        }
      }

      .customer-bg {
        background-color: var(--brand-light);
        color: var(--brand);
      }

      .courier-bg {
        background-color: var(--accent-light);
        color: var(--accent);
      }

      h2 {
        font-size: 20px;
        font-weight: 800;
        margin-bottom: 12px;
        color: var(--primary);
      }

      p {
        font-size: 14px;
        color: var(--text-muted);
        line-height: 1.7;
        margin-bottom: 24px;
        flex-grow: 1;
      }

      .action-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        color: var(--brand);
        font-size: 14.5px;
        transition: var(--transition);

        span.material-symbols-outlined {
          font-size: 18px;
          transition: transform 0.25s ease;
        }
      }

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 20px 30px -5px rgba(0, 0, 0, 0.4), var(--shadow-glow);
        border-color: rgba(37, 99, 235, 0.2);

        .action-btn {
          color: var(--brand-hover);
          
          span.material-symbols-outlined {
            transform: translateX(-4px);
          }
        }
      }
    }

    .choice-footer {
      margin-top: 40px;
      text-align: center;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      
      p {
        font-size: 16px;
        color: #cbd5e1;
        font-weight: 600;
      }
    }

    .login-link {
      color: var(--brand-light);
      text-decoration: none;
      margin-right: 6px;
      font-weight: 800;
      transition: var(--transition);

      &:hover {
        text-decoration: underline;
        color: white;
      }
    }
  `]
})
export class RegisterChoiceComponent {}
