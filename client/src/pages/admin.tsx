import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Package, ShoppingCart, Users, Settings, Eye, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProductForm from "@/components/product-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products']
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Product Deleted",
        description: "Product has been successfully deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    }
  });

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    totalProducts: products.length,
    activeListings: products.filter(p => p.isActive).length,
    digitalDownloads: products.filter(p => p.type === 'digital').length,
    revenue: products.reduce((sum, product) => sum + parseFloat(product.price), 0)
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProductMutation.mutate(id);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Admin Sidebar */}
      <div className="w-64 bg-card border-r border-border">
        <div className="p-6">
          <h2 className="text-xl font-serif font-bold text-primary" data-testid="text-admin-title">
            Admin Dashboard
          </h2>
        </div>
        <nav className="mt-6">
          {ADMIN_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-6 py-3 text-left hover:bg-muted transition-colors ${
                activeTab === item.id ? 'bg-muted text-primary' : 'text-foreground'
              }`}
              data-testid={`button-nav-${item.id}`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Admin Main Content */}
      <div className="flex-1 bg-background">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-serif font-bold" data-testid="text-page-title">
              {ADMIN_NAV_ITEMS.find(item => item.id === activeTab)?.label}
            </h1>
            {activeTab === 'products' && (
              <Button data-testid="button-add-product">
                <Package className="h-4 w-4 mr-2" />
                Add New Product
              </Button>
            )}
          </div>

          {activeTab === 'products' && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card data-testid="stat-total-products">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Total Products</p>
                        <p className="text-2xl font-bold">{stats.totalProducts}</p>
                      </div>
                      <Package className="text-primary text-2xl" />
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-active-listings">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Active Listings</p>
                        <p className="text-2xl font-bold">{stats.activeListings}</p>
                      </div>
                      <Eye className="text-primary text-2xl" />
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-digital-downloads">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Digital Downloads</p>
                        <p className="text-2xl font-bold">{stats.digitalDownloads}</p>
                      </div>
                      <Settings className="text-primary text-2xl" />
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="stat-revenue">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Total Value</p>
                        <p className="text-2xl font-bold">${stats.revenue.toFixed(2)}</p>
                      </div>
                      <BarChart3 className="text-primary text-2xl" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Product Form */}
              <div className="mb-8">
                <ProductForm />
              </div>

              <Separator className="my-8" />

              {/* Product List */}
              <Card data-testid="products-table">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Existing Products</CardTitle>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64"
                        data-testid="input-search-products"
                      />
                      <Button variant="outline" data-testid="button-filter">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex items-center justify-center h-32">
                      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Stock</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredProducts.map((product) => (
                          <TableRow key={product.id} data-testid={`row-product-${product.id}`}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <img
                                  src={product.images?.[0] || "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"}
                                  alt={product.title}
                                  className="w-12 h-12 object-cover rounded"
                                  data-testid={`img-product-${product.id}`}
                                />
                                <div>
                                  <p className="font-medium" data-testid={`text-product-title-${product.id}`}>
                                    {product.title}
                                  </p>
                                  <p className="text-sm text-muted-foreground" data-testid={`text-product-type-${product.id}`}>
                                    {product.type === "digital" ? "Digital Download" : "Physical Product"}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell data-testid={`text-product-category-${product.id}`}>
                              {product.categoryId || "Uncategorized"}
                            </TableCell>
                            <TableCell data-testid={`text-product-price-${product.id}`}>
                              ${parseFloat(product.price).toFixed(2)}
                            </TableCell>
                            <TableCell data-testid={`text-product-stock-${product.id}`}>
                              {product.type === "digital" ? "∞" : product.stockQuantity}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={product.isActive ? "default" : "secondary"}
                                data-testid={`badge-status-${product.id}`}
                              >
                                {product.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Edit"
                                  data-testid={`button-edit-${product.id}`}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="View"
                                  data-testid={`button-view-${product.id}`}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Delete"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  disabled={deleteProductMutation.isPending}
                                  data-testid={`button-delete-${product.id}`}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}

                  <div className="flex items-center justify-between mt-6">
                    <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                      Showing 1-{filteredProducts.length} of {products.length} products
                    </p>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" data-testid="button-prev">
                        Previous
                      </Button>
                      <Button variant="outline" size="sm" className="bg-primary text-primary-foreground">
                        1
                      </Button>
                      <Button variant="outline" size="sm" data-testid="button-next">
                        Next
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab !== 'products' && (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground text-lg">
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} functionality coming soon...
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
