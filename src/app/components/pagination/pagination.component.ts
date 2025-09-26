import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() currentPage: number = 1;
  @Input() totalPages: number = 1;
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 20;
  @Input() showPageNumbers: boolean = true;
  @Input() maxVisiblePages: number = 7;
  @Input() showFirstLast: boolean = true;
  @Input() showPrevNext: boolean = true;
  @Input() showItemsInfo: boolean = true;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();

  visiblePages: number[] = [];
  startItem: number = 0;
  endItem: number = 0;

  ngOnInit(): void {
    this.updatePagination();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.updatePagination();
  }

  private updatePagination(): void {
    this.calculateVisiblePages();
    this.calculateItemRange();
  }

  private calculateVisiblePages(): void {
    this.visiblePages = [];
    
    if (this.totalPages <= this.maxVisiblePages) {
      // Show all pages if total is less than max visible
      for (let i = 1; i <= this.totalPages; i++) {
        this.visiblePages.push(i);
      }
    } else {
      // Calculate which pages to show
      const halfVisible = Math.floor(this.maxVisiblePages / 2);
      let startPage = Math.max(1, this.currentPage - halfVisible);
      let endPage = Math.min(this.totalPages, startPage + this.maxVisiblePages - 1);

      // Adjust start page if we're near the end
      if (endPage - startPage < this.maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - this.maxVisiblePages + 1);
      }

      // Add first page and ellipsis if needed
      if (startPage > 1) {
        this.visiblePages.push(1);
        if (startPage > 2) {
          this.visiblePages.push(-1); // -1 represents ellipsis
        }
      }

      // Add visible pages
      for (let i = startPage; i <= endPage; i++) {
        this.visiblePages.push(i);
      }

      // Add last page and ellipsis if needed
      if (endPage < this.totalPages) {
        if (endPage < this.totalPages - 1) {
          this.visiblePages.push(-1); // -1 represents ellipsis
        }
        this.visiblePages.push(this.totalPages);
      }
    }
  }

  private calculateItemRange(): void {
    this.startItem = (this.currentPage - 1) * this.itemsPerPage + 1;
    this.endItem = Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.pageChange.emit(page);
      this.updatePagination();
    }
  }

  goToFirstPage(): void {
    this.goToPage(1);
  }

  goToLastPage(): void {
    this.goToPage(this.totalPages);
  }

  goToPreviousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  onItemsPerPageChange(newItemsPerPage: number): void {
    this.itemsPerPage = newItemsPerPage;
    this.currentPage = 1; // Reset to first page
    this.itemsPerPageChange.emit(newItemsPerPage);
    this.updatePagination();
  }

  isEllipsis(page: number): boolean {
    return page === -1;
  }

  canGoPrevious(): boolean {
    return this.currentPage > 1;
  }

  canGoNext(): boolean {
    return this.currentPage < this.totalPages;
  }

  getItemsPerPageOptions(): number[] {
    return [10, 20, 50, 100];
  }
}