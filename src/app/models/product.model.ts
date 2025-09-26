export interface ProductSpecification {
  name: string;
  value: string;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: Date;
  helpful: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  category: string;
  subcategory?: string;
  brand: string;
  images: string[];
  thumbnail: string;
  reviewCount: number;
  inStock: boolean;
  stockQuantity: number;
  tags: string[];
  specifications: ProductSpecification[];
  reviews: ProductReview[];
  relatedProducts?: string[];
  createdAt: Date;
  updatedAt: Date;
  // Enhanced properties for modern e-commerce
  isNew?: boolean;
  isBestseller?: boolean;
  isFeatured?: boolean;
  isOnSale?: boolean;
  shippingInfo?: {
    freeShipping: boolean;
    estimatedDays: number;
    shippingCost?: number;
  };
  seller?: {
    name: string;
    rating: number;
    verified: boolean;
  };
  // Video and media properties
  videoUrl?: string;
  features?: string[];
  // Rating object for better structure
  rating?: {
    rate: number;
    count: number;
  };
  // Additional professional properties
  sizes?: string[];
  colors?: string[];
  weight?: string;
  dimensions?: string;
  warranty?: string;
  returnPolicy?: string;
  availability?: 'In Stock' | 'Out of Stock' | 'Limited Stock' | 'Pre-order';
  sku?: string;
  upc?: string;
  condition?: 'New' | 'Used' | 'Refurbished';
  // SEO and marketing
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  // Social proof
  recentlyViewed?: boolean;
  trending?: boolean;
  recommended?: boolean;
  // Pricing
  priceHistory?: {
    date: Date;
    price: number;
  }[];
  // Inventory
  lowStockThreshold?: number;
  // Reviews and ratings
  averageRating?: number;
  ratingDistribution?: {
    five: number;
    four: number;
    three: number;
    two: number;
    one: number;
  };
}