import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { LoginRequest, CustomerRegisterRequest } from '../models';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
  correlationId: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  login(payload: LoginRequest): Observable<ApiResponse<any>> {
    // Map account type to appropriate display name and mock role
    let name = 'المستخدم';
    let role = 'مدير النظام';

    if (payload.accountType === 'Customer') {
      name = 'متجر الأناقة (عميل)';
      role = 'العميل';
    } else if (payload.accountType === 'Courier') {
      name = 'محمد علي (مندوب)';
      role = 'المندوب';
    } else {
      // For Admin accountType, check if username matches other roles for testing convenience
      if (payload.username.includes('فرع')) {
        role = 'مدير الفرع';
        name = 'عمر (مدير فرع)';
      } else if (payload.username.includes('تشغيل')) {
        role = 'التشغيل';
        name = 'كريم (التشغيل)';
      } else if (payload.username.includes('حسابات')) {
        role = 'الحسابات';
        name = 'خالد (الحسابات)';
      } else if (payload.username.includes('مخزن')) {
        role = 'المخزن';
        name = 'أيمن (أمين المخزن)';
      } else if (payload.username.includes('خدمة')) {
        role = 'خدمة العملاء';
        name = 'سارة (خدمة العملاء)';
      } else {
        role = 'مدير النظام';
        name = 'أحمد (مدير النظام)';
      }
    }

    const mockSession = {
      username: payload.username,
      name: name,
      role: role,
      token: 'mock-jwt-token-express-logistics-v2'
    };

    return of({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      data: mockSession,
      errors: [],
      correlationId: 'corr-login-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    }).pipe(delay(800));
  }

  registerCustomer(payload: CustomerRegisterRequest): Observable<ApiResponse<any>> {
    return of({
      success: true,
      message: 'تم تسجيل حساب العميل بنجاح بانتظار التفعيل من قبل الإدارة',
      data: payload,
      errors: [],
      correlationId: 'corr-reg-cust-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    }).pipe(delay(1000));
  }

  registerCourier(formData: FormData): Observable<ApiResponse<any>> {
    return of({
      success: true,
      message: 'تم تقديم طلب تسجيل المندوب بنجاح وجارٍ مراجعة الأوراق الثبوتية ورخصة القيادة من الإدارة',
      data: null,
      errors: [],
      correlationId: 'corr-reg-cour-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    }).pipe(delay(1200));
  }

  refreshToken(): Observable<ApiResponse<string>> {
    return of({
      success: true,
      message: 'تم تحديث التوكن بنجاح',
      data: 'new-mock-jwt-token',
      errors: [],
      correlationId: 'corr-ref-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    }).pipe(delay(200));
  }

  logout(): Observable<ApiResponse<boolean>> {
    return of({
      success: true,
      message: 'تم تسجيل الخروج بنجاح',
      data: true,
      errors: [],
      correlationId: 'corr-logout-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    });
  }

  getCurrentUser(): Observable<ApiResponse<any>> {
    return of({
      success: true,
      message: 'تم جلب بيانات المستخدم بنجاح',
      data: {
        username: 'أحمد_المدير',
        role: 'مدير النظام',
        email: 'admin@express.com'
      },
      errors: [],
      correlationId: 'corr-me-' + Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    });
  }
}
