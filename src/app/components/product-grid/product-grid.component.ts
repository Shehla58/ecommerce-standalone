import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { ComparisonService } from '../../services/comparison.service';
import { CartAnimationService } from '../../services/cart-animation.service';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-grid.component.html',
  styleUrl: './product-grid.component.scss'
})
export class ProductGridComponent implements OnInit {
  @Input() products: Product[] = [];
  @Input() showFilters: boolean = true;
  @Input() showSorting: boolean = true;
  @Input() showPagination: boolean = true;
  @Input() itemsPerPage: number = 20;
  @Input() currentPage: number = 1;
  @Input() totalItems: number = 0;
  @Input() gridColumns: number = 4;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();
  @Output() productClick = new EventEmitter<Product>();
  @Output() addToCart = new EventEmitter<Product>();
  @Output() addToWishlist = new EventEmitter<Product>();
  @Output() addToComparison = new EventEmitter<Product>();

  sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Customer Rating' },
    { value: 'newest', label: 'Newest Arrivals' },
    { value: 'bestseller', label: 'Best Sellers' }
  ];

  selectedSort: string = 'relevance';
  viewMode: 'grid' | 'list' = 'grid';

  constructor(
    private router: Router,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private comparisonService: ComparisonService,
    private cartAnimationService: CartAnimationService
  ) {}

  ngOnInit(): void {}

  onProductClick(product: Product): void {
    this.productClick.emit(product);
    this.router.navigate(['/product', product.id]);
  }

  onAddToCart(product: Product, event: Event): void {
    event.stopPropagation();
    this.cartService.addToCart(product, 1);
    this.cartAnimationService.triggerAddToCartAnimation(
      product.id,
      product.name,
      product.thumbnail
    );
    this.addToCart.emit(product);
  }

  onAddToWishlist(product: Product, event: Event): void {
    event.stopPropagation();
    this.wishlistService.addToWishlist(product);
    this.addToWishlist.emit(product);
  }

  onAddToComparison(product: Product, event: Event): void {
    event.stopPropagation();
    this.comparisonService.addToComparison(product);
    this.addToComparison.emit(product);
  }

  onQuickView(product: Product, event: Event): void {
    event.stopPropagation();
    // Emit event for parent component to handle quick view
    this.productClick.emit(product);
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  isInComparison(productId: string): boolean {
    return this.comparisonService.isInComparison(productId);
  }

  canAddToComparison(): boolean {
    return this.comparisonService.canAddToComparison();
  }

  getProductBadges(product: Product): string[] {
    const badges: string[] = [];
    
    if (product.isBestseller) badges.push('Best Seller');
    if (product.isNew) badges.push('New');
    if (product.isOnSale) badges.push('Sale');
    if (product.isFeatured) badges.push('Featured');
    if (product.shippingInfo?.freeShipping) badges.push('Free Shipping');
    if (product.rating?.rate && product.rating.rate >= 4.5) badges.push('Highly Rated');
    
    return badges;
  }

  getDiscountPercentage(product: Product): number | null {
    if (product.originalPrice && product.price < product.originalPrice) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return null;
  }

  getStarRating(rating: number): number[] {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(1);
    }
    
    if (hasHalfStar) {
      stars.push(0.5);
    }
    
    while (stars.length < 5) {
      stars.push(0);
    }
    
    return stars;
  }

  onSortChange(): void {
    // Emit sort change event for parent component to handle
    console.log('Sort changed to:', this.selectedSort);
  }

  onViewModeChange(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }

  onPageChange(page: number): void {
    this.pageChange.emit(page);
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPageChange.emit(itemsPerPage);
  }

  getGridClass(): string {
    return `product-grid-${this.gridColumns}`;
  }

  trackByProductId(index: number, product: Product): string {
    return product.id;
  }
}
