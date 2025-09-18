import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Grid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/product-card";
import { useLocation } from "wouter";
import type { Product, Category } from "@shared/schema";

export default function Home() {
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [location] = useLocation();
  
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const searchQuery = urlParams.get('search') || '';
  const categoryFilter = urlParams.get('category') || '';

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories']
  });

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products', { category: categoryFilter, search: searchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (categoryFilter && categoryFilter !== 'all') {
        params.append('category', categoryFilter);
      }
      if (searchQuery) {
        params.append('search', searchQuery);
      }
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      return response.json();
    }
  });

  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });

  return (
    <div>
      {/* Hero Section */}
      {!searchQuery && !categoryFilter && (
        <section className="bg-secondary py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-4xl font-serif font-bold text-foreground mb-4" data-testid="text-hero-title">
                Discover Unique Handmade Treasures
              </h2>
              <p className="text-xl text-muted-foreground mb-8" data-testid="text-hero-subtitle">
                From handcrafted jewelry to stunning artwork, find one-of-a-kind pieces made with love
              </p>
              <Button 
                size="lg" 
                data-testid="button-explore"
                onClick={() => {
                  const productsSection = document.querySelector('[data-testid="text-products-title"]');
                  productsSection?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Explore Collection
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Featured Categories */}
      {!searchQuery && !categoryFilter && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-3xl font-serif font-bold text-center mb-12" data-testid="text-categories-title">
              Shop by Category
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Card key={category.id} className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group" data-testid={`card-category-${category.id}`}>
                  <img
                    src={getCategoryImage(category.name)}
                    alt={category.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-lg" data-testid={`text-category-name-${category.id}`}>
                      {category.name}
                    </h4>
                    <p className="text-muted-foreground text-sm" data-testid={`text-category-count-${category.id}`}>
                      {products.filter(p => p.categoryId === category.id).length} items
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Product Gallery */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-serif font-bold" data-testid="text-products-title">
              {searchQuery ? `Search Results for "${searchQuery}"` : 
               categoryFilter ? `${categories.find(c => c.id === categoryFilter)?.name || 'Category'} Products` : 
               'Featured Products'}
            </h3>
            <div className="flex items-center space-x-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48" data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Sort by: Featured</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                  data-testid="button-grid-view"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                  data-testid="button-list-view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden" data-testid={`skeleton-${i}`}>
                  <div className="w-full h-48 bg-muted animate-pulse" />
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-muted animate-pulse rounded" />
                    <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
                    <div className="h-3 bg-muted animate-pulse rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="text-center py-12" data-testid="text-no-products">
              <p className="text-muted-foreground text-lg">
                {searchQuery || categoryFilter ? 'No products found matching your criteria.' : 'No products available.'}
              </p>
            </div>
          ) : (
            <div className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
              : "space-y-6"
            }>
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {sortedProducts.length > 0 && (
            <div className="text-center mt-12">
              <Button variant="secondary" size="lg" data-testid="button-load-more">
                Load More Products
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function getCategoryImage(categoryName: string): string {
  const images = {
    "Pottery & Ceramics": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    "Artwork & Paintings": "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    "Jewelry": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    "Textiles": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  };
  
  return images[categoryName as keyof typeof images] || images["Artwork & Paintings"];
}
