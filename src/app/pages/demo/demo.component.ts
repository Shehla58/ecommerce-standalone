import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';
import { Product } from '../../models/product.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demo.component.html',
  styleUrls: ['./demo.component.scss']
})
export class DemoComponent implements OnInit {
  demoProducts$: Observable<Product[]>;
  features = [
    {
      icon: 'fas fa-shopping-cart',
      title: 'Smart Shopping Cart',
      description: 'Add, remove, and manage items with real-time updates and persistent storage.'
    },
    {
      icon: 'fas fa-heart',
      title: 'Wishlist Management',
      description: 'Save your favorite products and access them anytime across devices.'
    },
    {
      icon: 'fas fa-search',
      title: 'Advanced Search',
      description: 'Find products quickly with our intelligent search and filtering system.'
    },
    {
      icon: 'fas fa-star',
      title: 'Product Reviews',
      description: 'Read authentic reviews and ratings from verified customers.'
    },
    {
      icon: 'fas fa-truck',
      title: 'Fast Shipping',
      description: 'Get your orders delivered quickly with our reliable shipping partners.'
    },
    {
      icon: 'fas fa-shield-alt',
      title: 'Secure Checkout',
      description: 'Safe and secure payment processing with SSL encryption.'
    }
  ];

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.demoProducts$ = this.productService.getLimitedProducts(8);
  }

  ngOnInit(): void {
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    this.notificationService.success('Added to Cart', `${product.name} has been added to your cart successfully!`);
  }

  addToWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    this.notificationService.success('Added to Wishlist', `${product.name} has been added to your wishlist!`);
  }

  startShopping(): void {
    this.router.navigate(['/products']);
  }

  viewProducts(): void {
    this.router.navigate(['/products']);
  }

  viewCart(): void {
    this.router.navigate(['/cart']);
  }
}
