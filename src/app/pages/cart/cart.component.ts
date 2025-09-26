import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../services/cart.service';
import { CartAnimationService } from '../../services/cart-animation.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit {
  cart$: Observable<any>;
  cartItems: CartItem[] = [];
  total = 0;

  constructor(
    private cartService: CartService,
    private cartAnimationService: CartAnimationService
  ) {
    this.cart$ = this.cartService.cart$;
  }

  ngOnInit(): void {
    this.cart$.subscribe(cartItems => {
      this.cartItems = cartItems;
      this.total = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    });
  }

  updateQuantity(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }
}