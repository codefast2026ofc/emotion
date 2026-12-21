export type AvailabilityStatus =
  | "AVAILABLE"
  | "OUT_OF_STOCK"
  | "PENDING_VALIDATION"
  | "DISCONTINUED";

export type ProductReviewStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export interface ProductVariant {
  label: string;
  color?: string | null;
  size?: string | null;
  sku?: string | null;
  imageUrl?: string | null;
}

export interface ProductSpecs {
  powerWatts?: number | null;
  battery?: string | null;
  declaredRangeKm?: number | null;
  rangeNote?: string | null;
  maxSpeedKmh?: number | null;
  speedNote?: string | null;
  chargingTimeHours?: string | null;
  weightKg?: number | null;
  dimensionsCm?: string | null;
  frameMaterial?: string | null;
  brakes?: string | null;
  tires?: string | null;
  maxLoadKg?: number | null;
  warrantySummary?: string | null;
  includedAccessories?: string | null;
  lithiumShippingRestricted?: boolean;
  packageWeightKg?: number | null;
  packageDimensionsCm?: string | null;
}

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  priceCents: number | null;
  promoPriceCents: number | null;
  installmentsMax: number | null;
  installmentsInterestFree: boolean;
  stockQuantity: number | null;
  availability: AvailabilityStatus;
  featured: boolean;
  published: boolean;
  dataValidated: boolean;
  manufacturer: string;
  variants?: ProductVariant[];
  images: ProductImage[];
  specs: ProductSpecs;
  // Campos estritamente internos (admin) — nunca expostos na loja pública
  costCents?: number | null;
  costSource?: "SUPPLIER_DISCOUNT_ESTIMATE" | "MANUAL" | null;
  supplierDiscountPercent?: number | null;
  supplierReferencePriceCents?: number | null;
  supplierSourceUrl?: string | null;
  supplierFulfillment?: boolean;
  reviewStatus?: ProductReviewStatus;
  reviewNotes?: string | null;
  updatedAt: string;
  createdAt: string;
}

export type PublicProduct = Omit<
  Product,
  | "costCents"
  | "costSource"
  | "supplierDiscountPercent"
  | "supplierReferencePriceCents"
  | "supplierSourceUrl"
  | "supplierFulfillment"
  | "reviewStatus"
  | "reviewNotes"
>;

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  active: boolean;
  order: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string | null;
  imageAlt: string;
  active: boolean;
  position: "HOME_HERO" | "HOME_SECONDARY";
}

export interface Coupon {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED_CENTS";
  value: number;
  minOrderCents: number | null;
  active: boolean;
  expiresAt: string | null;
}

export interface InstitutionalPage {
  slug: string;
  title: string;
  metaDescription: string;
  sections: { heading: string; body: string }[];
  pendingValidationNote?: string;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

export interface CompanyInfo {
  brandName: string;
  legalName: string;
  cnpj: string | null;
  stateRegistration: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  businessHours: string | null;
  shippingPolicySummary: string | null;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PAYMENT_CONFIRMED"
  | "PREPARING_DISPATCH"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderEvent {
  at: string;
  type: string;
  message: string;
  actor: "SYSTEM" | "ADMIN" | "PAYMENT_WEBHOOK" | "CARRIER_WEBHOOK";
}

export interface Order {
  id: string;
  orderNumber: string;
  idempotencyKey: string;
  status: OrderStatus;
  customer: {
    fullName: string;
    cpf: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  items: OrderItem[];
  subtotalCents: number;
  discountCents: number;
  couponCode: string | null;
  shippingCents: number | null;
  shippingCarrier: string | null;
  shippingDeadlineDays: number | null;
  shippingPendingQuote: boolean;
  totalCents: number;
  paymentProvider: string | null;
  paymentExternalId: string | null;
  paymentPixCopyPaste?: string | null;
  paymentPixQrCode?: string | null;
  paymentExpiresAt?: string | null;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  trackingCode: string | null;
  trackingUrl: string | null;
  events: OrderEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreDatabase {
  company: CompanyInfo;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  coupons: Coupon[];
  faq: FaqItem[];
  institutionalPages: InstitutionalPage[];
  orders: Order[];
  auditLogs: {
    id: string;
    at: string;
    actor: string;
    action: string;
    entity: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  }[];
}

export interface ShippingQuoteOption {
  carrier: string;
  service: string;
  priceCents: number;
  estimatedBusinessDays: number | null;
  notes?: string;
}

export interface ShippingQuoteResult {
  configured: boolean;
  cep: string;
  options: ShippingQuoteOption[];
  message: string;
  batteryRestrictionNotice: string;
}
