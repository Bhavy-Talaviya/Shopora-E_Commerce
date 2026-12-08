export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export interface ProductVariant {
  name: string;
  value: string;
  price?: number;
  stock: number;
  sku?: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  subcategory?: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
  averageRating: number;
  numReviews: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemClient {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  variant?: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  variant?: string;
  quantity: number;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  changedByRole: UserRole;
  reason?: string;
  changedAt: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddress;
  paymentMethod: "COD";
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  cancellationReason?: string;
  rejectionReason?: string;
  returnReason?: string;
  returnDecisionReason?: string;
  stockRestored: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
