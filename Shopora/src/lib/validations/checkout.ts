import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),
  address: z
    .string()
    .trim()
    .min(8, "Please enter a complete street address")
    .max(250, "Address is too long"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(60, "City name is too long"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(60, "State name is too long"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
