import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { RecentlyViewedService } from '../../services/recently-viewed.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  product$: Observable<Product>;
  quantity = 1;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private recentlyViewedService: RecentlyViewedService
  ) {
    const productId = this.route.snapshot.paramMap.get('id') || '1';
    this.product$ = this.productService.getProductById(productId);
  }

  ngOnInit(): void {
    // Track product view
    this.product$.subscribe(product => {
      this.recentlyViewedService.addProduct(product);
    });
  }

  addToCart(): void {
    console.log('Adding to cart:', this.quantity);
  }
}