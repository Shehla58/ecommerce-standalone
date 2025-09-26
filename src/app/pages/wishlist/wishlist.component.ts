import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.scss'
})
export class WishlistComponent implements OnInit {
  wishlistItems$: Observable<Product[]>;
  wishlistItems: Product[] = [];
  products: Product[] = [];
  isLoading = true;

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private productService: ProductService,
    private router: Router
  ) {
    this.wishlistItems$ = this.wishlistService.wishlist$;
  }

  ngOnInit(): void {
    this.wishlistItems$.subscribe(items => {
      this.wishlistItems = items;
      this.loadProductDetails();
    });
  }

  private loadProductDetails(): void {
    if (this.wishlistItems.length === 0) {
      this.isLoading = false;
      return;
    }

    this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      this.isLoading = false;
    });
  }

  getProductDetails(productId: string): Product | undefined {
    return this.products.find(p => p.id === productId);
  }

  removeFromWishlist(productId: string): void {
    this.wishlistService.removeFromWishlist(productId);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    this.wishlistService.removeFromWishlist(product.id);
  }

  viewProduct(productId: string): void {
    this.router.navigate(['/product', productId]);
  }

  clearWishlist(): void {
    if (confirm('Are you sure you want to clear your wishlist?')) {
      this.wishlistService.clearWishlist();
    }
  }

  getTotalValue(): number {
    return this.wishlistItems.reduce((total, item) => total + item.price, 0);
  }
}

