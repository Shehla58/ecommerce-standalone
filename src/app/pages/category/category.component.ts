import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { BreadcrumbsComponent, BreadcrumbItem } from '../../components/breadcrumbs/breadcrumbs.component';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, ProductGridComponent, BreadcrumbsComponent, RouterLink],
  templateUrl: './category.component.html',
  styleUrl: './category.component.scss'
})
export class CategoryComponent implements OnInit {
  products$: Observable<Product[]>;
  paginatedProducts$: Observable<Product[]>;
  categoryName = '';
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  breadcrumbs: BreadcrumbItem[] = [];
  
  private pageSubject = new BehaviorSubject<number>(1);

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private router: Router
  ) {
    this.route.paramMap.subscribe(params => {
      const category = params.get('category') || '';
      this.categoryName = category;
      this.updateBreadcrumbs();
      this.loadProducts();
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.products$ = this.productService.getProductsByCategory(this.categoryName);
    
    this.paginatedProducts$ = combineLatest([
      this.products$,
      this.pageSubject.asObservable()
    ]).pipe(
      map(([products, page]) => {
        this.totalItems = products.length;
        const startIndex = (page - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return products.slice(startIndex, endIndex);
      })
    );
  }

  private updateBreadcrumbs(): void {
    this.breadcrumbs = [
      { label: 'Home', url: '/' },
      { label: 'Categories', url: '/products' },
      { label: this.categoryName, active: true }
    ];
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.pageSubject.next(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
    this.pageSubject.next(1);
  }

  onBreadcrumbClick(item: BreadcrumbItem): void {
    if (item.url) {
      this.router.navigate([item.url]);
    }
  }

  onProductClick(product: Product): void {
    this.router.navigate(['/product', product.id]);
  }

  onAddToCart(product: Product): void {
    // Add to cart logic
    console.log('Add to cart:', product);
  }

  onAddToWishlist(product: Product): void {
    // Add to wishlist logic
    console.log('Add to wishlist:', product);
  }

  onAddToComparison(product: Product): void {
    // Add to comparison logic
    console.log('Add to comparison:', product);
  }
}