import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  constructor() {}

  getAnswer(question: string): Observable<string> {
    const q = question.trim();
    let response = '';

    if (q.includes('عدد الشحنات') || q.includes('كم شحنة')) {
      response = 'عدد الشحنات الكلي اليوم هو 20 شحنة: تم تسليم 8 شحنات بنجاح، و3 شحنات مرتجعة، و4 شحنات خارجة للتسليم الآن، وبقية الشحنات في انتظار التوزيع أو التخزين بالرفوف.';
    } else if (q.includes('المؤجلة') || q.includes('مؤجلة')) {
      response = 'يوجد حالياً شحنتان مؤجلتان على النظام:\n1. الشحنة EXP100009 - العميل: متجر الأناقة (المستلم طلب التأجيل للغد).\n2. الشحنة EXP100019 - العميل: مكتبة النور (عدم رد المستلم).';
    } else if (q.includes('مديونية') || q.includes('مندوب عليه مديونية') || q.includes('المناديب')) {
      response = 'أعلى مندوب مديونية حالية هو "أحمد محمود" بمديونية قدرها 150 ج.م نتيجة تسوية جزئية، بينما تبلغ عهدة "محمد علي" النقدية في الحقيبة 4,200 ج.م بانتظار التوريد والتسوية اليومية.';
    } else if (q.includes('إجمالي تحصيلات') || q.includes('تحصيلات اليوم') || q.includes('التحصيلات')) {
      response = 'إجمالي التحصيلات النقدية اليوم بالخزنة بلغ 41,300 ج.م (منها 24,500 ج.م من المندوب محمد علي، و16,800 ج.م من المندوب أحمد محمود).';
    } else {
      response = 'أهلاً بك في المساعد الذكي لنظام إكسبريس. لم أفهم استفسارك بدقة.\n\nيمكنك أن تسألني الأسئلة التالية:\n• كم عدد الشحنات اليوم؟\n• اعرض الشحنات المؤجلة.\n• من أعلى مندوب عليه مديونية؟\n• ما إجمالي تحصيلات اليوم؟';
    }

    // Add a simulated network delay of 800ms
    return of(response).pipe(delay(800));
  }
}
