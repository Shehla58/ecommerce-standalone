import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';
import { Product } from '../../models/product.model';
import { Observable } from 'rxjs';
import { VideoSliderComponent, VideoItem } from '../../components/video-slider/video-slider.component';
import { CategorySidebarComponent, Category } from '../../components/category-sidebar/category-sidebar.component';
import { AdvancedLoaderComponent } from '../../components/advanced-loader/advanced-loader.component';
import { ProductHeroSliderComponent } from '../../components/product-hero-slider/product-hero-slider.component';
import { QuickViewComponent } from '../../components/quick-view/quick-view.component';
import { ProductComparisonComponent } from '../../components/product-comparison/product-comparison.component';
import { CartAnimationComponent } from '../../components/cart-animation/cart-animation.component';
import { RecentlyViewedComponent } from '../../components/recently-viewed/recently-viewed.component';
import { DailyDealsComponent } from '../../components/daily-deals/daily-deals.component';
import { ComparisonService } from '../../services/comparison.service';
import { CartAnimationService } from '../../services/cart-animation.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, VideoSliderComponent, CategorySidebarComponent, AdvancedLoaderComponent, ProductHeroSliderComponent, QuickViewComponent, ProductComparisonComponent, CartAnimationComponent, RecentlyViewedComponent, DailyDealsComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  featuredProducts$: Observable<Product[]>;
  categories$: Observable<string[]>;
  videos: VideoItem[] = [];
  categories: Category[] = [];
  isLoading = true;
  sidebarOpen = false;
  heroProducts: Product[] = [];
  quickViewProduct: Product | null = null;
  showQuickView = false;
  showComparison = false;
  comparisonProducts: Product[] = [];

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService,
    private comparisonService: ComparisonService,
    private cartAnimationService: CartAnimationService,
    private router: Router
  ) {
    this.featuredProducts$ = this.productService.getLimitedProducts(8);
    this.categories$ = this.productService.getCategories();
  }

  ngOnInit(): void {
    this.initializeVideos();
    this.initializeCategories();
    this.loadHeroProducts();
    
    // Simulate loading
    setTimeout(() => {
      this.isLoading = false;
    }, 2000);
  }

  loadHeroProducts() {
    this.productService.getLimitedProducts(5).subscribe(products => {
      this.heroProducts = products;
    });
  }

  initializeVideos() {
    this.videos = [
      {
        id: '1',
        title: 'Wireless Bluetooth Headphones Review',
        description: 'In-depth review of premium wireless headphones with noise cancellation',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=450&fit=crop',
        duration: '2:30',
        category: 'Electronics',
        productId: '1',
        views: 125000,
        likes: 8500
      },
      {
        id: '2',
        title: 'Smart Fitness Watch Demo',
        description: 'See how this advanced fitness watch tracks your health and workouts',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=450&fit=crop',
        duration: '3:15',
        category: 'Sports',
        productId: '2',
        views: 89000,
        likes: 6200
      },
      {
        id: '3',
        title: 'Programming Book Unboxing',
        description: 'Take a look inside this comprehensive programming fundamentals guide',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=450&fit=crop',
        duration: '4:20',
        category: 'Books',
        productId: '3',
        views: 67000,
        likes: 4800
      },
      {
        id: '4',
        title: 'Protein Powder Benefits',
        description: 'Learn about the benefits of organic protein powder for fitness',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800&h=450&fit=crop',
        duration: '2:45',
        category: 'Health',
        productId: '4',
        views: 45000,
        likes: 3200
      },
      {
        id: '5',
        title: 'Camera Lens Photography Tips',
        description: 'Professional photography tips using this 50mm f/1.8 lens',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&h=450&fit=crop',
        duration: '3:30',
        category: 'Photography',
        productId: '5',
        views: 78000,
        likes: 5600
      },
      {
        id: '6',
        title: 'Gaming Keyboard Setup',
        description: 'RGB mechanical keyboard setup and customization guide',
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=450&fit=crop',
        duration: '4:10',
        category: 'Gaming',
        productId: '6',
        views: 92000,
        likes: 6800
      }
    ];
  }

  initializeCategories() {
    this.categories = [
      {
        id: 'electronics',
        name: 'Electronics',
        icon: 'fas fa-laptop',
        productCount: 1250,
        children: [
          { id: 'smartphones', name: 'Smartphones', icon: 'fas fa-mobile-alt', productCount: 450 },
          { id: 'laptops', name: 'Laptops', icon: 'fas fa-laptop', productCount: 320 },
          { id: 'headphones', name: 'Headphones', icon: 'fas fa-headphones', productCount: 280 },
          { id: 'cameras', name: 'Cameras', icon: 'fas fa-camera', productCount: 200 }
        ]
      },
      {
        id: 'fashion',
        name: 'Fashion',
        icon: 'fas fa-tshirt',
        productCount: 2100,
        children: [
          { id: 'mens-clothing', name: "Men's Clothing", icon: 'fas fa-male', productCount: 800 },
          { id: 'womens-clothing', name: "Women's Clothing", icon: 'fas fa-female', productCount: 950 },
          { id: 'shoes', name: 'Shoes', icon: 'fas fa-shoe-prints', productCount: 350 }
        ]
      },
      {
        id: 'home',
        name: 'Home & Living',
        icon: 'fas fa-home',
        productCount: 1800,
        children: [
          { id: 'furniture', name: 'Furniture', icon: 'fas fa-couch', productCount: 600 },
          { id: 'decor', name: 'Home Decor', icon: 'fas fa-palette', productCount: 500 },
          { id: 'kitchen', name: 'Kitchen', icon: 'fas fa-utensils', productCount: 400 },
          { id: 'garden', name: 'Garden', icon: 'fas fa-seedling', productCount: 300 }
        ]
      }
    ];
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onCategorySelected(category: Category) {
    this.router.navigate(['/category', category.id]);
    this.sidebarOpen = false;
  }

  // Product Actions
  addToCart(product: Product, event?: Event): void {
    this.cartService.addToCart(product, 1);
    
    // Trigger cart animation
    const fromElement = event?.target as HTMLElement;
    this.cartAnimationService.triggerAddToCartAnimation(
      product.id,
      product.name,
      product.thumbnail,
      fromElement
    );
  }

  addToWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    this.notificationService.success('Added to Wishlist', `${product.name} has been added to your wishlist!`);
  }

  quickView(product: Product): void {
    this.quickViewProduct = product;
    this.showQuickView = true;
  }

  closeQuickView(): void {
    this.showQuickView = false;
    this.quickViewProduct = null;
  }

  addToComparison(product: Product): void {
    const success = this.comparisonService.addToComparison(product);
    if (success) {
      this.notificationService.success(
        'Added to Comparison', 
        `${product.name} has been added to comparison!`
      );
    } else if (this.comparisonService.isInComparison(product.id)) {
      this.notificationService.info(
        'Already in Comparison', 
        `${product.name} is already in your comparison list!`
      );
    } else {
      this.notificationService.warning(
        'Comparison Limit Reached', 
        'You can compare up to 4 products at a time!'
      );
    }
  }

  openComparison(): void {
    this.comparisonProducts = this.comparisonService.getComparisonProducts();
    this.showComparison = true;
  }

  closeComparison(): void {
    this.showComparison = false;
  }

  removeFromComparison(productId: string): void {
    this.comparisonService.removeFromComparison(productId);
    this.comparisonProducts = this.comparisonService.getComparisonProducts();
  }

  isInComparison(productId: string): boolean {
    return this.comparisonService.isInComparison(productId);
  }

  canAddToComparison(): boolean {
    return this.comparisonService.canAddToComparison();
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/product', product.id]);
  }

  // Category Actions
  viewCategory(category: string): void {
    this.router.navigate(['/category', category]);
  }

  // Navigation Actions
  shopNow(): void {
    this.router.navigate(['/products']);
  }

  watchDemo(): void {
    this.notificationService.info('Demo Video', 'Demo video coming soon!');
  }

  // Newsletter
  subscribeNewsletter(email: string): void {
    if (email && this.isValidEmail(email)) {
      this.notificationService.success('Newsletter Subscription', 'Thank you for subscribing to our newsletter!');
    } else {
      this.notificationService.error('Invalid Email', 'Please enter a valid email address');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}