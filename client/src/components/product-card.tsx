import { useState } from "react";
import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      return apiRequest("POST", "/api/cart", {
        productId,
        quantity: 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Added to Cart",
        description: `${product.title} has been added to your cart.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart",
        variant: "destructive",
      });
    }
  });

  const handleAddToCart = () => {
    addToCartMutation.mutate(product.id);
  };

  const handleToggleLike = () => {
    setIsLiked(!isLiked);
  };

  const mainImage = product.images?.[0] || "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300";

  return (
    <Card className="product-card overflow-hidden hover:shadow-xl transition-shadow group" data-testid={`card-product-${product.id}`}>
      <div className="relative overflow-hidden">
        <img
          src={mainImage}
          alt={product.title}
          className="product-image w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-product-${product.id}`}
        />
        {product.type === "digital" && (
          <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground" data-testid={`badge-digital-${product.id}`}>
            Digital Download
          </Badge>
        )}
        {product.stockQuantity === 0 && product.type === "physical" && (
          <Badge variant="destructive" className="absolute top-2 right-2" data-testid={`badge-sold-out-${product.id}`}>
            Sold Out
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleToggleLike}
          className="absolute top-2 left-2 bg-background/80 hover:bg-background"
          data-testid={`button-like-${product.id}`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
        </Button>
      </div>
      
      <CardContent className="p-4">
        <h4 className="font-semibold text-lg mb-2" data-testid={`text-title-${product.id}`}>
          {product.title}
        </h4>
        <p className="text-muted-foreground text-sm mb-2" data-testid={`text-artist-${product.id}`}>
          by {product.artist}
        </p>
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2" data-testid={`text-description-${product.id}`}>
          {product.description}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold" data-testid={`text-price-${product.id}`}>
            ${parseFloat(product.price).toFixed(2)}
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending || (product.type === "physical" && product.stockQuantity === 0)}
            className="hover:bg-primary/90"
            data-testid={`button-add-cart-${product.id}`}
          >
            {addToCartMutation.isPending ? (
              <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
