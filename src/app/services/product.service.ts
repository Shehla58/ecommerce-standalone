import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'https://fakestoreapi.com/products';
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.http.get<any[]>(this.apiUrl).pipe(
      map((products: any[]) => products.map((product: any) => this.transformApiProduct(product))),
      tap((products: Product[]) => this.productsSubject.next(products)),
      catchError((error: any) => {
        console.error('Error loading products:', error);
        // Fallback to mock data if API fails
        return of(this.getMockProducts());
      })
    ).subscribe();
  }

  getAllProducts(): Observable<Product[]> {
    return this.products$;
  }

  getProductById(id: string): Observable<Product> {
    return this.products$.pipe(
      map((products: Product[]) => {
        const product = products.find((product: Product) => product.id === id);
        if (!product) {
          throw new Error(`Product with id ${id} not found`);
        }
        return product;
      })
    );
  }

  getLimitedProducts(limit: number): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.slice(0, limit))
    );
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.filter((product: Product) => product.category === category))
    );
  }

  getCategories(): Observable<string[]> {
    return this.products$.pipe(
      map((products: Product[]) => {
        const categories = [...new Set(products.map((product: Product) => product.category))];
        return categories.sort();
      })
    );
  }

  searchProducts(query: string): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => {
        const searchTerm = query.toLowerCase();
        return products.filter((product: Product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm) ||
          product.category.toLowerCase().includes(searchTerm) ||
          product.brand.toLowerCase().includes(searchTerm)
        );
      })
    );
  }

  getFeaturedProducts(): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.filter((product: Product) => product.isFeatured))
    );
  }

  getBestsellers(): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.filter((product: Product) => product.isBestseller))
    );
  }

  getNewProducts(): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.filter((product: Product) => product.isNew))
    );
  }

  getOnSaleProducts(): Observable<Product[]> {
    return this.products$.pipe(
      map((products: Product[]) => products.filter((product: Product) => product.isOnSale))
    );
  }

  private transformApiProduct(apiProduct: any): Product {
    const isNew = Math.random() > 0.7;
    const isBestseller = Math.random() > 0.8;
    const isOnSale = Math.random() > 0.6;
    const hasDiscount = isOnSale && Math.random() > 0.5;
    
    return {
      id: apiProduct.id.toString(),
      name: apiProduct.title,
      description: apiProduct.description,
      price: apiProduct.price,
      originalPrice: hasDiscount ? apiProduct.price * (1 + Math.random() * 0.5 + 0.2) : undefined,
      discount: hasDiscount ? Math.floor(Math.random() * 30) + 10 : undefined,
      category: apiProduct.category,
      brand: this.getBrandFromCategory(apiProduct.category),
      images: [apiProduct.image],
      thumbnail: apiProduct.image,
      rating: {
        rate: Math.round((apiProduct.rating?.rate || 4.5) * 10) / 10,
        count: apiProduct.rating?.count || Math.floor(Math.random() * 100) + 10
      },
      reviewCount: apiProduct.rating?.count || Math.floor(Math.random() * 100) + 10,
      inStock: true,
      stockQuantity: Math.floor(Math.random() * 50) + 10,
      tags: this.generateTags(apiProduct.category),
      specifications: this.generateSpecifications(apiProduct.category),
      reviews: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      // Enhanced properties
      isNew: isNew,
      isBestseller: isBestseller,
      isFeatured: Math.random() > 0.8,
      isOnSale: isOnSale,
      shippingInfo: {
        freeShipping: Math.random() > 0.3,
        estimatedDays: Math.floor(Math.random() * 5) + 1,
        shippingCost: Math.random() > 0.3 ? undefined : Math.floor(Math.random() * 10) + 5
      },
      seller: {
        name: this.getSellerName(apiProduct.category),
        rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
        verified: Math.random() > 0.2
      },
      // Add video URL and features for some products
      videoUrl: Math.random() > 0.7 ? this.getProductVideoUrl(apiProduct.category) : undefined,
      features: this.generateProductFeatures(apiProduct.category),
      // Additional professional properties
      sizes: this.generateSizes(apiProduct.category),
      colors: this.generateColors(apiProduct.category),
      weight: this.generateWeight(apiProduct.category),
      dimensions: this.generateDimensions(apiProduct.category),
      warranty: this.generateWarranty(apiProduct.category),
      returnPolicy: '30-day return policy',
      availability: this.generateAvailability(),
      sku: `SKU-${apiProduct.id}-${Math.floor(Math.random() * 1000)}`,
      upc: Math.floor(Math.random() * 1000000000000).toString(),
      condition: 'New',
      metaTitle: `${apiProduct.title} - Best Price Online`,
      metaDescription: `Buy ${apiProduct.title} at the best price. Free shipping available.`,
      keywords: this.generateKeywords(apiProduct.category, apiProduct.title),
      recentlyViewed: Math.random() > 0.8,
      trending: Math.random() > 0.9,
      recommended: Math.random() > 0.7,
      priceHistory: this.generatePriceHistory(apiProduct.price),
      lowStockThreshold: 5,
      averageRating: apiProduct.rating?.rate || 4.5,
      ratingDistribution: this.generateRatingDistribution()
    };
  }

  private getBrandFromCategory(category: string): string {
    const brandMap: { [key: string]: string[] } = {
      'electronics': ['Samsung', 'Apple', 'Sony', 'LG', 'Dell', 'HP'],
      'jewelery': ['Tiffany & Co.', 'Cartier', 'Bulgari', 'Van Cleef & Arpels'],
      'men\'s clothing': ['Nike', 'Adidas', 'Levi\'s', 'Calvin Klein', 'Tommy Hilfiger'],
      'women\'s clothing': ['Zara', 'H&M', 'Forever 21', 'Mango', 'Uniqlo']
    };
    
    const brands: string[] = brandMap[category] || ['Generic Brand'];
    return brands[Math.floor(Math.random() * brands.length)];
  }

  private getSellerName(category: string): string {
    const sellerMap: { [key: string]: string } = {
      'electronics': 'TechStore Pro',
      'jewelery': 'Luxury Jewelers',
      'men\'s clothing': 'Men\'s Fashion Hub',
      'women\'s clothing': 'Women\'s Style Store'
    };
    return sellerMap[category] || 'ShopEasy Store';
  }

  private getProductVideoUrl(category: string): string {
    const videoUrls: string[] = [
      'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
      'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
      'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4'
    ];
    return videoUrls[Math.floor(Math.random() * videoUrls.length)];
  }

  private generateProductFeatures(category: string): string[] {
    const featureMap: { [key: string]: string[] } = {
      'electronics': [
        'High-quality materials',
        '1-year warranty',
        'Fast charging',
        'Wireless connectivity',
        'Energy efficient'
      ],
      'jewelery': [
        'Premium materials',
        'Hypoallergenic',
        'Water resistant',
        'Lifetime warranty',
        'Handcrafted design'
      ],
      "men's clothing": [
        '100% cotton',
        'Machine washable',
        'Comfortable fit',
        'Durable construction',
        'Modern style'
      ],
      "women's clothing": [
        'Soft fabric',
        'Easy care',
        'Trendy design',
        'Versatile styling',
        'Quality stitching'
      ]
    };

    const features = featureMap[category] || [
      'High quality',
      'Durable',
      'Great value',
      'Popular choice',
      'Customer favorite'
    ];

    // Return 3-5 random features
    const shuffled: string[] = features.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.floor(Math.random() * 3) + 3);
  }

  private generateTags(category: string): string[] {
    const tagMap: { [key: string]: string[] } = {
      'electronics': ['Electronics', 'Tech', 'Gadgets', 'Innovation'],
      'jewelery': ['Jewelry', 'Luxury', 'Fashion', 'Accessories'],
      'men\'s clothing': ['Men\'s Fashion', 'Clothing', 'Style', 'Casual'],
      'women\'s clothing': ['Women\'s Fashion', 'Clothing', 'Style', 'Trendy']
    };
    
    const tags: string[] = tagMap[category] || ['General'];
    return tags.slice(0, Math.floor(Math.random() * 3) + 2);
  }

  private generateSizes(category: string): string[] {
    const sizeMap: { [key: string]: string[] } = {
      'electronics': ['Standard', 'Large', 'Extra Large'],
      'jewelery': ['Small', 'Medium', 'Large'],
      'men\'s clothing': ['S', 'M', 'L', 'XL', 'XXL'],
      'women\'s clothing': ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    };
    return sizeMap[category] || ['One Size'];
  }

  private generateColors(category: string): string[] {
    const colorMap: { [key: string]: string[] } = {
      'electronics': ['Black', 'White', 'Silver', 'Blue'],
      'jewelery': ['Gold', 'Silver', 'Rose Gold', 'Platinum'],
      'men\'s clothing': ['Black', 'White', 'Blue', 'Gray', 'Navy'],
      'women\'s clothing': ['Black', 'White', 'Pink', 'Red', 'Blue', 'Green']
    };
    return colorMap[category] || ['Black', 'White'];
  }

  private generateWeight(category: string): string {
    const weights = ['0.5 lbs', '1.2 lbs', '2.5 lbs', '3.8 lbs', '5.2 lbs'];
    return weights[Math.floor(Math.random() * weights.length)];
  }

  private generateDimensions(category: string): string {
    const dimensions = ['10" x 8" x 2"', '12" x 10" x 3"', '15" x 12" x 4"', '8" x 6" x 1"'];
    return dimensions[Math.floor(Math.random() * dimensions.length)];
  }

  private generateWarranty(category: string): string {
    const warranties = ['1 Year', '2 Years', '3 Years', '5 Years', 'Lifetime'];
    return warranties[Math.floor(Math.random() * warranties.length)];
  }

  private generateAvailability(): 'In Stock' | 'Out of Stock' | 'Limited Stock' | 'Pre-order' {
    const availabilities: ('In Stock' | 'Out of Stock' | 'Limited Stock' | 'Pre-order')[] = 
      ['In Stock', 'In Stock', 'In Stock', 'Limited Stock', 'Pre-order'];
    return availabilities[Math.floor(Math.random() * availabilities.length)];
  }

  private generateKeywords(category: string, title: string): string[] {
    const baseKeywords = [category, title.toLowerCase()];
    const additionalKeywords = ['buy online', 'best price', 'free shipping', 'quality', 'reliable'];
    return [...baseKeywords, ...additionalKeywords.slice(0, 3)];
  }

  private generatePriceHistory(currentPrice: number): { date: Date; price: number }[] {
    const history = [];
    const days = 30;
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const priceVariation = (Math.random() - 0.5) * 0.2; // ±10% variation
      const price = currentPrice * (1 + priceVariation);
      history.push({ date, price: Math.round(price * 100) / 100 });
    }
    return history;
  }

  private generateRatingDistribution(): { five: number; four: number; three: number; two: number; one: number } {
    const total = 100;
    const five = Math.floor(Math.random() * 40) + 30; // 30-70%
    const four = Math.floor(Math.random() * 20) + 15; // 15-35%
    const three = Math.floor(Math.random() * 10) + 5; // 5-15%
    const two = Math.floor(Math.random() * 5) + 2; // 2-7%
    const one = total - five - four - three - two; // remaining
    
    return { five, four, three, two, one };
  }

  private generateSpecifications(category: string): any[] {
    const specMap: { [key: string]: any[] } = {
      'electronics': [
        { name: 'Brand', value: 'Various' },
        { name: 'Model', value: 'Latest' },
        { name: 'Warranty', value: '1 Year' }
      ],
      'jewelery': [
        { name: 'Material', value: 'Gold/Silver' },
        { name: 'Gemstone', value: 'Diamond' },
        { name: 'Certification', value: 'GIA Certified' }
      ],
      'men\'s clothing': [
        { name: 'Size', value: 'S, M, L, XL' },
        { name: 'Material', value: 'Cotton Blend' },
        { name: 'Care', value: 'Machine Washable' }
      ],
      'women\'s clothing': [
        { name: 'Size', value: 'XS, S, M, L, XL' },
        { name: 'Material', value: 'Premium Fabric' },
        { name: 'Style', value: 'Contemporary' }
      ]
    };
    
    return specMap[category] || [
      { name: 'Category', value: category },
      { name: 'Quality', value: 'Premium' }
    ];
  }

  private getMockProducts(): Product[] {
    return [
      // Electronics
      {
        id: '1',
        name: 'Wireless Bluetooth Headphones',
        description: 'Premium wireless headphones with noise cancellation and 30-hour battery life.',
        price: 199.99,
        category: 'electronics',
        brand: 'TechSound',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
        rating: { rate: 4.5, count: 1250 },
        reviewCount: 1250,
        inStock: true,
        stockQuantity: 50,
        tags: ['Electronics', 'Audio', 'Wireless'],
        specifications: [{ name: 'Battery Life', value: '30 hours' }, { name: 'Connectivity', value: 'Bluetooth 5.0' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: true,
        isBestseller: true,
        isFeatured: true,
        isOnSale: false,
        shippingInfo: { freeShipping: true, estimatedDays: 2, shippingCost: 0 },
        seller: { name: 'TechStore', rating: 4.8, verified: true },
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        features: ['Noise Cancellation', '30hr Battery', 'Quick Charge', 'Premium Sound']
      },
      {
        id: '2',
        name: 'Smart Fitness Watch',
        description: 'Advanced fitness tracking with heart rate monitor, GPS, and water resistance.',
        price: 299.99,
        category: 'sports',
        brand: 'FitTech',
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300',
        rating: { rate: 4.7, count: 890 },
        reviewCount: 890,
        inStock: true,
        stockQuantity: 30,
        tags: ['Sports', 'Fitness', 'Wearable'],
        specifications: [{ name: 'Water Resistance', value: '50m' }, { name: 'Battery', value: '7 days' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: false,
        isBestseller: true,
        isFeatured: true,
        isOnSale: true,
        shippingInfo: { freeShipping: true, estimatedDays: 1, shippingCost: 0 },
        seller: { name: 'SportsWorld', rating: 4.9, verified: true },
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
        features: ['Heart Rate Monitor', 'GPS Tracking', 'Water Resistant', 'Sleep Tracking']
      },
      {
        id: '3',
        name: 'Programming Fundamentals Book',
        description: 'Complete guide to programming fundamentals with practical examples and exercises.',
        price: 49.99,
        category: 'books',
        brand: 'TechBooks',
        images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300',
        rating: { rate: 4.8, count: 456 },
        reviewCount: 456,
        inStock: true,
        stockQuantity: 100,
        tags: ['Books', 'Programming', 'Education'],
        specifications: [{ name: 'Pages', value: '450' }, { name: 'Format', value: 'Paperback' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: true,
        isBestseller: false,
        isFeatured: true,
        isOnSale: false,
        shippingInfo: { freeShipping: true, estimatedDays: 3, shippingCost: 0 },
        seller: { name: 'BookStore', rating: 4.7, verified: true },
        features: ['Beginner Friendly', 'Practical Examples', 'Code Exercises', 'Updated Content']
      },
      {
        id: '4',
        name: 'Organic Protein Powder',
        description: 'Premium organic protein powder for muscle building and recovery.',
        price: 39.99,
        category: 'health',
        brand: 'HealthPlus',
        images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=300',
        rating: { rate: 4.6, count: 678 },
        reviewCount: 678,
        inStock: true,
        stockQuantity: 75,
        tags: ['Health', 'Nutrition', 'Protein'],
        specifications: [{ name: 'Protein Content', value: '25g per serving' }, { name: 'Flavor', value: 'Vanilla' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: false,
        isBestseller: true,
        isFeatured: false,
        isOnSale: true,
        shippingInfo: { freeShipping: true, estimatedDays: 2, shippingCost: 0 },
        seller: { name: 'HealthStore', rating: 4.8, verified: true },
        features: ['Organic Certified', '25g Protein', 'No Artificial Sweeteners', 'Easy Mixing']
      },
      {
        id: '5',
        name: 'Professional Camera Lens',
        description: 'High-quality 50mm f/1.8 lens perfect for portrait and low-light photography.',
        price: 399.99,
        category: 'photography',
        brand: 'PhotoPro',
        images: ['https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300',
        rating: { rate: 4.9, count: 234 },
        reviewCount: 234,
        inStock: true,
        stockQuantity: 15,
        tags: ['Photography', 'Camera', 'Lens'],
        specifications: [{ name: 'Focal Length', value: '50mm' }, { name: 'Aperture', value: 'f/1.8' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: true,
        isBestseller: false,
        isFeatured: true,
        isOnSale: false,
        shippingInfo: { freeShipping: true, estimatedDays: 1, shippingCost: 0 },
        seller: { name: 'PhotoStore', rating: 4.9, verified: true },
        features: ['Fast Aperture', 'Sharp Images', 'Low Light Performance', 'Professional Quality']
      },
      {
        id: '6',
        name: 'Gaming Mechanical Keyboard',
        description: 'RGB backlit mechanical keyboard with customizable keys and gaming features.',
        price: 149.99,
        category: 'gaming',
        brand: 'GameTech',
        images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=300',
        rating: { rate: 4.7, count: 567 },
        reviewCount: 567,
        inStock: true,
        stockQuantity: 40,
        tags: ['Gaming', 'Keyboard', 'RGB'],
        specifications: [{ name: 'Switch Type', value: 'Cherry MX Blue' }, { name: 'Backlight', value: 'RGB' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: false,
        isBestseller: true,
        isFeatured: true,
        isOnSale: true,
        shippingInfo: { freeShipping: true, estimatedDays: 2, shippingCost: 0 },
        seller: { name: 'GameStore', rating: 4.8, verified: true },
        features: ['RGB Backlight', 'Mechanical Switches', 'Gaming Mode', 'Customizable Keys']
      },
      {
        id: '7',
        name: 'Yoga Mat Premium',
        description: 'Non-slip premium yoga mat with carrying strap and alignment lines.',
        price: 79.99,
        category: 'fitness',
        brand: 'YogaLife',
        images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=300',
        rating: { rate: 4.8, count: 345 },
        reviewCount: 345,
        inStock: true,
        stockQuantity: 60,
        tags: ['Fitness', 'Yoga', 'Exercise'],
        specifications: [{ name: 'Thickness', value: '6mm' }, { name: 'Material', value: 'TPE' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: true,
        isBestseller: false,
        isFeatured: true,
        isOnSale: false,
        shippingInfo: { freeShipping: true, estimatedDays: 3, shippingCost: 0 },
        seller: { name: 'FitnessStore', rating: 4.7, verified: true },
        features: ['Non-Slip Surface', 'Alignment Lines', 'Carrying Strap', 'Eco-Friendly']
      },
      {
        id: '8',
        name: 'Kitchen Knife Set',
        description: 'Professional 8-piece knife set with wooden block and sharpener.',
        price: 129.99,
        category: 'home',
        brand: 'KitchenPro',
        images: ['https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500'],
        thumbnail: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300',
        rating: { rate: 4.6, count: 789 },
        reviewCount: 789,
        inStock: true,
        stockQuantity: 25,
        tags: ['Home', 'Kitchen', 'Cooking'],
        specifications: [{ name: 'Pieces', value: '8' }, { name: 'Material', value: 'Stainless Steel' }],
        reviews: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isNew: false,
        isBestseller: true,
        isFeatured: false,
        isOnSale: true,
        shippingInfo: { freeShipping: true, estimatedDays: 2, shippingCost: 0 },
        seller: { name: 'HomeStore', rating: 4.8, verified: true },
        features: ['Professional Grade', 'Wooden Block', 'Knife Sharpener', 'Lifetime Warranty']
      }
    ];
  }
}