import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateProduct,
  useUpdateProduct,
  getGetProductsQueryKey,
  type Product,
  ProductInputProductType,
} from "@workspace/api-client-react";
import { queryClient } from "@/lib/query-client";
import { toast } from "sonner";
import { Loader2, UploadCloud, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const productSchema = z.object({
  name: z.string().min(1, "Please enter product name"),
  productType: z.enum([
    ProductInputProductType.Foods,
    ProductInputProductType.Electronics,
    ProductInputProductType.Clothes,
    ProductInputProductType.Beauty_Products,
    ProductInputProductType.Others,
  ]),
  quantityStock: z.coerce.number().min(0, "Must be 0 or more"),
  mrp: z.coerce.number().min(0, "Must be 0 or more"),
  sellingPrice: z.coerce.number().min(0, "Must be 0 or more"),
  brandName: z.string().optional().default(""),
  exchangeEligible: z.boolean().default(false),
  images: z.array(z.string()).default([]),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductDialogProps {
  product?: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="text-sm font-medium leading-none">
      {children}
      {required && <span className="text-destructive ml-1">*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[0.8rem] font-medium text-destructive">{message}</p>;
}

export default function ProductDialog({ product, open, onOpenChange }: ProductDialogProps) {
  const isEditing = !!product;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      productType: ProductInputProductType.Others,
      quantityStock: 0,
      mrp: 0,
      sellingPrice: 0,
      brandName: "",
      exchangeEligible: false,
      images: [],
    },
  });

  useEffect(() => {
    if (open && product) {
      reset({
        name: product.name,
        productType: product.productType as ProductInputProductType,
        quantityStock: product.quantityStock,
        mrp: product.mrp,
        sellingPrice: product.sellingPrice,
        brandName: product.brandName,
        exchangeEligible: product.exchangeEligible,
        images: product.images || [],
      });
    } else if (open && !product) {
      reset({
        name: "",
        productType: ProductInputProductType.Others,
        quantityStock: 0,
        mrp: 0,
        sellingPrice: 0,
        brandName: "",
        exchangeEligible: false,
        images: [],
      });
    }
  }, [open, product, reset]);

  const images = watch("images");
  const exchangeEligible = watch("exchangeEligible");
  const productType = watch("productType");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setValue("images", [...(watch("images") || []), event.target.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (idx: number) => {
    setValue("images", (watch("images") || []).filter((_, i) => i !== idx));
  };

  const onSubmit = (data: ProductFormValues) => {
    const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });

    if (isEditing) {
      updateProduct.mutate(
        { id: product.id, data },
        {
          onSuccess: () => { toast.success("Product updated"); invalidate(); onOpenChange(false); },
          onError: () => toast.error("Failed to update product"),
        },
      );
    } else {
      createProduct.mutate(
        { data },
        {
          onSuccess: () => { toast.success("Product added"); invalidate(); onOpenChange(false); },
          onError: () => toast.error("Failed to add product"),
        },
      );
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{isEditing ? "Edit Product" : "Add Product"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Product Name */}
            <div className="md:col-span-2 space-y-2">
              <FieldLabel required>Product Name</FieldLabel>
              <Input
                {...register("name")}
                placeholder="Enter product name"
                className={cn(errors.name && "border-destructive focus-visible:ring-destructive")}
                data-testid="input-product-name"
              />
              <FieldError message={errors.name?.message} />
            </div>

            {/* Product Type */}
            <div className="space-y-2">
              <FieldLabel>Product Type</FieldLabel>
              <Select
                value={productType}
                onValueChange={(val) => setValue("productType", val as ProductInputProductType)}
              >
                <SelectTrigger data-testid="select-product-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ProductInputProductType.Foods}>Foods</SelectItem>
                  <SelectItem value={ProductInputProductType.Electronics}>Electronics</SelectItem>
                  <SelectItem value={ProductInputProductType.Clothes}>Clothes</SelectItem>
                  <SelectItem value={ProductInputProductType.Beauty_Products}>Beauty Products</SelectItem>
                  <SelectItem value={ProductInputProductType.Others}>Others</SelectItem>
                </SelectContent>
              </Select>
              <FieldError message={errors.productType?.message} />
            </div>

            {/* Brand Name */}
            <div className="space-y-2">
              <FieldLabel>Brand Name</FieldLabel>
              <Input {...register("brandName")} placeholder="Enter brand" data-testid="input-brand-name" />
              <FieldError message={errors.brandName?.message} />
            </div>

            {/* Quantity Stock */}
            <div className="space-y-2">
              <FieldLabel>Quantity Stock</FieldLabel>
              <Input type="number" min="0" {...register("quantityStock")} placeholder="0" data-testid="input-quantity-stock" />
              <FieldError message={errors.quantityStock?.message} />
            </div>

            {/* MRP */}
            <div className="space-y-2">
              <FieldLabel>MRP (₹)</FieldLabel>
              <Input type="number" min="0" step="0.01" {...register("mrp")} placeholder="0.00" data-testid="input-mrp" />
              <FieldError message={errors.mrp?.message} />
            </div>

            {/* Selling Price */}
            <div className="space-y-2">
              <FieldLabel>Selling Price (₹)</FieldLabel>
              <Input type="number" min="0" step="0.01" {...register("sellingPrice")} placeholder="0.00" data-testid="input-selling-price" />
              <FieldError message={errors.sellingPrice?.message} />
            </div>

            {/* Exchange Eligible */}
            <div className="md:col-span-2 flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="text-sm font-medium">Exchange Eligible</p>
                <p className="text-xs text-muted-foreground mt-0.5">Can this product be exchanged after purchase?</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={exchangeEligible}
                onClick={() => setValue("exchangeEligible", !exchangeEligible)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  exchangeEligible ? "bg-primary" : "bg-input",
                )}
                data-testid="switch-exchange-eligible"
              >
                <span
                  className={cn(
                    "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform",
                    exchangeEligible ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-3">
            <label className="text-sm font-medium leading-none">Upload Product Images</label>
            <div
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 flex flex-col items-center justify-center gap-2 bg-muted/10 hover:bg-muted/20 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              data-testid="image-upload-zone"
            >
              <UploadCloud className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground font-medium">Click to browse or drag and drop</p>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                data-testid="input-images"
              />
            </div>

            {images && images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-md overflow-hidden border border-border shadow-sm w-24 h-24">
                    <img src={img} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-destructive/90 text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                      data-testid={`button-remove-image-${idx}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center w-24 h-24 rounded-md border border-dashed border-primary/50 text-primary hover:bg-primary/5 transition-colors gap-1 text-xs font-medium"
                  data-testid="button-add-more-photos"
                >
                  <Plus className="w-4 h-4" />
                  Add More
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="min-w-[120px]" data-testid="button-submit-product">
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isEditing ? "Save Changes" : "Add Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
