import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  products$: Observable<Product[]>;
  totalProducts = 0;
  totalOrders = 0;
  totalRevenue = 0;

  constructor(private productService: ProductService) {
    this.products$ = this.productService.getAllProducts();
  }

  ngOnInit(): void {
    this.products$.subscribe(products => {
      this.totalProducts = products.length;
    });
    
    this.totalOrders = 156;
    this.totalRevenue = 12500.50;
  }
}