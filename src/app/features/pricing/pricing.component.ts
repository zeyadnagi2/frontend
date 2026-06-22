import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

interface PriceRule {
  id: string;
  governorate: string;
  baseDeliveryFee: number;
  courierCommission: number;
  returnFee: number;
  transitDays: number;
}

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss']
})
export class PricingComponent {
  rules: PriceRule[] = [
    { id: 'R1', governorate: 'القاهرة الكبرى (القاهرة/الجيزة)', baseDeliveryFee: 45, courierCommission: 15, returnFee: 10, transitDays: 1 },
    { id: 'R2', governorate: 'الإسكندرية', baseDeliveryFee: 55, courierCommission: 18, returnFee: 15, transitDays: 2 },
    { id: 'R3', governorate: 'مدن القناة والشرقية', baseDeliveryFee: 60, courierCommission: 20, returnFee: 15, transitDays: 2 },
    { id: 'R4', governorate: 'الدلتا ووجه بحري', baseDeliveryFee: 65, courierCommission: 22, returnFee: 20, transitDays: 2 },
    { id: 'R5', governorate: 'محافظات الصعيد (شمال/وسط)', baseDeliveryFee: 75, courierCommission: 25, returnFee: 25, transitDays: 3 },
    { id: 'R6', governorate: 'محافظات الصعيد (الجنوب)', baseDeliveryFee: 85, courierCommission: 30, returnFee: 30, transitDays: 4 },
    { id: 'R7', governorate: 'المحافظات الحدودية والمناطق النائية', baseDeliveryFee: 110, courierCommission: 45, returnFee: 40, transitDays: 5 }
  ];

  selectedRule: PriceRule | null = null;

  constructor(private toastService: ToastService) {}

  editRule(rule: PriceRule) {
    this.selectedRule = { ...rule };
  }

  saveRule() {
    if (!this.selectedRule) return;
    
    const idx = this.rules.findIndex(r => r.id === this.selectedRule?.id);
    if (idx !== -1) {
      this.rules[idx] = this.selectedRule;
      this.selectedRule = null;
      this.toastService.show('تم تحديث قواعد التسعير وعمولات التوصيل بنجاح!', 'success');
    }
  }

  cancelEdit() {
    this.selectedRule = null;
  }
}
