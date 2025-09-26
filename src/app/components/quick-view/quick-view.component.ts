import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-quick-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quick-view.component.html',
  styleUrl: './quick-view.component.scss'
})
export class QuickViewComponent implements OnInit {
  @Input() product: Product | null = null;
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  
  selectedImageIndex = 0;
  quantity = 1;
  selectedSize = '';
  selectedColor = '';

  constructor(
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    if (this.product) {
      this.selectedSize = this.product.sizes?.[0] || '';
      this.selectedColor = this.product.colors?.[0] || '';
    }
  }

  closeModal(): void {
    this.close.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  addToCart(): void {
    if (this.product) {
      this.cartService.addToCart(this.product, this.quantity);
      this.notificationService.success(
        'Added to Cart', 
        `${this.product.name} has been added to your cart!`
      );
    }
  }

  addToWishlist(): void {
    if (this.product) {
      this.wishlistService.toggleWishlist(this.product);
      this.notificationService.success(
        'Added to Wishlist', 
        `${this.product.name} has been added to your wishlist!`
      );
    }
  }

  increaseQuantity(): void {
    this.quantity++;
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  get currentImage(): string {
    if (this.product?.images && this.product.images.length > 0) {
      return this.product.images[this.selectedImageIndex] || this.product.thumbnail;
    }
    return this.product?.thumbnail || '';
  }

  get isInWishlist(): boolean {
    return this.product ? this.wishlistService.isInWishlist(this.product.id) : false;
  }

  get isInCart(): boolean {
    return this.product ? this.cartService.isInCart(this.product.id) : false;
  }
}

