import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface SystemNotification {
  id: string;
  title: string;
  body: string;
  time: Date;
  read: boolean;
  type: 'shipment' | 'finance' | 'warning' | 'info';
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent {
  notifications: SystemNotification[] = [
    { id: 'N1', title: 'تم تسليم الشحنة EXP100002', body: 'المندوب أحمد محمود قام بتحديث حالة الشحنة إلى "تم التسليم" وتحصيل مبلغ 1,500 ج.م.', time: new Date(Date.now() - 1800000), read: false, type: 'shipment' },
    { id: 'N2', title: 'توريد كاش وتصفية عهدة', body: 'المندوب محمد علي قام بتوريد مبلغ 24,500 ج.م إلى الخزينة الرئيسية لتسوية حسابه اليومي.', time: new Date(Date.now() - 3600000), read: false, type: 'finance' },
    { id: 'N3', title: 'تحذير: رف تخزين ممتلئ!', body: 'تجاوزت نسبة امتلاء الرف R-B2 بالمخزن الرئيسي حد 85%، يرجى التخفيف وتعديل المسارات.', time: new Date(Date.now() - 7200000), read: true, type: 'warning' },
    { id: 'N4', title: 'عميل جديد مسجل بالربط المباشر API', body: 'قام متجر "دار الكتب" بتفعيل حسابه وتوليد مفاتيح الربط البرمجي لشحن المنتجات تلقائياً.', time: new Date(Date.now() - 86400000), read: true, type: 'info' }
  ];

  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
  }

  deleteNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }
}
