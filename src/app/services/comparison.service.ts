import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ComparisonService {
  private comparisonSubject = new BehaviorSubject<Product[]>([]);
  private maxComparisonItems = 4;
  
  public comparison$ = this.comparisonSubject.asObservable();

  constructor() {
    this.loadComparisonFromStorage();
  }

  private loadComparisonFromStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedComparison = localStorage.getItem('productComparison');
        if (savedComparison) {
          const products = JSON.parse(savedComparison);
          this.comparisonSubject.next(products);
        }
      } catch (error) {
        console.error('Error loading comparison from storage:', error);
      }
    }
  }

  private saveComparisonToStorage(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('productComparison', JSON.stringify(this.comparisonSubject.getValue()));
      } catch (error) {
        console.error('Error saving comparison to storage:', error);
      }
    }
  }

  addToComparison(product: Product): boolean {
    const currentComparison = this.comparisonSubject.getValue();
    
    // Check if product is already in comparison
    if (currentComparison.some(p => p.id === product.id)) {
      return false; // Already in comparison
    }
    
    // Check if we've reached the maximum limit
    if (currentComparison.length >= this.maxComparisonItems) {
      return false; // Maximum items reached
    }
    
    // Add product to comparison
    const updatedComparison = [...currentComparison, product];
    this.comparisonSubject.next(updatedComparison);
    this.saveComparisonToStorage();
    
    return true; // Successfully added
  }

  removeFromComparison(productId: string): void {
    const currentComparison = this.comparisonSubject.getValue();
    const updatedComparison = currentComparison.filter(p => p.id !== productId);
    this.comparisonSubject.next(updatedComparison);
    this.saveComparisonToStorage();
  }

  clearComparison(): void {
    this.comparisonSubject.next([]);
    this.saveComparisonToStorage();
  }

  isInComparison(productId: string): boolean {
    return this.comparisonSubject.getValue().some(p => p.id === productId);
  }

  getComparisonCount(): number {
    return this.comparisonSubject.getValue().length;
  }

  canAddToComparison(): boolean {
    return this.getComparisonCount() < this.maxComparisonItems;
  }

  getComparisonProducts(): Product[] {
    return this.comparisonSubject.getValue();
  }
}

