import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsCardComponent } from '../../shared/components/stats-card/stats-card.component';
import { ShipmentService } from '../../core/services/shipment.service';
import { CourierService } from '../../core/services/courier.service';
import { CustomerService } from '../../core/services/customer.service';
import { FinanceService } from '../../core/services/finance.service';
import { Shipment, ShipmentStatus } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, StatsCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  todayDate = new Date();
  // 10 KPIs
  newToday = 0;
  delivered = 0;
  returned = 0;
  delayed = 0;
  totalCollected = 0;
  customerReceivables = 0;
  courierDebts = 0;
  monthlyRevenue = 0;
  monthlyExpenses = 0;
  netProfit = 0;

  // Chart data
  topCouriers: any[] = [];
  topCustomers: any[] = [];
  statusCounts: { name: string; count: number; pct: number; color: string }[] = [];
  regionalReturns: { name: string; rate: number }[] = [];
  collectionsTrend: { day: string; amount: number; pct: number }[] = [];

  constructor(
    private shipmentService: ShipmentService,
    private courierService: CourierService,
    private customerService: CustomerService,
    private financeService: FinanceService
  ) {}

  ngOnInit() {
    this.calculateMetrics();
  }

  private calculateMetrics() {
    // 1. Get shipments
    this.shipmentService.getShipments().subscribe(shipments => {
      this.newToday = shipments.filter(s => 
        s.status === ShipmentStatus.Pending || 
        s.status === ShipmentStatus.Accepted || 
        s.status === ShipmentStatus.Printed
      ).length;

      this.delivered = shipments.filter(s => s.status === ShipmentStatus.Delivered).length;
      this.returned = shipments.filter(s => s.status === ShipmentStatus.Returned || s.status === ShipmentStatus.ReturnedToSender).length;
      this.delayed = shipments.filter(s => s.status === ShipmentStatus.Delayed).length;
      
      // Collections
      this.totalCollected = shipments
        .filter(s => s.status === ShipmentStatus.Delivered || s.status === ShipmentStatus.PartiallyDelivered)
        .reduce((sum, s) => sum + s.codAmount, 0);

      // Shipping revenues
      this.monthlyRevenue = shipments
        .filter(s => s.status === ShipmentStatus.Delivered || s.status === ShipmentStatus.PartiallyDelivered)
        .reduce((sum, s) => sum + s.shippingFee, 0) + 12400; // adding base mock revenue

      // Status distributions
      const statusMap: Record<string, { count: number; color: string }> = {
        'انتظار / مقبول': { count: 0, color: 'var(--color-accepted)' },
        'في المخزن': { count: 0, color: 'var(--color-warehouse)' },
        'قيد التوصيل': { count: 0, color: 'var(--color-delivery)' },
        'تم التسليم': { count: 0, color: 'var(--color-delivered)' },
        'مرتجع / ملغى': { count: 0, color: 'var(--color-returned)' }
      };

      shipments.forEach(s => {
        if (s.status === ShipmentStatus.Pending || s.status === ShipmentStatus.Accepted || s.status === ShipmentStatus.Printed) {
          statusMap['انتظار / مقبول'].count++;
        } else if (s.status === ShipmentStatus.InWarehouse) {
          statusMap['في المخزن'].count++;
        } else if (s.status === ShipmentStatus.Distributed || s.status === ShipmentStatus.OutForDelivery) {
          statusMap['قيد التوصيل'].count++;
        } else if (s.status === ShipmentStatus.Delivered || s.status === ShipmentStatus.PartiallyDelivered) {
          statusMap['تم التسليم'].count++;
        } else {
          statusMap['مرتجع / ملغى'].count++;
        }
      });

      const total = shipments.length || 1;
      this.statusCounts = Object.entries(statusMap).map(([name, val]) => ({
        name,
        count: val.count,
        pct: Math.round((val.count / total) * 100),
        color: val.color
      }));
    });

    // 2. Get couriers
    this.courierService.getCouriers().subscribe(couriers => {
      this.courierDebts = couriers.reduce((sum, c) => sum + c.walletBalance + c.debt, 0);
      
      // Top 3 Couriers
      this.topCouriers = couriers
        .map(c => ({ name: c.name, completed: c.totalDelivered, pct: Math.round((c.totalDelivered / (c.totalAssigned || 1)) * 100) }))
        .sort((a, b) => b.completed - a.completed)
        .slice(0, 3);
    });

    // 3. Get customers
    this.customerService.getCustomers().subscribe(customers => {
      this.customerReceivables = customers.filter(c => c.balance > 0).reduce((sum, c) => sum + c.balance, 0);
      
      // Top 3 Customers
      this.topCustomers = customers
        .map(c => ({ name: c.businessName, balance: c.balance, pct: Math.round((c.balance / 20000) * 100) }))
        .slice(0, 3);
    });

    // 4. Get finance
    this.financeService.getTransactions().subscribe(txs => {
      this.monthlyExpenses = txs.filter(t => t.type === 'منصرف').reduce((sum, t) => sum + t.amount, 0) + 4200; // adding base mock expenses
      this.netProfit = this.monthlyRevenue - this.monthlyExpenses;
    });

    // Regional Returns (Mock)
    this.regionalReturns = [
      { name: 'القاهرة - مدينة نصر', rate: 5 },
      { name: 'الجيزة - الهرم', rate: 12 },
      { name: 'الإسكندرية - سيدي بشر', rate: 18 },
      { name: 'القليوبية - بنها', rate: 8 }
    ];

    // Collections Trend (Mock)
    this.collectionsTrend = [
      { day: 'السبت', amount: 12000, pct: 40 },
      { day: 'الأحد', amount: 18000, pct: 60 },
      { day: 'الإثنين', amount: 24500, pct: 85 },
      { day: 'الثلاثاء', amount: 15400, pct: 52 },
      { day: 'الأربعاء', amount: 30000, pct: 100 }
    ];
  }
}
