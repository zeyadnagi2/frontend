import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, UserSession } from '../../core/auth/auth.service';
import { UserRole } from '../../core/models';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {
  currentUser: UserSession | null = null;
  showUserMenu = false;
  showNotifications = false;
  
  roles = Object.values(UserRole);
  
  notifications = [
    { id: '1', title: 'شحنة جديدة بانتظار المراجعة', time: 'منذ 5 دقائق', read: false },
    { id: '2', title: 'المندوب محمد علي يطلب تقفيل الوردية', time: 'منذ 20 دقيقة', read: false },
    { id: '3', title: 'تم تسوية مستحقات متجر الأناقة', time: 'منذ ساعتين', read: true }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }

  switchRole(role: UserRole) {
    if (this.currentUser) {
      this.authService.login(this.currentUser.username, role).subscribe();
      this.showUserMenu = false;
    }
  }

  logout() {
    this.authService.logout();
    this.showUserMenu = false;
    this.router.navigate(['/auth/login']);
  }

  getUnreadCount() {
    return this.notifications.filter(n => !n.read).length;
  }

  markAllRead() {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
  }
}
