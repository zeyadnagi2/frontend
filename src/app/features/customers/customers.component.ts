import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../core/services/customer.service';
import { ToastService } from '../../core/services/toast.service';
import { Customer } from '../../core/models';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  searchTerm = '';
  
  // Create customer fields (simulated)
  showAddModal = false;
  newName = '';
  newBusiness = '';
  newPhone = '';
  newEmail = '';
  newAddress = '';
  newBranch = 'فرع القاهرة الرئيسي';
  newPriceList = 'قائمة القاهرة الكبرى الأساسية';
  newIntegration: 'API' | 'منصة' | 'يدوي' = 'منصة';

  constructor(
    private customerService: CustomerService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.customerService.getCustomers().subscribe(list => {
      this.customers = list;
      this.applyFilters();
    });
  }

  applyFilters() {
    if (!this.searchTerm) {
      this.filteredCustomers = [...this.customers];
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredCustomers = this.customers.filter(c => 
      c.name.toLowerCase().includes(term) ||
      c.businessName.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term)
    );
  }

  openAddModal() {
    this.showAddModal = true;
  }

  closeAddModal() {
    this.showAddModal = false;
    this.newName = '';
    this.newBusiness = '';
    this.newPhone = '';
    this.newEmail = '';
    this.newAddress = '';
  }

  submitCustomer() {
    if (!this.newName || !this.newBusiness || !this.newPhone) return;

    const newCust: Customer = {
      id: `CUST${100 + this.customers.length + 1}`,
      name: this.newName,
      businessName: this.newBusiness,
      phone: this.newPhone,
      email: this.newEmail || 'info@' + this.newBusiness.toLowerCase() + '.com',
      address: this.newAddress,
      branch: this.newBranch,
      priceListName: this.newPriceList,
      status: 'نشط',
      integrationType: this.newIntegration,
      balance: 0
    };

    this.customerService.addCustomer(newCust);
    this.toastService.show(`تم إضافة العميل الراسل الجديد: ${this.newBusiness} بنجاح!`, 'success');
    this.closeAddModal();
    this.customerService.getCustomers().subscribe(list => {
      this.customers = list;
      this.applyFilters();
    });
  }
}
