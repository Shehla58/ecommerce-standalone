import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class RecentlyViewedService {
  private recentlyViewedSubject = new BehaviorSubject<Product[]>([]);
  public recentlyViewed$ = this.recentlyViewedSubject.asObservable();
  private readonly MAX_ITEMS = 10;
  private readonly STORAGE_KEY = 'recentlyViewed';

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const products = JSON.parse(stored);
          this.recentlyViewedSubject.next(products);
        }
      } catch (error) {
        console.error('Error loading recently viewed products:', error);
      }
    }
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const products = this.recentlyViewedSubject.getValue();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
      } catch (error) {
        console.error('Error saving recently viewed products:', error);
      }
    }
  }

  addProduct(product: Product): void {
    const currentProducts = this.recentlyViewedSubject.getValue();
    
    // Remove if already exists
    const filteredProducts = currentProducts.filter(p => p.id !== product.id);
    
    // Add to beginning
    const updatedProducts = [product, ...filteredProducts];
    
    // Limit to MAX_ITEMS
    const limitedProducts = updatedProducts.slice(0, this.MAX_ITEMS);
    
    this.recentlyViewedSubject.next(limitedProducts);
    this.saveToStorage();
  }

  getRecentlyViewed(): Observable<Product[]> {
    return this.recentlyViewed$;
  }

  clearRecentlyViewed(): void {
    this.recentlyViewedSubject.next([]);
    this.saveToStorage();
  }

  removeProduct(productId: string): void {
    const currentProducts = this.recentlyViewedSubject.getValue();
    const updatedProducts = currentProducts.filter(p => p.id !== productId);
    this.recentlyViewedSubject.next(updatedProducts);
    this.saveToStorage();
  }
}

