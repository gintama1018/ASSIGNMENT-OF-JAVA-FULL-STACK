import { useState } from "react";
import { useLocation } from "wouter";
import { 
  useGetProducts, 
  getGetProductsQueryKey, 
  useDeleteProduct, 
  usePublishProduct, 
  useUnpublishProduct,
  Product
} from "@workspace/api-client-react";
import { queryClient } from "@/lib/query-client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, CheckCircle2, XCircle, Grid } from "lucide-react";
import { toast } from "sonner";
import DeleteProductDialog from "./DeleteProductDialog";
import ProductDialog from "./ProductDialog";
import { Badge } from "@/components/ui/badge";

export default function ProductCard({ product }: { product: Product }) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const deleteProduct = useDeleteProduct();
  const publishProduct = usePublishProduct();
  const unpublishProduct = useUnpublishProduct();

  const handlePublishToggle = () => {
    if (product.isPublished) {
      unpublishProduct.mutate(
        { id: product.id },
        {
          onSuccess: () => {
            toast.success("Product unpublished");
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
          },
          onError: () => toast.error("Failed to unpublish product"),
        }
      );
    } else {
      publishProduct.mutate(
        { id: product.id },
        {
          onSuccess: () => {
            toast.success("Product published");
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
          },
          onError: () => toast.error("Failed to publish product"),
        }
      );
    }
  };

  const images = product.images && product.images.length > 0 ? product.images : ["https://placehold.co/600x400?text=No+Image"];

  return (
    <>
      <Card className="overflow-hidden flex flex-col h-full bg-card hover-elevate transition-all border-border shadow-sm">
        {/* Image Carousel Area */}
        <div className="relative aspect-video bg-muted group">
          <img 
            src={images[currentImageIndex]} 
            alt={product.name}
            className="w-full h-full object-cover transition-opacity duration-300"
          />
          
          {product.isPublished ? (
            <Badge className="absolute top-2 right-2 bg-green-500 hover:bg-green-600 border-transparent text-white font-medium shadow-sm">
              Published
            </Badge>
          ) : (
            <Badge variant="secondary" className="absolute top-2 right-2 shadow-sm font-medium">
              Draft
            </Badge>
          )}

          {images.length > 1 && (
            <>
              <div className="absolute inset-0 flex items-center justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="h-8 w-8 rounded-full bg-background/80 hover:bg-background/90"
                  onClick={(e) => { e.preventDefault(); setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1)); }}
                >
                  <span className="sr-only">Previous</span>
                  {"<"}
                </Button>
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="h-8 w-8 rounded-full bg-background/80 hover:bg-background/90"
                  onClick={(e) => { e.preventDefault(); setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1)); }}
                >
                  <span className="sr-only">Next</span>
                  {">"}
                </Button>
              </div>
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${idx === currentImageIndex ? "w-4 bg-primary" : "w-1.5 bg-primary/30"}`}
                    onClick={(e) => { e.preventDefault(); setCurrentImageIndex(idx); }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <CardContent className="p-4 flex-1 flex flex-col">
          <div className="mb-4">
            <h3 className="font-bold text-lg leading-tight line-clamp-1 text-foreground" title={product.name}>{product.name}</h3>
            <p className="text-sm text-muted-foreground font-medium">{product.brandName || "Unknown Brand"}</p>
          </div>

          <div className="space-y-2 text-sm mt-auto mb-6 bg-muted/30 p-3 rounded-lg border border-border/50">
            <div className="flex justify-between items-center pb-1.5 border-b border-border/50">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium text-foreground">{product.productType}</span>
            </div>
            <div className="flex justify-between items-center pb-1.5 border-b border-border/50">
              <span className="text-muted-foreground">Stock</span>
              <span className="font-medium text-foreground">{product.quantityStock} units</span>
            </div>
            <div className="flex justify-between items-center pb-1.5 border-b border-border/50">
              <span className="text-muted-foreground">Price (MRP)</span>
              <div className="text-right">
                <span className="font-bold text-primary">₹{product.sellingPrice.toLocaleString()}</span>
                {product.mrp > product.sellingPrice && (
                  <span className="text-xs text-muted-foreground line-through ml-2">₹{product.mrp.toLocaleString()}</span>
                )}
              </div>
            </div>
            <div className="flex justify-between items-center pb-1.5 border-b border-border/50">
              <span className="text-muted-foreground">Images</span>
              <span className="font-medium text-foreground">{images.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Exchange</span>
              <span className="font-medium text-foreground">{product.exchangeEligible ? "YES" : "NO"}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-auto">
            <Button 
              variant={product.isPublished ? "outline" : "default"} 
              className={`flex-1 ${!product.isPublished ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}
              onClick={handlePublishToggle}
              disabled={publishProduct.isPending || unpublishProduct.isPending}
            >
              {product.isPublished ? (
                <>
                  <XCircle className="w-4 h-4 mr-2" />
                  Unpublish
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Publish
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => setIsEditDialogOpen(true)}
              className="text-foreground hover:text-primary hover:border-primary"
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => setIsDeleteDialogOpen(true)}
              className="text-destructive hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <ProductDialog 
        product={product} 
        open={isEditDialogOpen} 
        onOpenChange={setIsEditDialogOpen} 
      />

      <DeleteProductDialog 
        product={product}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </>
  );
}
