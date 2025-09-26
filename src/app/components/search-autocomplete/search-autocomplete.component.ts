import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { SearchService, SearchSuggestion } from '../../services/search.service';

@Component({
  selector: 'app-search-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-autocomplete.component.html',
  styleUrl: './search-autocomplete.component.scss'
})
export class SearchAutocompleteComponent implements OnInit, OnDestroy {
  @Input() placeholder: string = 'Search for products...';
  @Input() showHistory: boolean = true;
  @Output() search = new EventEmitter<string>();
  @Output() suggestionClick = new EventEmitter<SearchSuggestion>();

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  searchQuery: string = '';
  suggestions: SearchSuggestion[] = [];
  searchHistory: string[] = [];
  popularSearches: string[] = [];
  showSuggestions: boolean = false;
  selectedIndex: number = -1;

  private searchSubject = new Subject<string>();
  private subscriptions: Subscription[] = [];

  constructor(
    private searchService: SearchService,
    private router: Router,
    private elementRef: ElementRef
  ) {}

  ngOnInit(): void {
    // Subscribe to search suggestions
    this.subscriptions.push(
      this.searchService.searchSuggestions$.subscribe(suggestions => {
        this.suggestions = suggestions;
        this.showSuggestions = suggestions.length > 0 && this.searchQuery.length > 0;
      })
    );

    // Subscribe to search history
    this.subscriptions.push(
      this.searchService.searchHistory$.subscribe(history => {
        this.searchHistory = history;
      })
    );

    // Subscribe to popular searches
    this.subscriptions.push(
      this.searchService.popularSearches$.subscribe(popular => {
        this.popularSearches = popular;
      })
    );

    // Handle search input with debounce
    this.subscriptions.push(
      this.searchSubject.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query => {
          if (query.length >= 2) {
            return this.searchService.getSuggestions(query);
          }
          return [];
        })
      ).subscribe()
    );

    // Handle clicks outside to close suggestions
    document.addEventListener('click', this.handleClickOutside.bind(this));
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    document.removeEventListener('click', this.handleClickOutside.bind(this));
  }

  onSearchInput(): void {
    this.searchSubject.next(this.searchQuery);
    this.selectedIndex = -1;
  }

  onSearchSubmit(): void {
    if (this.searchQuery.trim()) {
      this.searchService.addToSearchHistory(this.searchQuery);
      this.search.emit(this.searchQuery);
      this.router.navigate(['/search'], { queryParams: { q: this.searchQuery } });
      this.showSuggestions = false;
    }
  }

  onSuggestionClick(suggestion: SearchSuggestion): void {
    this.searchQuery = suggestion.text;
    this.searchService.addToSearchHistory(suggestion.text);
    this.suggestionClick.emit(suggestion);
    
    if (suggestion.type === 'product') {
      this.router.navigate(['/product', suggestion.id]);
    } else if (suggestion.type === 'category') {
      this.router.navigate(['/category', suggestion.id]);
    } else {
      this.router.navigate(['/search'], { queryParams: { q: suggestion.text } });
    }
    
    this.showSuggestions = false;
  }

  onHistoryClick(query: string): void {
    this.searchQuery = query;
    this.onSearchSubmit();
  }

  onPopularClick(query: string): void {
    this.searchQuery = query;
    this.onSearchSubmit();
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showSuggestions) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.suggestions.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.selectedIndex >= 0 && this.selectedIndex < this.suggestions.length) {
          this.onSuggestionClick(this.suggestions[this.selectedIndex]);
        } else {
          this.onSearchSubmit();
        }
        break;
      case 'Escape':
        this.showSuggestions = false;
        this.selectedIndex = -1;
        break;
    }
  }

  onFocus(): void {
    if (this.searchQuery.length >= 2) {
      this.showSuggestions = true;
    } else if (this.searchHistory.length > 0 || this.popularSearches.length > 0) {
      this.showSuggestions = true;
    }
  }

  onBlur(): void {
    // Delay hiding to allow clicks on suggestions
    setTimeout(() => {
      this.showSuggestions = false;
      this.selectedIndex = -1;
    }, 200);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.showSuggestions = false;
    this.selectedIndex = -1;
    this.searchInput.nativeElement.focus();
  }

  removeFromHistory(query: string, event: Event): void {
    event.stopPropagation();
    this.searchService.removeFromSearchHistory(query);
  }

  clearHistory(): void {
    this.searchService.clearSearchHistory();
  }

  private handleClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showSuggestions = false;
      this.selectedIndex = -1;
    }
  }
}

