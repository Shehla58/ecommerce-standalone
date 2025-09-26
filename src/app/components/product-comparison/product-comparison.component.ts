import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-product-comparison',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-comparison.component.html',
  styleUrl: './product-comparison.component.scss'
})
export class ProductComparisonComponent implements OnInit {
  @Input() products: Product[] = [];
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() removeProduct = new EventEmitter<string>();

  comparisonFeatures = [
    'name',
    'price',
    'rating',
    'category',
    'brand',
    'description',
    'features',
    'shippingInfo',
    'seller'
  ];

  constructor(
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {}

  closeModal(): void {
    this.close.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  removeFromComparison(productId: string): void {
    this.removeProduct.emit(productId);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    this.notificationService.success(
      'Added to Cart', 
      `${product.name} has been added to your cart!`
    );
  }

  addToWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    this.notificationService.success(
      'Added to Wishlist', 
      `${product.name} has been added to your wishlist!`
    );
  }

  getFeatureValue(product: Product, feature: string): any {
    switch (feature) {
      case 'name':
        return product.name;
      case 'price':
        return `$${product.price.toFixed(2)}`;
      case 'rating':
        return product.rating ? `${product.rating.rate} (${product.rating.count} reviews)` : 'No rating';
      case 'category':
        return product.category;
      case 'brand':
        return product.brand || 'Unknown';
      case 'description':
        return product.description || 'No description available';
      case 'features':
        return product.features ? product.features.join(', ') : 'No features listed';
      case 'shippingInfo':
        return product.shippingInfo ? 
          (product.shippingInfo.freeShipping ? 'Free shipping' : `$${product.shippingInfo.shippingCost} shipping`) : 
          'Shipping info not available';
      case 'seller':
        return product.seller ? `${product.seller.name} (${product.seller.verified ? 'Verified' : 'Unverified'})` : 'Unknown seller';
      default:
        return 'N/A';
    }
  }

  getFeatureLabel(feature: string): string {
    const labels: { [key: string]: string } = {
      'name': 'Product Name',
      'price': 'Price',
      'rating': 'Rating',
      'category': 'Category',
      'brand': 'Brand',
      'description': 'Description',
      'features': 'Key Features',
      'shippingInfo': 'Shipping',
      'seller': 'Seller'
    };
    return labels[feature] || feature;
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  isInCart(productId: string): boolean {
    return this.cartService.isInCart(productId);
  }
}

