import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

export interface FilterOptions {
  priceRange: { min: number; max: number };
  brands: string[];
  categories: string[];
  ratings: number[];
  inStock: boolean;
  onSale: boolean;
  freeShipping: boolean;
}

export interface SortOption {
  value: string;
  label: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-product-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-filters.component.html',
  styleUrl: './product-filters.component.scss'
})
export class ProductFiltersComponent implements OnInit, OnDestroy {
  @Input() showFilters: boolean = true;
  @Output() filtersChange = new EventEmitter<FilterOptions>();
  @Output() sortChange = new EventEmitter<string>();

  filters: FilterOptions = {
    priceRange: { min: 0, max: 1000 },
    brands: [],
    categories: [],
    ratings: [],
    inStock: false,
    onSale: false,
    freeShipping: false
  };

  availableBrands: string[] = [];
  availableCategories: string[] = [];
  maxPrice: number = 1000;
  minPrice: number = 0;

  sortOptions: SortOption[] = [
    { value: 'name-asc', label: 'Name A-Z', direction: 'asc' },
    { value: 'name-desc', label: 'Name Z-A', direction: 'desc' },
    { value: 'price-asc', label: 'Price: Low to High', direction: 'asc' },
    { value: 'price-desc', label: 'Price: High to Low', direction: 'desc' },
    { value: 'rating-desc', label: 'Highest Rated', direction: 'desc' },
    { value: 'newest', label: 'Newest First', direction: 'desc' },
    { value: 'bestseller', label: 'Bestsellers', direction: 'desc' }
  ];

  selectedSort: string = 'name-asc';
  private subscription: Subscription = new Subscription();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadFilterOptions();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private loadFilterOptions(): void {
    this.subscription.add(
      this.productService.getAllProducts().subscribe(products => {
        // Get unique brands
        this.availableBrands = [...new Set(products.map(p => p.brand))].sort();
        
        // Get unique categories
        this.availableCategories = [...new Set(products.map(p => p.category))].sort();
        
        // Get price range
        const prices = products.map(p => p.price);
        this.minPrice = Math.min(...prices);
        this.maxPrice = Math.max(...prices);
        
        // Set initial price range
        this.filters.priceRange = { min: this.minPrice, max: this.maxPrice };
      })
    );
  }

  onPriceRangeChange(): void {
    this.emitFilters();
  }

  onBrandChange(brand: string, checked: boolean): void {
    if (checked) {
      this.filters.brands.push(brand);
    } else {
      this.filters.brands = this.filters.brands.filter(b => b !== brand);
    }
    this.emitFilters();
  }

  onCategoryChange(category: string, checked: boolean): void {
    if (checked) {
      this.filters.categories.push(category);
    } else {
      this.filters.categories = this.filters.categories.filter(c => c !== category);
    }
    this.emitFilters();
  }

  onRatingChange(rating: number, checked: boolean): void {
    if (checked) {
      this.filters.ratings.push(rating);
    } else {
      this.filters.ratings = this.filters.ratings.filter(r => r !== rating);
    }
    this.emitFilters();
  }

  onStockChange(checked: boolean): void {
    this.filters.inStock = checked;
    this.emitFilters();
  }

  onSaleChange(checked: boolean): void {
    this.filters.onSale = checked;
    this.emitFilters();
  }

  onShippingChange(checked: boolean): void {
    this.filters.freeShipping = checked;
    this.emitFilters();
  }

  onSortChange(): void {
    this.sortChange.emit(this.selectedSort);
  }

  clearFilters(): void {
    this.filters = {
      priceRange: { min: this.minPrice, max: this.maxPrice },
      brands: [],
      categories: [],
      ratings: [],
      inStock: false,
      onSale: false,
      freeShipping: false
    };
    this.emitFilters();
  }

  private emitFilters(): void {
    this.filtersChange.emit({ ...this.filters });
  }

  getActiveFiltersCount(): number {
    let count = 0;
    count += this.filters.brands.length;
    count += this.filters.categories.length;
    count += this.filters.ratings.length;
    if (this.filters.inStock) count++;
    if (this.filters.onSale) count++;
    if (this.filters.freeShipping) count++;
    if (this.filters.priceRange.min !== this.minPrice || this.filters.priceRange.max !== this.maxPrice) count++;
    return count;
  }
}

