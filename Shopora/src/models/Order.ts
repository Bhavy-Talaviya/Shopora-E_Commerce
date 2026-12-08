import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStatus, ShippingAddress, UserRole } from "@/types";

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  price: number;
  variant?: string;
  quantity: number;
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  changedBy: mongoose.Types.ObjectId;
  changedByRole: UserRole;
  reason?: string;
  changedAt: Date;
}

export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
  customerEmail: string;
  items: IOrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: "COD";
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  statusHistory: IStatusHistoryEntry[];
  cancellationReason?: string;
  rejectionReason?: string;
  returnReason?: string;
  returnDecisionReason?: string;
  stockRestored: boolean;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    variant: { type: String },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const ShippingAddressSchema = new Schema<ShippingAddress>(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const StatusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedByRole: {
      type: String,
      enum: ["USER", "ADMIN"],
      required: true,
    },
    reason: { type: String, trim: true },
    changedAt: { type: Date, default: Date.now, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (arr: IOrderItem[]) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    shippingAddress: {
      type: ShippingAddressSchema,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["COD"],
      default: "COD",
      required: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "PENDING",
      required: true,
    },
    statusHistory: {
      type: [StatusHistorySchema],
      default: [],
    },
    cancellationReason: { type: String, trim: true },
    rejectionReason: { type: String, trim: true },
    returnReason: { type: String, trim: true },
    returnDecisionReason: { type: String, trim: true },
    stockRestored: {
      type: Boolean,
      default: false,
      required: true,
    },
    deliveredAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ customerEmail: 1 });

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
