import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

interface Agent {
  id: string;
  name: string;
  branch: string;
  governorate: string;
  totalCollected: number;
  commissionRate: number;
  status: string;
}

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agents.component.html',
  styleUrls: ['./agents.component.scss']
})
export class AgentsComponent {
  agents: Agent[] = [
    { id: 'AG01', name: 'البرق للشحن السريع', branch: 'فرع طنطا الرئيسي', governorate: 'الغربية', totalCollected: 18400, commissionRate: 5, status: 'نشط' },
    { id: 'AG02', name: 'الوكيل الذهبي للخدمات اللوجستية', branch: 'فرع المنصورة الرئيسي', governorate: 'الدقهلية', totalCollected: 24600, commissionRate: 5, status: 'نشط' },
    { id: 'AG03', name: 'إكسبريس الصعيد للتوصيل', branch: 'فرع أسيوط الرئيسي', governorate: 'أسيوط', totalCollected: 12800, commissionRate: 6, status: 'نشط' },
    { id: 'AG04', name: 'الأصدقاء للشحن والتحصيل', branch: 'فرع بنها', governorate: 'القليوبية', totalCollected: 0, commissionRate: 4.5, status: 'موقوف مؤقتاً' }
  ];

  constructor(private toastService: ToastService) {}

  settleAgent(agent: Agent) {
    if (agent.totalCollected === 0) {
      this.toastService.show('لا توجد مبالغ غير مسواة حالياً لهذا الوكيل!', 'warning');
      return;
    }
    const commission = (agent.totalCollected * agent.commissionRate) / 100;
    const net = agent.totalCollected - commission;
    this.toastService.show(`تم تسوية حساب ${agent.name}: تم توريد صافي ${net} ج.م للخزينة بنجاح (العمولة: ${commission} ج.م).`, 'success');
    
    // Reset collections
    agent.totalCollected = 0;
  }
}
