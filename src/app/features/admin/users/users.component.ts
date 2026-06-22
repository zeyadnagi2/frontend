import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserRole } from '../../../core/models';

interface ManagedUser {
  id: string;
  name: string;
  username: string;
  phone: string;
  email: string;
  branch: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="users-container fade-in">
      <!-- Header -->
      <div class="flex-between mb-4 header-section">
        <div>
          <h1 class="page-title">إدارة حسابات المستخدمين والموظفين</h1>
          <p class="page-subtitle">تعديل حالات الحسابات، البحث عن موظفي الفروع، وتفعيل/تعطيل صلاحيات الدخول للنظام</p>
        </div>
        <div class="users-count-card">
          <span class="count">{{ filteredUsers.length }}</span>
          <span class="label">حسابات نشطة / معطلة</span>
        </div>
      </div>

      <!-- Filters Toolbar Card -->
      <div class="card toolbar-card mb-4">
        <div class="toolbar-grid">
          <!-- Search input -->
          <div class="form-group mb-0">
            <label for="search-input">البحث بالاسم أو رقم الهاتف</label>
            <div class="search-input-wrapper">
              <span class="material-symbols-outlined search-icon">search</span>
              <input 
                type="text" 
                id="search-input" 
                [(ngModel)]="searchQuery" 
                (ngModelChange)="applyFilters()" 
                class="form-control has-search-icon" 
                placeholder="ابحث بالاسم، اسم المستخدم، الهاتف..."
              />
            </div>
          </div>

          <!-- Role filter -->
          <div class="form-group mb-0">
            <label for="role-filter">تصفية حسب الدور الوظيفي</label>
            <select 
              id="role-filter" 
              [(ngModel)]="selectedRoleFilter" 
              (change)="applyFilters()" 
              class="form-control select-control"
            >
              <option value="">جميع الأدوار الوظيفية</option>
              <option *ngFor="let role of allRoles" [value]="role">{{ role }}</option>
            </select>
          </div>

          <!-- Status filter -->
          <div class="form-group mb-0">
            <label for="status-filter">حالة الحساب</label>
            <select 
              id="status-filter" 
              [(ngModel)]="selectedStatusFilter" 
              (change)="applyFilters()" 
              class="form-control select-control"
            >
              <option value="">جميع الحالات</option>
              <option value="active">نشط فقط</option>
              <option value="inactive">معطل فقط</option>
            </select>
          </div>

          <!-- Quick Action -->
          <div class="flex-end-button">
            <button class="btn btn-primary" (click)="resetFilters()">
              <span class="material-symbols-outlined">restart_alt</span>
              <span>إعادة تعيين الفلاتر</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Users Grid/Table Card -->
      <div class="card table-card">
        <div class="table-responsive">
          <table class="table-custom">
            <thead>
              <tr>
                <th>كود المستخدم</th>
                <th>الاسم الكامل</th>
                <th>اسم المستخدم</th>
                <th>رقم الهاتف</th>
                <th>البريد الإلكتروني</th>
                <th>الفرع</th>
                <th>الدور الوظيفي</th>
                <th class="text-center">الحالة</th>
                <th class="text-center">إجراءات التحكم</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers">
                <td class="font-bold text-muted">{{ user.id }}</td>
                <td>
                  <div class="flex-gap-2">
                    <div class="avatar" [ngClass]="getAvatarClass(user.role)">
                      {{ user.name.charAt(0) }}
                    </div>
                    <div>
                      <div class="font-bold user-name-text">{{ user.name }}</div>
                      <div class="text-xs text-muted">تسجيل: {{ user.createdAt | date:'yyyy-MM-dd' }}</div>
                    </div>
                  </div>
                </td>
                <td class="font-bold text-blue">{{ user.username }}</td>
                <td>{{ user.phone }}</td>
                <td class="text-sm">{{ user.email }}</td>
                <td>{{ user.branch }}</td>
                <td>
                  <span class="badge" [ngClass]="getRoleBadgeClass(user.role)">
                    {{ user.role }}
                  </span>
                </td>
                <td class="text-center">
                  <span class="status-indicator-badge" [class.active-indicator]="user.isActive" [class.inactive-indicator]="!user.isActive">
                    {{ user.isActive ? 'نشط ومفعل' : 'معطل وموقوف' }}
                  </span>
                </td>
                <td class="text-center">
                  <label class="switch-toggle">
                    <input 
                      type="checkbox" 
                      [checked]="user.isActive" 
                      (change)="toggleUserStatus(user.id)"
                    />
                    <span class="slider-round"></span>
                  </label>
                </td>
              </tr>

              <!-- Empty State -->
              <tr *ngIf="filteredUsers.length === 0">
                <td colspan="9" class="text-center py-5">
                  <div class="empty-state-wrapper">
                    <span class="material-symbols-outlined empty-icon">group_off</span>
                    <h3>لم يتم العثور على مستخدمين</h3>
                    <p class="text-muted text-sm mt-1">تأكد من كتابة الاسم بشكل صحيح أو تغيير معايير البحث وتصفية الأدوار.</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .users-container {
      padding: 0 0 24px 0;
    }

    .header-section {
      align-items: flex-start;
    }

    .page-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--primary);
    }

    .page-subtitle {
      font-size: 14px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .users-count-card {
      background-color: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 10px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: var(--shadow-sm);

      .count {
        font-size: 24px;
        font-weight: 800;
        color: var(--brand);
      }

      .label {
        font-size: 12px;
        font-weight: 600;
        color: var(--text-muted);
      }
    }

    .toolbar-grid {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 16px;
      align-items: flex-end;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .search-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;

      .search-icon {
        position: absolute;
        right: 12px;
        color: var(--text-muted);
      }

      .has-search-icon {
        padding-right: 40px !important;
      }
    }

    .flex-end-button {
      display: flex;
      justify-content: flex-end;
      height: 44px;

      button {
        width: 100%;
        height: 100%;
      }
    }

    .mb-0 {
      margin-bottom: 0 !important;
    }

    .select-control {
      cursor: pointer;
    }

    /* Avatars */
    .avatar {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      color: white;
      font-size: 14px;
      box-shadow: var(--shadow-sm);
    }

    .avatar-admin { background-color: #334155; }
    .avatar-branch { background-color: var(--color-printed); }
    .avatar-operations { background-color: var(--color-accepted); }
    .avatar-accountant { background-color: var(--color-warehouse); }
    .avatar-courier { background-color: var(--color-delivery); }
    .avatar-customer { background-color: var(--brand); }
    .avatar-default { background-color: #64748b; }

    .user-name-text {
      color: var(--text-title);
      font-size: 14.5px;
    }

    /* Status Indicators */
    .status-indicator-badge {
      display: inline-block;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 700;
      border-radius: var(--radius-full);

      &.active-indicator {
        background-color: #ecfdf5;
        color: #065f46;
        border: 1px solid #a7f3d0;
      }

      &.inactive-indicator {
        background-color: #fef2f2;
        color: #991b1b;
        border: 1px solid #fca5a5;
      }
    }

    /* Toggle Switch Component */
    .switch-toggle {
      position: relative;
      display: inline-block;
      width: 52px;
      height: 26px;
      cursor: pointer;

      input {
        opacity: 0;
        width: 0;
        height: 0;
      }

      .slider-round {
        position: absolute;
        cursor: pointer;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: #cbd5e1;
        transition: .3s;
        border-radius: 34px;

        &::before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .3s;
          border-radius: 50%;
          box-shadow: var(--shadow-sm);
        }
      }

      input:checked + .slider-round {
        background-color: var(--color-delivered);
      }

      input:focus + .slider-round {
        box-shadow: 0 0 1px var(--color-delivered);
      }

      input:checked + .slider-round::before {
        transform: translateX(26px);
      }
    }

    .empty-state-wrapper {
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .empty-icon {
        font-size: 50px;
        color: var(--text-muted);
        margin-bottom: 12px;
      }
      
      h3 {
        font-size: 16px;
        color: var(--text-title);
        margin-bottom: 4px;
      }
    }

    .text-blue {
      color: var(--brand);
    }
  `]
})
export class UsersComponent implements OnInit {
  allUsers: ManagedUser[] = [];
  filteredUsers: ManagedUser[] = [];

  searchQuery = '';
  selectedRoleFilter = '';
  selectedStatusFilter = '';

  allRoles = Object.values(UserRole);

  ngOnInit() {
    this.initMockUsers();
    this.applyFilters();
  }

  private initMockUsers() {
    this.allUsers = [
      {
        id: 'U1001',
        name: 'أحمد مدير النظام',
        username: 'أحمد_المدير',
        phone: '01012345671',
        email: 'admin@express.com',
        branch: 'الإدارة العامة - القاهرة',
        role: UserRole.Admin,
        isActive: true,
        createdAt: new Date('2026-01-10')
      },
      {
        id: 'U1002',
        name: 'عمر مدير فرع الجيزة',
        username: 'عمر_الفرع',
        phone: '01112345672',
        email: 'omar.branch@express.com',
        branch: 'فرع الجيزة الرئيسي',
        role: UserRole.BranchManager,
        isActive: true,
        createdAt: new Date('2026-02-15')
      },
      {
        id: 'U1003',
        name: 'كريم مسؤول تشغيل',
        username: 'كريم_التشغيل',
        phone: '01212345673',
        email: 'kareem.ops@express.com',
        branch: 'فرع القاهرة - مدينة نصر',
        role: UserRole.Operations,
        isActive: true,
        createdAt: new Date('2026-03-01')
      },
      {
        id: 'U1004',
        name: 'خالد محاسب الفرع',
        username: 'خالد_الحسابات',
        phone: '01012345674',
        email: 'khaled.acc@express.com',
        branch: 'فرع الإسكندرية الرئيسي',
        role: UserRole.Accountant,
        isActive: true,
        createdAt: new Date('2026-03-20')
      },
      {
        id: 'U1005',
        name: 'أيمن أمين مخزن الفرع',
        username: 'أيمن_المخزن',
        phone: '01512345675',
        email: 'ayman.wh@express.com',
        branch: 'فرع القاهرة - مدينة نصر',
        role: UserRole.WarehouseKeeper,
        isActive: true,
        createdAt: new Date('2026-04-05')
      },
      {
        id: 'U1006',
        name: 'محمد علي المندوب',
        username: 'courier_mohamed',
        phone: '01112345676',
        email: 'mohamed.courier@express.com',
        branch: 'فرع القاهرة - المعادي',
        role: UserRole.Courier,
        isActive: true,
        createdAt: new Date('2026-04-12')
      },
      {
        id: 'U1007',
        name: 'متجر الأناقة للملابس',
        username: 'merchant_shop',
        phone: '01212345677',
        email: 'anaka.store@gmail.com',
        branch: 'الإدارة العامة - القاهرة',
        role: UserRole.Customer,
        isActive: true,
        createdAt: new Date('2026-05-02')
      },
      {
        id: 'U1008',
        name: 'سارة خدمة العملاء',
        username: 'سارة_خدمة_العملاء',
        phone: '01012345678',
        email: 'sara.cs@express.com',
        branch: 'الإدارة العامة - القاهرة',
        role: UserRole.CustomerService,
        isActive: false,
        createdAt: new Date('2026-05-18')
      },
      {
        id: 'U1009',
        name: 'سوق إلكترونيات مصر',
        username: 'egypt_electronics',
        phone: '01099887766',
        email: 'electronics@egypt.com',
        branch: 'فرع الجيزة الرئيسي',
        role: UserRole.Customer,
        isActive: false,
        createdAt: new Date('2026-05-25')
      }
    ];
  }

  applyFilters() {
    this.filteredUsers = this.allUsers.filter(user => {
      const matchesSearch = 
        user.name.includes(this.searchQuery) ||
        user.username.includes(this.searchQuery) ||
        user.phone.includes(this.searchQuery) ||
        user.email.includes(this.searchQuery) ||
        user.id.includes(this.searchQuery);

      const matchesRole = !this.selectedRoleFilter || user.role === this.selectedRoleFilter;

      const matchesStatus = 
        !this.selectedStatusFilter || 
        (this.selectedStatusFilter === 'active' && user.isActive) ||
        (this.selectedStatusFilter === 'inactive' && !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  toggleUserStatus(userId: string) {
    const user = this.allUsers.find(u => u.id === userId);
    if (user) {
      user.isActive = !user.isActive;
      this.applyFilters();
    }
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedRoleFilter = '';
    this.selectedStatusFilter = '';
    this.applyFilters();
  }

  getAvatarClass(role: UserRole): string {
    switch (role) {
      case UserRole.Admin: return 'avatar-admin';
      case UserRole.BranchManager: return 'avatar-branch';
      case UserRole.Operations: return 'avatar-operations';
      case UserRole.Accountant: return 'avatar-accountant';
      case UserRole.Courier: return 'avatar-courier';
      case UserRole.Customer: return 'avatar-customer';
      default: return 'avatar-default';
    }
  }

  getRoleBadgeClass(role: UserRole): string {
    switch (role) {
      case UserRole.Admin: return 'badge-wait';
      case UserRole.BranchManager: return 'badge-printed';
      case UserRole.Operations: return 'badge-accepted';
      case UserRole.Accountant: return 'badge-warehouse';
      case UserRole.Courier: return 'badge-delivery';
      case UserRole.Customer: return 'badge-distributed';
      default: return 'badge-wait';
    }
  }
}
