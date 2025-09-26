import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private wishlistSubject = new BehaviorSubject<Product[]>([]);
  private wishlistCountSubject = new BehaviorSubject<number>(0);
  
  public wishlist$ = this.wishlistSubject.asObservable();
  public wishlistCount$ = this.wishlistCountSubject.asObservable();

  constructor(private notificationService: NotificationService) {
    this.loadWishlistFromStorage();
  }

  private loadWishlistFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedWishlist = localStorage.getItem('wishlist');
        if (savedWishlist) {
          const wishlist = JSON.parse(savedWishlist);
          this.wishlistSubject.next(wishlist);
          this.updateWishlistCount();
        }
      } catch (error) {
        console.error('Error loading wishlist from storage:', error);
      }
    }
  }

  private saveWishlistToStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('wishlist', JSON.stringify(this.wishlistSubject.getValue()));
      } catch (error) {
        console.error('Error saving wishlist to storage:', error);
      }
    }
  }

  private updateWishlistCount(): void {
    this.wishlistCountSubject.next(this.wishlistSubject.getValue().length);
  }

  addToWishlist(product: Product): void {
    const currentWishlist = this.wishlistSubject.getValue();
    
    if (!this.isInWishlist(product.id)) {
      currentWishlist.push(product);
      this.wishlistSubject.next(currentWishlist);
      this.updateWishlistCount();
      this.saveWishlistToStorage();
      
      this.notificationService.success(
        'Added to Wishlist', 
        `${product.name} has been added to your wishlist!`
      );
    }
  }

  removeFromWishlist(productId: string): void {
    const currentWishlist = this.wishlistSubject.getValue();
    const updatedWishlist = currentWishlist.filter((product: Product) => product.id !== productId);
    
    this.wishlistSubject.next(updatedWishlist);
    this.updateWishlistCount();
    this.saveWishlistToStorage();
    
    this.notificationService.info('Removed from Wishlist', 'Item has been removed from your wishlist.');
  }

  toggleWishlist(product: Product): void {
    if (this.isInWishlist(product.id)) {
      this.removeFromWishlist(product.id);
    } else {
      this.addToWishlist(product);
    }
  }

  clearWishlist(): void {
    this.wishlistSubject.next([]);
    this.updateWishlistCount();
    this.saveWishlistToStorage();
    
    this.notificationService.info('Wishlist Cleared', 'Your wishlist has been cleared.');
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistSubject.getValue().some((product: Product) => product.id === productId);
  }

  getWishlistCount(): number {
    return this.wishlistSubject.getValue().length;
  }

  getWishlist(): Product[] {
    return this.wishlistSubject.getValue();
  }
}