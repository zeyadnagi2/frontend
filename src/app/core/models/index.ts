export enum UserRole {
  Admin = 'مدير النظام',
  BranchManager = 'مدير الفرع',
  Operations = 'التشغيل',
  CustomerService = 'خدمة العملاء',
  Accountant = 'الحسابات',
  WarehouseKeeper = 'المخزن',
  Courier = 'المندوب',
  Agent = 'الوكيل',
  Customer = 'العميل'
}

export enum ShipmentStatus {
  Pending = 'انتظار',
  Accepted = 'مقبولة',
  Printed = 'مطبوعة',
  InWarehouse = 'في المخزن',
  Distributed = 'موزعة',
  OutForDelivery = 'خرج للتسليم',
  Delivered = 'تم التسليم',
  PartiallyDelivered = 'تسليم جزئي',
  Delayed = 'مؤجلة',
  Returned = 'مرتجعة',
  ReturnedInWarehouse = 'مرتجع في المخزن',
  ReturnedToSender = 'مرتجع تم تسليمه للراسل',
  Cancelled = 'ملغاة'
}

export enum PaymentStatus {
  Pending = 'انتظار',
  Collected = 'تم التحصيل',
  NotCollected = 'لم يتم التحصيل',
  Returned = 'مرتجع'
}

export enum SettlementStatus {
  Pending = 'انتظار',
  Settled = 'تم السداد',
  Unsettled = 'لم يتم السداد'
}

export interface Shipment {
  id: string; // رقم البوليصة
  customerName: string; // العميل الراسل
  receiverName: string; // اسم المستلم
  receiverPhone: string; // رقم هاتف المستلم
  governorate: string; // المحافظة
  region: string; // المنطقة
  address: string; // العنوان
  content: string; // محتوى الشحنة
  codAmount: number; // قيمة الشحنة
  shippingFee: number; // قيمة الشحن
  piecesCount: number; // عدد القطع
  weight: number; // الوزن
  isExchange: boolean; // شحنة استبدال
  notes?: string; // ملاحظات
  courierId?: string; // المندوب المعين
  courierName?: string;
  agentId?: string; // الوكيل المعين
  agentName?: string;
  status: ShipmentStatus; // حالة الشحنة
  paymentStatus: PaymentStatus; // حالة التحصيل
  settlementStatus: SettlementStatus; // حالة السداد
  shelfLocation?: string; // الرف أو الرفوف
  createdDate: Date;
  timeline: ShipmentTimelineEvent[];
}

export interface ShipmentTimelineEvent {
  status: ShipmentStatus;
  notes: string;
  timestamp: Date;
  user: string;
  role: UserRole;
}

export interface WarehouseShelf {
  id: string; // كود الرف
  name: string; // اسم الرف
  branchName: string; // الفرع
  regionName: string; // المنطقة
  maxCapacity: number; // السعة القصوى للشحنات
  currentCount: number; // عدد الشحنات الحالي
}

export interface Courier {
  id: string;
  name: string;
  phone: string;
  governorate: string;
  regions: string[];
  totalAssigned: number;
  totalDelivered: number;
  totalReturned: number;
  totalDelayed: number;
  totalCollected: number; // إجمالي التحصيلات
  walletBalance: number; // العهدة الحالية
  debt: number; // المديونية الحالية
  commission: number; // عمولات المندوب
  status?: string;
}

export interface Customer {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  address: string;
  branch: string;
  priceListName: string;
  status: 'نشط' | 'موقوف';
  integrationType: 'API' | 'منصة' | 'يدوي';
  balance: number; // رصيد الحساب المالي
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  governorate: string;
  commissionRate: number; // نسبة عمولة الوكيل
  totalShipments: number;
  balance: number; // رصيد الوكيل
}

export interface FinanceTransaction {
  id: string;
  type: 'وارد' | 'منصرف';
  category: string; // تصنيف المصروفات أو الإيرادات
  amount: number;
  date: Date;
  description: string;
  referenceId?: string; // رقم الفاتورة أو الشحنة المرتبطة
  status: 'مدفوعة' | 'غير مدفوعة';
}

export interface PriceRule {
  id: string;
  governorate: string;
  region: string;
  baseWeight: number; // الوزن الأساسي
  basePrice: number; // سعر الشحن الأساسي
  extraWeightFee: number; // سعر الكيلو الإضافي
  extraPieceFee: number; // سعر القطعة الإضافية
  exchangePrice: number; // سعر شحنة الاستبدال
  customCustomerId?: string; // إذا كان سعر خاص لعميل معين
}

export interface PermissionRole {
  role: UserRole;
  permissions: {
    view: boolean;
    add: boolean;
    edit: boolean;
    delete: boolean;
    approve: boolean;
    print: boolean;
    export: boolean;
  };
}

export interface AuditLog {
  id: string;
  username: string;
  role: UserRole;
  action: string;
  timestamp: Date;
  details: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  body: string;
  timestamp: Date;
  read: boolean;
  channels: {
    whatsapp: boolean;
    sms: boolean;
    email: boolean;
    push: boolean;
  };
}

export type AccountType = 'Admin' | 'Customer' | 'Courier';

export interface LoginRequest {
  accountType: AccountType;
  username: string;
  password: string;
}

export interface CustomerRegisterRequest {
  fullName: string;
  username: string;
  phoneNumber: string;
  password: string;
  brandName: string;
  address: string;
  returnsAddress: string;
  allowReceiverInspection: boolean;
}

export interface CourierRegisterFormValue {
  fullName: string;
  username: string;
  phoneNumber: string;
  password: string;
  nationalId: string;
  address: string;
  nationalIdImage: File;
  driverLicenseImage: File;
}

