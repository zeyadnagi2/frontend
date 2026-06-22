import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../core/services/permissions.service';
import { PermissionRole, AuditLog, UserRole } from '../../core/models';

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss']
})
export class PermissionsComponent implements OnInit {
  rolePermissions: PermissionRole[] = [];
  auditLogs: AuditLog[] = [];
  
  permissionKeys: (keyof PermissionRole['permissions'])[] = [
    'view', 'add', 'edit', 'delete', 'approve', 'print', 'export'
  ];

  permissionLabels: Record<string, string> = {
    view: 'عرض',
    add: 'إضافة',
    edit: 'تعديل',
    delete: 'حذف',
    approve: 'اعتماد',
    print: 'طباعة',
    export: 'تصدير'
  };

  constructor(private permissionsService: PermissionsService) {}

  ngOnInit() {
    this.permissionsService.getPermissions().subscribe(list => {
      this.rolePermissions = list;
    });

    this.permissionsService.getAuditLogs().subscribe(logs => {
      this.auditLogs = logs;
    });
  }

  togglePermission(roleName: UserRole, key: keyof PermissionRole['permissions'], event: any) {
    const checked = event.target.checked;
    this.permissionsService.updatePermission(roleName, key, checked);
  }
}
