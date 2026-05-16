import { useState } from "react";
import { useGetProducts, getGetProductsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, Grid, PackageOpen } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import ProductDialog from "@/components/products/ProductDialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function Products() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const { data: products, isLoading } = useGetProducts(
    { status: 'all' },
    {
      query: {
        queryKey: getGetProductsQueryKey({ status: 'all' }),
      }
    }
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-1">Manage your entire product catalog.</p>
        </div>
        <Button 
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Products
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="flex flex-col h-[450px] bg-card rounded-xl border border-border shadow-sm overflow-hidden">
              <Skeleton className="w-full h-48 rounded-none" />
              <div className="p-4 flex-1 flex flex-col gap-4">
                <div>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <div className="space-y-2 mt-auto">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="flex gap-2 mt-4">
                  <Skeleton className="h-10 flex-1" />
                  <Skeleton className="h-10 w-10" />
                  <Skeleton className="h-10 w-10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
          <div className="bg-primary/10 p-4 rounded-full mb-4">
            <PackageOpen className="w-12 h-12 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-2">Feels a little empty over here...</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            You haven't added any products yet. Get started by adding your first product to your catalog.
          </p>
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add your Products
          </Button>
        </div>
      )}

      <ProductDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </div>
  );
}
