export interface CartItemWithProduct {
  id: string;
  sessionId: string;
  productId: string;
  quantity: number;
  product?: {
    id: string;
    title: string;
    price: string;
    images: string[];
    type: string;
  };
}

export interface ProductFormData {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  type: "physical" | "digital";
  stockQuantity: number;
  artist: string;
  digitalFileUrl?: string;
}
