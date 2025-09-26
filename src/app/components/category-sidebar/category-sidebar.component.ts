import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface Category {
  id: string;
  name: string;
  icon: string;
  children?: Category[];
  productCount?: number;
  isExpanded?: boolean;
}

@Component({
  selector: 'app-category-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-sidebar.component.html',
  styleUrls: ['./category-sidebar.component.scss']
})
export class CategorySidebarComponent {
  @Input() categories: Category[] = [];
  @Input() isOpen: boolean = false;
  @Output() categorySelected = new EventEmitter<Category>();
  @Output() sidebarToggle = new EventEmitter<boolean>();

  constructor(private router: Router) {}

  toggleCategory(category: Category) {
    category.isExpanded = !category.isExpanded;
  }

  selectCategory(category: Category) {
    this.categorySelected.emit(category);
    this.router.navigate(['/category', category.id]);
  }

  toggleSidebar() {
    this.isOpen = !this.isOpen;
    this.sidebarToggle.emit(this.isOpen);
  }

  closeSidebar() {
    this.isOpen = false;
    this.sidebarToggle.emit(false);
  }
}