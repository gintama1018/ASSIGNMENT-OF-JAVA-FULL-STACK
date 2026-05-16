import { useState } from "react";
import { useGetProducts, getGetProductsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Grid, Package, Loader2 } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"published" | "unpublished">("published");

  const { data: publishedProducts, isLoading: isPublishedLoading } = useGetProducts(
    { status: 'published' },
    {
      query: {
        queryKey: getGetProductsQueryKey({ status: 'published' }),
      }
    }
  );

  const { data: unpublishedProducts, isLoading: isUnpublishedLoading } = useGetProducts(
    { status: 'unpublished' },
    {
      query: {
        queryKey: getGetProductsQueryKey({ status: 'unpublished' }),
      }
    }
  );

  const currentProducts = activeTab === "published" ? publishedProducts : unpublishedProducts;
  const isLoading = activeTab === "published" ? isPublishedLoading : isUnpublishedLoading;

  const EmptyState = ({ tab }: { tab: "published" | "unpublished" }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
      <div className="bg-primary/10 p-4 rounded-full mb-4">
        {tab === "published" ? (
          <Package className="w-10 h-10 text-primary" />
        ) : (
          <Grid className="w-10 h-10 text-primary" />
        )}
      </div>
      <h3 className="text-xl font-bold mb-2">
        No {tab === "published" ? "Published" : "Unpublished"} Products
      </h3>
      <p className="text-muted-foreground mb-6 max-w-sm">
        {tab === "published" 
          ? "You don't have any published products right now. Publish some drafts to see them here." 
          : "All your products are published, or you haven't created any products yet."}
      </p>
      <Link href="/products" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
        Manage Products
      </Link>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Home</h1>
          <p className="text-muted-foreground mt-1">Overview of your product catalog.</p>
        </div>
      </div>

      <Tabs 
        defaultValue="published" 
        value={activeTab} 
        onValueChange={(v) => setActiveTab(v as any)}
        className="w-full"
      >
        <TabsList className="w-full justify-start bg-transparent border-b rounded-none p-0 h-auto mb-6">
          <TabsTrigger 
            value="published" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3 font-medium text-muted-foreground data-[state=active]:text-primary"
          >
            Published ({publishedProducts?.length || 0})
          </TabsTrigger>
          <TabsTrigger 
            value="unpublished" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-6 py-3 font-medium text-muted-foreground data-[state=active]:text-primary"
          >
            Unpublished ({unpublishedProducts?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0 outline-none">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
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
                    </div>
                    <Skeleton className="h-10 w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : currentProducts && currentProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState tab={activeTab} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
