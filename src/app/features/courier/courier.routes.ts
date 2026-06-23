import { Routes } from '@angular/router';

export const courierRoutes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/courier-dashboard.page').then(m => m.CourierDashboardPage)
  },
  {
    path: 'orders',
    loadComponent: () => import('./orders/courier-orders.page').then(m => m.CourierOrdersPage)
  },
  {
    path: 'orders/:id',
    loadComponent: () => import('./orders/courier-order-details.page').then(m => m.CourierOrderDetailsPage)
  },
  {
    path: 'scan',
    loadComponent: () => import('./scan/courier-scan.page').then(m => m.CourierScanPage)
  },
  {
    path: 'reports',
    loadComponent: () => import('./reports/courier-reports.page').then(m => m.CourierReportsPage)
  },
  {
    path: 'account',
    loadComponent: () => import('./account/courier-account.page').then(m => m.CourierAccountPage)
  }
];
