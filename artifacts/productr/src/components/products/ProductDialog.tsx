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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  useCreateProduct, 
  useUpdateProduct, 
  getGetProductsQueryKey, 
  Product,
  ProductInputProductType
} from "@workspace/api-client-react";
import { queryClient } from "@/lib/query-client";
import { toast } from "sonner";
import { Loader2, UploadCloud, X, Plus } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(1, "Please enter product name"),
  productType: z.enum([
    ProductInputProductType.Foods,
    ProductInputProductType.Electronics,
    ProductInputProductType.Clothes,
    ProductInputProductType.Beauty_Products,
    ProductInputProductType.Others,
  ]),
  quantityStock: z.coerce.number().min(0, "Must be positive"),
  mrp: z.coerce.number().min(0, "Must be positive"),
  sellingPrice: z.coerce.number().min(0, "Must be positive"),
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

export default function ProductDialog({ product, open, onOpenChange }: ProductDialogProps) {
  const isEditing = !!product;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormValues>({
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
      form.reset({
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
      form.reset({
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
  }, [open, product, form]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentImages = form.getValues("images") || [];
    
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newImages = [...form.getValues("images"), event.target.result as string];
          form.setValue("images", newImages);
        }
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (indexToRemove: number) => {
    const currentImages = form.getValues("images") || [];
    form.setValue(
      "images",
      currentImages.filter((_, index) => index !== indexToRemove)
    );
  };

  const onSubmit = (data: ProductFormValues) => {
    if (isEditing) {
      updateProduct.mutate(
        { id: product.id, data },
        {
          onSuccess: () => {
            toast.success("Product updated successfully");
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Failed to update product");
          }
        }
      );
    } else {
      createProduct.mutate(
        { data },
        {
          onSuccess: () => {
            toast.success("Product created successfully");
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
            onOpenChange(false);
          },
          onError: () => {
            toast.error("Failed to create product");
          }
        }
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Product Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="Enter product name" {...field} className={form.formState.errors.name ? "border-destructive" : ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={ProductInputProductType.Foods}>Foods</SelectItem>
                        <SelectItem value={ProductInputProductType.Electronics}>Electronics</SelectItem>
                        <SelectItem value={ProductInputProductType.Clothes}>Clothes</SelectItem>
                        <SelectItem value={ProductInputProductType.Beauty_Products}>Beauty Products</SelectItem>
                        <SelectItem value={ProductInputProductType.Others}>Others</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="brandName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter brand" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantityStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Stock</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mrp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MRP (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sellingPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Selling Price (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exchangeEligible"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm md:col-span-2">
                    <div className="space-y-0.5">
                      <FormLabel>Exchange Eligible</FormLabel>
                      <p className="text-[0.8rem] text-muted-foreground">
                        Can this product be exchanged after purchase?
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <label className="text-sm font-medium leading-none">Upload Product Images</label>
              
              <div 
                className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 flex flex-col items-center justify-center gap-2 bg-muted/10 hover:bg-muted/20 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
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
                />
              </div>

              {form.watch("images") && form.watch("images").length > 0 && (
                <div className="flex flex-wrap gap-4 mt-4">
                  {form.watch("images").map((img, idx) => (
                    <div key={idx} className="relative group rounded-md overflow-hidden border border-border shadow-sm w-24 h-24">
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-destructive/90 text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center w-24 h-24 rounded-md border border-dashed border-primary/50 text-primary hover:bg-primary/5 transition-colors gap-1 text-xs font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Add More
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90 min-w-[120px]">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isEditing ? "Save Changes" : "Add Product"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
