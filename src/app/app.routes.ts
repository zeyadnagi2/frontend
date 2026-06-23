import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/auth/auth.guard';
import { UserRole } from './core/models';

// Lazy-load components where possible or import directly since they are standalone
export const routes: Routes = [
  {
    path: 'login',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./features/auth/register/register-choice.component').then(m => m.RegisterChoiceComponent)
  },
  {
    path: 'auth/register/customer',
    loadComponent: () => import('./features/auth/register/customer-register.component').then(m => m.CustomerRegisterComponent)
  },
  {
    path: 'auth/register/courier',
    loadComponent: () => import('./features/auth/register/courier-register.component').then(m => m.CourierRegisterComponent)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'shipments',
        loadComponent: () => import('./features/shipments/shipments-list.component').then(m => m.ShipmentsListComponent)
      },
      {
        path: 'shipments/create',
        loadComponent: () => import('./features/shipments/shipment-form.component').then(m => m.ShipmentFormComponent)
      },
      {
        path: 'shipments/edit/:id',
        loadComponent: () => import('./features/shipments/shipment-form.component').then(m => m.ShipmentFormComponent)
      },
      {
        path: 'shipments/details/:id',
        loadComponent: () => import('./features/shipments/shipment-details.component').then(m => m.ShipmentDetailsComponent)
      },
      {
        path: 'warehouse',
        loadComponent: () => import('./features/warehouse/warehouse.component').then(m => m.WarehouseComponent)
      },
      {
        path: 'distribution',
        loadComponent: () => import('./features/distribution/distribution.component').then(m => m.DistributionComponent)
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/customers/customers.component').then(m => m.CustomersComponent)
      },
      {
        path: 'couriers',
        loadComponent: () => import('./features/couriers/couriers.component').then(m => m.CouriersComponent)
      },
      {
        path: 'finance',
        loadComponent: () => import('./features/finance/finance.component').then(m => m.FinanceComponent)
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'permissions',
        loadComponent: () => import('./features/permissions/permissions.component').then(m => m.PermissionsComponent)
      },
      {
        path: 'ai-assistant',
        loadComponent: () => import('./features/ai-assistant/ai-assistant.component').then(m => m.AiAssistantComponent)
      },
      {
        path: 'pricing',
        loadComponent: () => import('./features/pricing/pricing.component').then(m => m.PricingComponent)
      },
      {
        path: 'agents',
        loadComponent: () => import('./features/agents/agents.component').then(m => m.AgentsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'admin/users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent),
        canActivate: [authGuard],
        data: { roles: [UserRole.Admin] }
      },
      {
        path: 'courier',
        loadChildren: () => import('./features/courier/courier.routes').then(m => m.courierRoutes)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
