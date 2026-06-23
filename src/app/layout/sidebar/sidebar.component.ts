import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/models';

interface SidebarItem {
  label: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() isCollapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();
  filteredMenuItems: SidebarItem[] = [];

  menuItems: SidebarItem[] = [
    { label: 'لوحة التحكم', path: '/dashboard', icon: 'dashboard' },
    { label: 'الشحنات', path: '/shipments', icon: 'local_shipping' },
    { label: 'المخزن', path: '/warehouse', icon: 'inventory_2' },
    { label: 'التوزيع', path: '/distribution', icon: 'assignment' },
    { label: 'المناديب', path: '/couriers', icon: 'directions_bike' },
    { label: 'العملاء', path: '/customers', icon: 'people' },
    { label: 'الوكلاء', path: '/agents', icon: 'handshake' },
    { label: 'الحسابات', path: '/finance', icon: 'payments' },
    { label: 'التسعير', path: '/pricing', icon: 'sell' },
    { label: 'التقارير', path: '/reports', icon: 'analytics' },
    { label: 'الصلاحيات', path: '/permissions', icon: 'admin_panel_settings' },
    { label: 'الإشعارات', path: '/notifications', icon: 'notifications' },
    { label: 'المساعد الذكي', path: '/ai-assistant', icon: 'chat' }
  ];

  constructor(private authService: AuthService, private router: Router) {
    this.authService.currentUser$.subscribe(() => {
      this.filteredMenuItems = this.buildMenuItems();
    });
    this.filteredMenuItems = this.buildMenuItems();
  }

  private buildMenuItems(): SidebarItem[] {
    const user = this.authService.currentUserValue;
    if (!user) return [];

    // Couriers see their dedicated portal pages
    if (user.role === UserRole.Courier) {
      return [
        { label: 'لوحة تحكم المندوب', path: '/courier/dashboard', icon: 'dashboard' },
        { label: 'طلبات المندوب', path: '/courier/orders', icon: 'local_shipping' },
        { label: 'مسح الباركود', path: '/courier/scan', icon: 'qr_code_scanner' },
        { label: 'تقارير المندوب', path: '/courier/reports', icon: 'analytics' },
        { label: 'حساب المندوب', path: '/courier/account', icon: 'manage_accounts' }
      ];
    }

    // Customers see shipments, notifications and AI assistant
    if (user.role === UserRole.Customer) {
      return this.menuItems.filter(item => 
        item.path === '/shipments' || item.path === '/notifications' || item.path === '/ai-assistant'
      );
    }

    // System Admin sees all pages including Admin Users management
    if (user.role === UserRole.Admin) {
      return [
        ...this.menuItems,
        { label: 'إدارة المستخدمين', path: '/admin/users', icon: 'manage_accounts' }
      ];
    }

    // Other internal roles (BranchManager, Operations, Accountant, WarehouseKeeper, Agent, CustomerService)
    // see standard pages, but permissions is restricted to Admin
    return this.menuItems.filter(item => {
      if (item.path === '/permissions') {
        return user.role === UserRole.Admin;
      }
      return true;
    });
  }

  trackByPath(_index: number, item: SidebarItem): string {
    return item.path;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
