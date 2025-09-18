import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, User, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import type { CartItemWithProduct } from "@/lib/types";
import type { User as UserType } from "@shared/schema";

interface HeaderProps {
  onCartOpen: () => void;
  onAdminToggle: () => void;
  isAdminView: boolean;
  user?: UserType;
}

export default function Header({ onCartOpen, onAdminToggle, isAdminView, user }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useLocation();

  const { data: cartItems = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ['/api/cart']
  });

  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/">
              <h1 className="text-2xl font-serif font-bold text-primary cursor-pointer" data-testid="logo">
                ArtCraft Studio
              </h1>
            </Link>
          </div>
          
          {/* Search Bar - Only show in customer view */}
          {!isAdminView && (
            <div className="flex-1 max-w-lg mx-8">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search for crafts, artwork..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10"
                    data-testid="input-search"
                  />
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
              </form>
            </div>
          )}
          
          {/* Navigation */}
          <nav className="flex items-center space-x-6">
            {!isAdminView && (
              <>
                <Link href="/" className="text-foreground hover:text-primary transition-colors">
                  Shop
                </Link>
                <Link href="/?category=all" className="text-foreground hover:text-primary transition-colors">
                  Categories
                </Link>
                
                {/* Cart */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onCartOpen}
                  className="relative"
                  data-testid="button-cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center animate-bounce" data-testid="text-cart-count">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </>
            )}
            
            {/* User Menu */}
            <Button variant="ghost" size="icon" data-testid="button-account">
              <User className="h-5 w-5" />
            </Button>
            
            {/* Admin Toggle */}
            <Button
              onClick={onAdminToggle}
              className={isAdminView ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}
              data-testid="button-admin-toggle"
            >
              {isAdminView ? <User className="h-4 w-4 mr-2" /> : <Settings className="h-4 w-4 mr-2" />}
              {isAdminView ? "Customer View" : "Admin View"}
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
