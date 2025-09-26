import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { NotificationService } from './notification.service';

export interface CartItem {
  product: Product;
  quantity: number;
  addedAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  private cartCountSubject = new BehaviorSubject<number>(0);
  
  public cart$ = this.cartSubject.asObservable();
  public cartCount$ = this.cartCountSubject.asObservable();

  constructor(private notificationService: NotificationService) {
    this.loadCartFromStorage();
  }

  private loadCartFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          const cartItems = JSON.parse(savedCart).map((item: any) => ({
            ...item,
            addedAt: new Date(item.addedAt)
          }));
          this.cartSubject.next(cartItems);
          this.updateCartCount();
        }
      } catch (error) {
        console.error('Error loading cart from storage:', error);
      }
    }
  }

  private saveCartToStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('cart', JSON.stringify(this.cartSubject.getValue()));
      } catch (error) {
        console.error('Error saving cart to storage:', error);
      }
    }
  }

  private updateCartCount(): void {
    const totalItems = this.cartSubject.getValue().reduce((sum, item) => sum + item.quantity, 0);
    this.cartCountSubject.next(totalItems);
  }

  addToCart(product: Product, quantity: number = 1): void {
    const currentCart = this.cartSubject.getValue();
    const existingItemIndex = currentCart.findIndex(item => item.product.id === product.id);

    if (existingItemIndex > -1) {
      // Update existing item
      currentCart[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      currentCart.push({
        product,
        quantity,
        addedAt: new Date()
      });
    }

    this.cartSubject.next(currentCart);
    this.updateCartCount();
    this.saveCartToStorage();
    
    this.notificationService.success(
      'Added to Cart', 
      `${product.name} has been added to your cart successfully!`
    );
  }

  removeFromCart(productId: string): void {
    const currentCart = this.cartSubject.getValue();
    const updatedCart = currentCart.filter(item => item.product.id !== productId);
    
    this.cartSubject.next(updatedCart);
    this.updateCartCount();
    this.saveCartToStorage();
    
    this.notificationService.info('Removed from Cart', 'Item has been removed from your cart.');
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentCart = this.cartSubject.getValue();
    const itemIndex = currentCart.findIndex(item => item.product.id === productId);

    if (itemIndex > -1) {
      currentCart[itemIndex].quantity = quantity;
      this.cartSubject.next(currentCart);
      this.updateCartCount();
      this.saveCartToStorage();
      
      this.notificationService.success(
        'Cart Updated', 
        'Item quantity has been updated successfully!'
      );
    }
  }

  clearCart(): void {
    this.cartSubject.next([]);
    this.updateCartCount();
    this.saveCartToStorage();
    
    this.notificationService.info('Cart Cleared', 'Your cart has been cleared.');
  }

  getCartTotal(): number {
    return this.cartSubject.getValue().reduce((total: number, item: CartItem) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  }

  getCartItemCount(): number {
    return this.cartSubject.getValue().reduce((total: number, item: CartItem) => total + item.quantity, 0);
  }

  isInCart(productId: string): boolean {
    return this.cartSubject.getValue().some((item: CartItem) => item.product.id === productId);
  }

  getCartItem(productId: string): CartItem | undefined {
    return this.cartSubject.getValue().find((item: CartItem) => item.product.id === productId);
  }
}