import { Component, OnInit, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from './services/product.service';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';
import { WishlistService } from './services/wishlist.service';
import { ComparisonService } from './services/comparison.service';
import { NotificationComponent } from './components/notification/notification.component';
import { CartAnimationComponent } from './components/cart-animation/cart-animation.component';
import { SearchAutocompleteComponent } from './components/search-autocomplete/search-autocomplete.component';
import { Product } from './models/product.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink, FormsModule, NotificationComponent, CartAnimationComponent, SearchAutocompleteComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'ShopEasy';
  searchQuery: string = '';
  cartItemCount$: Observable<number>;
  wishlistCount$: Observable<number>;
  comparisonCount$: Observable<number>;
  isLoggedIn$: Observable<boolean>;
  currentUserName: string | null = null;
  categories$: Observable<string[]>;
  isScrolled = false;
  isMobileMenuOpen = false;
  searchResults: Product[] = [];
  showSearchResults = false;
  isDarkMode = false;
  showAccountMenu = false;
  deliveryLocation = 'United States';
  categorySidebarOpen = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private wishlistService: WishlistService,
    private comparisonService: ComparisonService,
    private router: Router
  ) {
    this.cartItemCount$ = this.cartService.cartCount$;
    this.wishlistCount$ = this.wishlistService.wishlistCount$;
    this.comparisonCount$ = this.comparisonService.comparison$.pipe(
      map(products => products.length)
    );
    this.isLoggedIn$ = this.authService.isLoggedIn$;
    this.categories$ = this.productService.getCategories();
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUserName = user ? user.firstName : null;
    });
    
    // Initialize dark mode
    this.initializeDarkMode();
  }

  initializeDarkMode(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      this.isDarkMode = savedTheme === 'dark' || (!savedTheme && prefersDark);
      this.applyTheme();
    }
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    }
  }

  private applyTheme(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
    }
  }

  // Functional Icon Methods
  toggleAccountMenu(): void {
    this.showAccountMenu = !this.showAccountMenu;
  }

  changeDeliveryLocation(): void {
    // Simulate location change
    const locations = ['United States', 'Canada', 'United Kingdom', 'Germany', 'France'];
    const currentIndex = locations.indexOf(this.deliveryLocation);
    const nextIndex = (currentIndex + 1) % locations.length;
    this.deliveryLocation = locations[nextIndex];
  }

  showTodaysDeals(): void {
    this.router.navigate(['/products'], { queryParams: { deals: 'today' } });
  }

  openCustomerService(): void {
    // Simulate customer service
    alert('Customer Service: 1-800-SHOPEASY\nHours: 24/7 Support Available');
  }

  openRegistry(): void {
    this.router.navigate(['/products'], { queryParams: { category: 'registry' } });
  }

  openGiftCards(): void {
    this.router.navigate(['/products'], { queryParams: { category: 'gift-cards' } });
  }

  openSell(): void {
    this.router.navigate(['/admin']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.showAccountMenu = false;
  }

  openComparison(): void {
    this.router.navigate(['/comparison']);
  }

  @HostListener('window:scroll', ['$event'])
  onScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  onSearchInput(): void {
    if (this.searchQuery.length > 2) {
      this.productService.searchProducts(this.searchQuery).subscribe(products => {
        this.searchResults = products;
        this.showSearchResults = true;
      });
    } else {
      this.showSearchResults = false;
      this.searchResults = [];
    }
  }

  onSearch(query: string): void {
    if (query && query.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: query } });
      this.showSearchResults = false;
    }
  }

  onSuggestionClick(suggestion: any): void {
    // Handle suggestion click - navigation is handled in the component
    console.log('Suggestion clicked:', suggestion);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.showSearchResults = false;
  }

  onSearchBlur(): void {
    // Delay hiding search results to allow clicking on results
    setTimeout(() => {
      this.showSearchResults = false;
    }, 200);
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  selectSearchResult(product: Product): void {
    this.searchQuery = product.name;
    this.showSearchResults = false;
    this.router.navigate(['/product', product.id]);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (this.isMobileMenuOpen) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
    document.body.classList.remove('no-scroll');
  }

  navigateToCategory(category: string): void {
    this.router.navigate(['/category', category]);
    this.closeMobileMenu();
  }

  toggleCategorySidebar(): void {
    this.categorySidebarOpen = !this.categorySidebarOpen;
  }

  closeCategorySidebar(): void {
    this.categorySidebarOpen = false;
  }
}