import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useLocation } from 'wouter';
import type { CartItemWithProduct } from '@/lib/types';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ clientSecret }: { clientSecret: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [email, setEmail] = useState('');
  const queryClient = useQueryClient();

  const paymentSuccessMutation = useMutation({
    mutationFn: async ({ paymentIntentId, customerEmail }: { paymentIntentId: string; customerEmail: string }) => {
      return apiRequest("POST", "/api/payment-success", {
        paymentIntentId,
        customerEmail
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase! Your order has been confirmed.",
      });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Payment Processing Error",
        description: error.message || "There was an error processing your order",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !email) {
      return;
    }

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    setIsProcessing(false);

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Handle successful payment
      paymentSuccessMutation.mutate({
        paymentIntentId: paymentIntent.id,
        customerEmail: email
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="checkout-form">
      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="your@email.com"
          data-testid="input-email"
        />
      </div>
      
      <div>
        <Label>Payment Information</Label>
        <div className="mt-2 p-3 border border-border rounded-lg">
          <PaymentElement />
        </div>
      </div>

      <Button
        type="submit"
        disabled={!stripe || !elements || !email || isProcessing || paymentSuccessMutation.isPending}
        className="w-full"
        data-testid="button-pay"
      >
        {isProcessing || paymentSuccessMutation.isPending ? (
          <div className="flex items-center">
            <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full mr-2" />
            Processing...
          </div>
        ) : (
          'Complete Payment'
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const { toast } = useToast();

  const { data: cartItems = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ['/api/cart']
  });

  const subtotal = cartItems.reduce((total, item) => {
    const price = parseFloat(item.product?.price || "0");
    return total + (price * item.quantity);
  }, 0);

  const shipping = subtotal > 0 ? 8.99 : 0;
  const total = subtotal + shipping;

  useEffect(() => {
    if (total <= 0) return;

    // Create PaymentIntent as soon as the page loads
    apiRequest("POST", "/api/create-payment-intent", { amount: total })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: "Failed to initialize payment. Please try again.",
          variant: "destructive",
        });
      });
  }, [total]);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Your cart is empty</p>
            <Button onClick={() => window.history.back()}>
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading" data-testid="loading-checkout"/>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <Card data-testid="order-summary">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center space-x-3" data-testid={`order-item-${item.id}`}>
                  <img
                    src={item.product?.images?.[0] || "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"}
                    alt={item.product?.title}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium" data-testid={`text-order-title-${item.id}`}>
                      {item.product?.title}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-order-quantity-${item.id}`}>
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium" data-testid={`text-order-price-${item.id}`}>
                    ${(parseFloat(item.product?.price || "0") * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex justify-between" data-testid="text-order-subtotal">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between" data-testid="text-order-shipping">
                  <span>Shipping</span>
                  <span>{shipping > 0 ? `$${shipping.toFixed(2)}` : 'FREE'}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg" data-testid="text-order-total">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card data-testid="payment-form">
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm clientSecret={clientSecret} />
              </Elements>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
