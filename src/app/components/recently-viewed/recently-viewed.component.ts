import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Product } from '../../models/product.model';
import { RecentlyViewedService } from '../../services/recently-viewed.service';

@Component({
  selector: 'app-recently-viewed',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recently-viewed.component.html',
  styleUrl: './recently-viewed.component.scss'
})
export class RecentlyViewedComponent implements OnInit, OnDestroy {
  recentlyViewedProducts: Product[] = [];
  private subscription: Subscription = new Subscription();

  constructor(
    private recentlyViewedService: RecentlyViewedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.subscription = this.recentlyViewedService.getRecentlyViewed().subscribe(
      (products: Product[]) => {
        this.recentlyViewedProducts = products;
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/product', product.id]);
  }

  removeProduct(productId: string, event: Event): void {
    event.stopPropagation();
    this.recentlyViewedService.removeProduct(productId);
  }

  clearAll(): void {
    this.recentlyViewedService.clearRecentlyViewed();
  }
}

