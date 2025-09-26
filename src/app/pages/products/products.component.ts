import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../components/breadcrumbs/breadcrumbs.component';
import { Product } from '../../models/product.model';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, ProductGridComponent, BreadcrumbsComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss'
})
export class ProductsComponent implements OnInit {
  allProducts$: Observable<Product[]>;
  filteredProducts$: Observable<Product[]>;
  paginatedProducts$: Observable<Product[]>;
  categories$: Observable<string[]>;
  
  selectedCategory = '';
  searchQuery = '';
  currentPage = 1;
  itemsPerPage = 12;
  breadcrumbs: BreadcrumbItem[] = [];
  totalItems = 0;
  
  private categorySubject = new BehaviorSubject<string>('');
  private searchSubject = new BehaviorSubject<string>('');
  private pageSubject = new BehaviorSubject<number>(1);

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.allProducts$ = this.productService.getAllProducts();
    this.categories$ = this.productService.getCategories();
    
    // Combine category and search filters
    this.filteredProducts$ = combineLatest([
      this.allProducts$,
      this.categorySubject.asObservable(),
      this.searchSubject.asObservable()
    ]).pipe(
      map(([products, category, search]) => {
        let filtered = products;
        
        if (category) {
          filtered = filtered.filter(p => p.category === category);
        }
        
        if (search) {
          const query = search.toLowerCase();
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
          );
        }
        
        this.totalItems = filtered.length;
        return filtered;
      })
    );
    
    // Add pagination
    this.paginatedProducts$ = combineLatest([
      this.filteredProducts$,
      this.pageSubject.asObservable()
    ]).pipe(
      map(([products, page]) => {
        const startIndex = (page - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return products.slice(startIndex, endIndex);
      })
    );

    // Initialize breadcrumbs
    this.updateBreadcrumbs();
  }

  ngOnInit(): void {
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.categorySubject.next(category);
    this.resetPagination();
  }

  onSearch(): void {
    this.searchSubject.next(this.searchQuery);
    this.resetPagination();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.pageSubject.next(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateBreadcrumbs(): void {
    this.breadcrumbs = [
      { label: 'All Products', url: '/products', active: !this.selectedCategory && !this.searchQuery }
    ];

    if (this.selectedCategory) {
      this.breadcrumbs.push({
        label: this.selectedCategory,
        url: `/products?category=${this.selectedCategory}`,
        active: !this.searchQuery
      });
    }

    if (this.searchQuery) {
      this.breadcrumbs.push({
        label: `Search: "${this.searchQuery}"`,
        active: true
      });
    }
  }

  onBreadcrumbClick(item: BreadcrumbItem): void {
    if (item.url) {
      this.router.navigate([item.url]);
    }
  }

  addToComparison(product: Product): void {
    // Add comparison logic here
    console.log('Add to comparison:', product);
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
    this.pageSubject.next(1);
  }

  private resetPagination(): void {
    this.currentPage = 1;
    this.pageSubject.next(1);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    this.notificationService.success('Added to Cart', `${product.name} has been added to your cart successfully!`);
  }

  toggleWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    const isInWishlist = this.wishlistService.isInWishlist(product.id);
    if (isInWishlist) {
      this.notificationService.success('Added to Wishlist', `${product.name} has been added to your wishlist!`);
    } else {
      this.notificationService.info('Removed from Wishlist', `${product.name} has been removed from your wishlist.`);
    }
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  viewProduct(productId: string): void {
    this.router.navigate(['/product', productId]);
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }
}