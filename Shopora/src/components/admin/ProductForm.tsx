"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/stores/toast-store";
import {
  productSchema,
  type ProductFormInput,
} from "@/lib/validations/product";
import type { ProductDTO } from "@/types";

interface ProductFormProps {
  initialProduct?: ProductDTO;
}

export function ProductForm({ initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);
  const [serverError, setServerError] = useState<string | null>(null);
  const [imageInput, setImageInput] = useState("");

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          slug: initialProduct.slug,
          description: initialProduct.description,
          price: initialProduct.price,
          compareAtPrice: initialProduct.compareAtPrice,
          category: initialProduct.category,
          subcategory: initialProduct.subcategory ?? "",
          brand: initialProduct.brand,
          images: initialProduct.images,
          variants: initialProduct.variants,
          stock: initialProduct.stock,
          isFeatured: initialProduct.isFeatured,
          isActive: initialProduct.isActive,
        }
      : {
          name: "",
          slug: "",
          description: "",
          price: 0,
          compareAtPrice: undefined,
          category: "",
          subcategory: "",
          brand: "",
          images: [],
          variants: [],
          stock: 10,
          isFeatured: false,
          isActive: true,
        },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control,
    name: "variants",
  });

  const images = watch("images") ?? [];

  const handleAddImage = () => {
    const trimmed = imageInput.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith("/") &&
      !trimmed.startsWith("http://") &&
      !trimmed.startsWith("https://")
    ) {
      toast("Enter a valid URL starting with https:// or /", "error");
      return;
    }
    setValue("images", [...images, trimmed], { shouldValidate: true });
    setImageInput("");
  };

  const handleRemoveImage = (index: number) => {
    setValue(
      "images",
      images.filter((_, idx) => idx !== index),
      { shouldValidate: true }
    );
  };

  const onSubmit = async (data: ProductFormInput) => {
    setServerError(null);
    const res =
      isEditing && initialProduct
        ? await updateProductAction(initialProduct._id, data)
        : await createProductAction(data);

    if (!res.success || !res.data) {
      const msg = res.error ?? "Failed to save product";
      setServerError(msg);
      toast(msg, "error");
      return;
    }

    toast(
      isEditing ? "Product updated!" : "Product created!",
      "success",
      res.data.name
    );
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="prod-name"
            className="block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            placeholder="AuraSound Studio Headphones"
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            placeholder="AuraSound"
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.brand && (
            <p className="mt-1 text-xs text-rose-600">{errors.brand.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-slug"
            className="block text-sm font-medium text-slate-700"
          >
            URL Slug (optional)
          </label>
          <input
            id="prod-slug"
            type="text"
            {...register("slug")}
            placeholder="auto-generated-from-name"
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.slug && (
            <p className="mt-1 text-xs text-rose-600">{errors.slug.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            list="shopora-categories"
            {...register("category")}
            placeholder="Electronics"
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <datalist id="shopora-categories">
            <option value="Electronics" />
            <option value="Fashion" />
            <option value="Home & Living" />
            <option value="Sports & Fitness" />
            <option value="Beauty & Personal Care" />
            <option value="Books & Stationery" />
          </datalist>
          {errors.category && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subcategory"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory (optional)
          </label>
          <input
            id="prod-subcategory"
            type="text"
            {...register("subcategory")}
            placeholder="Audio"
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Selling Price (₹)
          </label>
          <input
            id="prod-price"
            type="number"
            min={1}
            step="1"
            {...register("price")}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.price && (
            <p className="mt-1 text-xs text-rose-600">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-compare-price"
            className="block text-sm font-medium text-slate-700"
          >
            Compare-at MRP (₹, optional)
          </label>
          <input
            id="prod-compare-price"
            type="number"
            min={0}
            step="1"
            {...register("compareAtPrice")}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.compareAtPrice && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.compareAtPrice.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Total Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            min={0}
            step="1"
            {...register("stock")}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.stock && (
            <p className="mt-1 text-xs text-rose-600">{errors.stock.message}</p>
          )}
        </div>

        <div className="flex items-center gap-6 pt-6">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              {...register("isFeatured")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Featured Product
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Active in Storefront
          </label>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="prod-description"
            className="block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="prod-description"
            rows={4}
            {...register("description")}
            placeholder="Write a clear, detailed description of the product..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      {/* Product Images */}
      <div className="border-t border-slate-100 pt-6">
        <label
          htmlFor="prod-image-url"
          className="block text-sm font-bold text-slate-900"
        >
          Product Images
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Add one or more image URLs (e.g. Unsplash URLs or /images/...).
        </p>

        <div className="mt-3 flex gap-2">
          <input
            id="prod-image-url"
            type="text"
            value={imageInput}
            onChange={(e) => setImageInput(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="h-10 flex-1 rounded-xl border border-slate-300 px-3.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <Button type="button" variant="outline" onClick={handleAddImage}>
            <Plus className="h-4 w-4" />
            Add URL
          </Button>
        </div>

        {errors.images && (
          <p className="mt-1.5 text-xs text-rose-600">
            {errors.images.message}
          </p>
        )}

        {images.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="truncate text-slate-700">{url}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label="Remove image"
                  className="rounded p-1 text-rose-600 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Variants */}
      <div className="border-t border-slate-100 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Product Variants (Optional)
            </h3>
            <p className="text-xs text-slate-500">
              Add color, size, or edition variants with separate stock.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendVariant({
                name: "Color",
                value: "",
                price: undefined,
                stock: 5,
                sku: "",
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add Variant
          </Button>
        </div>

        {variantFields.length > 0 && (
          <div className="mt-4 space-y-3">
            {variantFields.map((field, idx) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Option Name
                  </label>
                  <input
                    type="text"
                    {...register(`variants.${idx}.name`)}
                    placeholder="Size / Color"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Option Value
                  </label>
                  <input
                    type="text"
                    {...register(`variants.${idx}.value`)}
                    placeholder="Matte Black"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Price Override
                  </label>
                  <input
                    type="number"
                    min={0}
                    {...register(`variants.${idx}.price`)}
                    placeholder="Optional"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    {...register(`variants.${idx}.stock`)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                  />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-600">
                      SKU
                    </label>
                    <input
                      type="text"
                      {...register(`variants.${idx}.sku`)}
                      placeholder="SKU"
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    aria-label="Remove variant"
                    className="mb-0.5 flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          <Save className="h-4 w-4" />
          {isEditing ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
