import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PermissionRole, UserRole, AuditLog } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PermissionsService {
  private rolePermissionsSubject = new BehaviorSubject<PermissionRole[]>([]);
  public rolePermissions$: Observable<PermissionRole[]> = this.rolePermissionsSubject.asObservable();

  private auditLogsSubject = new BehaviorSubject<AuditLog[]>([]);
  public auditLogs$: Observable<AuditLog[]> = this.auditLogsSubject.asObservable();

  constructor() {
    this.initMockPermissions();
    this.initMockAuditLogs();
  }

  private initMockPermissions() {
    const data: PermissionRole[] = [
      {
        role: UserRole.Admin,
        permissions: { view: true, add: true, edit: true, delete: true, approve: true, print: true, export: true }
      },
      {
        role: UserRole.BranchManager,
        permissions: { view: true, add: true, edit: true, delete: false, approve: true, print: true, export: true }
      },
      {
        role: UserRole.Operations,
        permissions: { view: true, add: true, edit: true, delete: false, approve: true, print: true, export: false }
      },
      {
        role: UserRole.CustomerService,
        permissions: { view: true, add: true, edit: true, delete: false, approve: false, print: false, export: false }
      },
      {
        role: UserRole.Accountant,
        permissions: { view: true, add: true, edit: true, delete: false, approve: true, print: true, export: true }
      },
      {
        role: UserRole.WarehouseKeeper,
        permissions: { view: true, add: false, edit: true, delete: false, approve: false, print: true, export: false }
      },
      {
        role: UserRole.Courier,
        permissions: { view: true, add: false, edit: false, delete: false, approve: false, print: false, export: false }
      },
      {
        role: UserRole.Agent,
        permissions: { view: true, add: false, edit: false, delete: false, approve: false, print: false, export: false }
      },
      {
        role: UserRole.Customer,
        permissions: { view: true, add: true, edit: false, delete: false, approve: false, print: true, export: false }
      }
    ];
    this.rolePermissionsSubject.next(data);
  }

  private initMockAuditLogs() {
    const data: AuditLog[] = [
      { id: 'L001', username: 'أحمد مدير النظام', role: UserRole.Admin, action: 'تحديث صلاحيات', timestamp: new Date(Date.now() - 7200000), details: 'تحديث صلاحيات دور "التشغيل" لتشمل التصدير' },
      { id: 'L002', username: 'عمر المخزن', role: UserRole.WarehouseKeeper, action: 'إسكان شحنة', timestamp: new Date(Date.now() - 3600000), details: 'تخزين الشحنة EXP100008 في الرف R-A1' },
      { id: 'L003', username: 'كريم تشغيل', role: UserRole.Operations, action: 'تعيين مندوب', timestamp: new Date(Date.now() - 1800000), details: 'تعيين المندوب محمد علي للشحنة EXP100012' },
      { id: 'L004', username: 'خالد الحسابات', role: UserRole.Accountant, action: 'صرف مستحقات', timestamp: new Date(Date.now() - 900000), details: 'تسوية وصرف مبلغ 12,000 ج.م للعميل متجر الأناقة' }
    ];
    this.auditLogsSubject.next(data);
  }

  getPermissions(): Observable<PermissionRole[]> {
    return this.rolePermissions$;
  }

  getAuditLogs(): Observable<AuditLog[]> {
    return this.auditLogs$;
  }

  updatePermission(roleName: UserRole, permissionKey: keyof PermissionRole['permissions'], value: boolean): void {
    const list = this.rolePermissionsSubject.value.map(rp => {
      if (rp.role === roleName) {
        return {
          ...rp,
          permissions: {
            ...rp.permissions,
            [permissionKey]: value
          }
        };
      }
      return rp;
    });
    this.rolePermissionsSubject.next(list);

    // Log the change
    const newLog: AuditLog = {
      id: `L00${this.auditLogsSubject.value.length + 1}`,
      username: 'أحمد مدير النظام',
      role: UserRole.Admin,
      action: 'تعديل مصفوفة الصلاحيات',
      timestamp: new Date(),
      details: `تعديل صلاحية "${permissionKey}" لدور "${roleName}" إلى ${value ? 'مفعل' : 'معطل'}`
    };
    this.auditLogsSubject.next([newLog, ...this.auditLogsSubject.value]);
  }
}
