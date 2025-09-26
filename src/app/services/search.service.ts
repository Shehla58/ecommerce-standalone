import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

export interface SearchSuggestion {
  id: string;
  text: string;
  type: 'product' | 'category' | 'brand';
  count?: number;
  image?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private searchSuggestionsSubject = new BehaviorSubject<SearchSuggestion[]>([]);
  private searchHistorySubject = new BehaviorSubject<string[]>([]);
  private popularSearchesSubject = new BehaviorSubject<string[]>([]);
  
  public searchSuggestions$ = this.searchSuggestionsSubject.asObservable();
  public searchHistory$ = this.searchHistorySubject.asObservable();
  public popularSearches$ = this.popularSearchesSubject.asObservable();

  private readonly STORAGE_KEY = 'searchHistory';
  private readonly MAX_HISTORY = 10;

  constructor(private productService: ProductService) {
    this.loadSearchHistory();
    this.initializePopularSearches();
  }

  private loadSearchHistory(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const history = localStorage.getItem(this.STORAGE_KEY);
        if (history) {
          this.searchHistorySubject.next(JSON.parse(history));
        }
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }

  private saveSearchHistory(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const history = this.searchHistorySubject.getValue();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
      } catch (error) {
        console.error('Error saving search history:', error);
      }
    }
  }

  private initializePopularSearches(): void {
    this.popularSearchesSubject.next([
      'wireless headphones',
      'smartphone',
      'laptop',
      'fitness tracker',
      'gaming keyboard',
      'yoga mat',
      'protein powder',
      'camera lens',
      'kitchen knife',
      'programming book'
    ]);
  }

  getSuggestions(query: string): Observable<SearchSuggestion[]> {
    if (!query || query.length < 2) {
      this.searchSuggestionsSubject.next([]);
      return of([]);
    }

    return this.productService.getAllProducts().pipe(
      map((products: Product[]) => {
        const suggestions: SearchSuggestion[] = [];
        const queryLower = query.toLowerCase();

        // Product suggestions
        const productMatches = products.filter(product => 
          product.name.toLowerCase().includes(queryLower) ||
          product.description.toLowerCase().includes(queryLower)
        ).slice(0, 5);

        productMatches.forEach(product => {
          suggestions.push({
            id: product.id,
            text: product.name,
            type: 'product',
            image: product.thumbnail
          });
        });

        // Category suggestions
        const categories = [...new Set(products.map(p => p.category))];
        const categoryMatches = categories.filter(category => 
          category.toLowerCase().includes(queryLower)
        ).slice(0, 3);

        categoryMatches.forEach(category => {
          const count = products.filter(p => p.category === category).length;
          suggestions.push({
            id: category,
            text: category,
            type: 'category',
            count
          });
        });

        // Brand suggestions
        const brands = [...new Set(products.map(p => p.brand))];
        const brandMatches = brands.filter(brand => 
          brand.toLowerCase().includes(queryLower)
        ).slice(0, 3);

        brandMatches.forEach(brand => {
          const count = products.filter(p => p.brand === brand).length;
          suggestions.push({
            id: brand,
            text: brand,
            type: 'brand',
            count
          });
        });

        this.searchSuggestionsSubject.next(suggestions);
        return suggestions;
      })
    );
  }

  addToSearchHistory(query: string): void {
    if (!query || query.trim().length === 0) return;

    const currentHistory = this.searchHistorySubject.getValue();
    const filteredHistory = currentHistory.filter(item => item.toLowerCase() !== query.toLowerCase());
    const newHistory = [query, ...filteredHistory].slice(0, this.MAX_HISTORY);
    
    this.searchHistorySubject.next(newHistory);
    this.saveSearchHistory();
  }

  clearSearchHistory(): void {
    this.searchHistorySubject.next([]);
    this.saveSearchHistory();
  }

  removeFromSearchHistory(query: string): void {
    const currentHistory = this.searchHistorySubject.getValue();
    const filteredHistory = currentHistory.filter(item => item !== query);
    this.searchHistorySubject.next(filteredHistory);
    this.saveSearchHistory();
  }
}

