export type CourierPaymentHandlingType =
  | 'TransferToSenderCustomerBrand'
  | 'TransferToShippingOffice'
  | 'Cash';

export interface CourierOrderFilter {
  search?: string;
  status?: string[];
  areaId?: string;
  customerId?: string;
  paymentHandlingType?: CourierPaymentHandlingType;
  fromDate?: string;
  toDate?: string;
  page: number;
  pageSize: number;
}

export interface CourierPaymentRequest {
  paymentHandlingType: CourierPaymentHandlingType;
  collectedAmount?: number;
  shippingFeeCollected?: number;
  directTransferAmount?: number;
  transferReference?: string;
  paymentProofAttachmentId?: string;
  note?: string;
}

export interface CourierDashboardKPIs {
  todayAssigned: number;
  deliveredCount: number;
  deliverySuccessRate: number;
  postponedCount: number;
  returnedCount: number;
  failedCount: number;
  cashCollected: number;
  cashPendingHandover: number;
  transferredToSender: number;
  transferredToOffice: number;
  commission: number;
  debt: number;
  lastClosingSummary: string;
}

export interface CourierLedgerEntry {
  id: string;
  date: Date;
  description: string;
  amount: number;
  type: 'cash' | 'transfer' | 'commission' | 'settlement';
  referenceId?: string;
}
