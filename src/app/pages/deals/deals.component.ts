import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-deals',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './deals.component.html',
  styleUrl: './deals.component.scss'
})
export class DealsComponent implements OnInit {
  deals$: Observable<Product[]>;
  flashSales$: Observable<Product[]>;
  dailyDeals$: Observable<Product[]>;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    // Get products on sale
    this.deals$ = this.productService.getOnSaleProducts();
    
    // Get featured products as flash sales
    this.flashSales$ = this.productService.getFeaturedProducts().pipe(
      map(products => products.slice(0, 8))
    );
    
    // Get bestseller products as daily deals
    this.dailyDeals$ = this.productService.getBestsellers().pipe(
      map(products => products.slice(0, 12))
    );
  }

  getDiscountPercentage(product: Product): number {
    if (product.originalPrice && product.price < product.originalPrice) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  }
}
