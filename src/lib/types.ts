export const CATEGORIES = ['electronics', 'apparel', 'books', 'home-goods', 'sports'] as const;
export type Category = (typeof CATEGORIES)[number];

export const SORT_OPTIONS = ['featured', 'price-asc', 'price-desc', 'name-asc', 'name-desc'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export type Availability = 'in_stock' | 'low_stock' | 'out_of_stock';

export type Product = {
  slug: string;
  sku: string;
  title: string;
  description: string;
  priceCents: number;
  price: string;
  rating: string;
  reviewCount: number;
  stock: number;
  availability: Availability;
  category: Category;
  accent: string;
};

export type ProductSeed = Omit<Product, 'price' | 'availability'>;

export type CartItem = {
  slug: string;
  quantity: number;
  product: Product;
};

export type ShippingAddress = {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type PaymentDetails = {
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
};

export type PaymentSummary = {
  brand: string;
  last4: string;
  cardName: string;
};

export type Money = {
  paise: number;
  amount: string;
};

export type Totals = {
  subtotal: Money;
  discount: Money;
  shipping: Money;
  tax: Money;
  total: Money;
};

export type OrderItem = {
  slug: string;
  title: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
};

export type Order = {
  id: string;
  createdAt: string;
  username: string;
  items: OrderItem[];
  totals: Totals;
  promoCode: string | null;
  shipping: ShippingAddress;
  payment: PaymentSummary;
  status: 'confirmed';
};

export type FieldErrors = Record<string, string>;

export type Session = {
  username: string;
  token: string;
  displayName: string;
};
