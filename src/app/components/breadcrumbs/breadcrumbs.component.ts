import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface BreadcrumbItem {
  label: string;
  url?: string;
  icon?: string;
  active?: boolean;
}

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './breadcrumbs.component.html',
  styleUrl: './breadcrumbs.component.scss'
})
export class BreadcrumbsComponent {
  @Input() items: BreadcrumbItem[] = [];
  @Input() showHome: boolean = true;
  @Input() homeIcon: string = 'fas fa-home';
  @Input() separator: string = '›';
  @Input() maxItems: number = 5;

  @Output() breadcrumbClick = new EventEmitter<BreadcrumbItem>();

  constructor(private router: Router) {}

  onBreadcrumbClick(item: BreadcrumbItem): void {
    if (item.url && !item.active) {
      this.router.navigate([item.url]);
    }
    this.breadcrumbClick.emit(item);
  }

  getDisplayItems(): BreadcrumbItem[] {
    if (this.items.length <= this.maxItems) {
      return this.items;
    }

    // Show first item, ellipsis, and last few items
    const firstItem = this.items[0];
    const lastItems = this.items.slice(-(this.maxItems - 2));
    
    return [
      firstItem,
      { label: '...', active: false },
      ...lastItems
    ];
  }

  isClickable(item: BreadcrumbItem): boolean {
    return !!(item.url && !item.active);
  }
}
