import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

export interface Deal {
  id: string;
  product: Product;
  originalPrice: number;
  discountPrice: number;
  discountPercentage: number;
  endTime: Date;
  stockLeft: number;
  totalStock: number;
  isFlashSale: boolean;
  category: string;
}

@Component({
  selector: 'app-daily-deals',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './daily-deals.component.html',
  styleUrl: './daily-deals.component.scss'
})
export class DailyDealsComponent implements OnInit, OnDestroy {
  deals: Deal[] = [];
  currentDealIndex: number = 0;
  timeLeft: string = '';
  private timerSubscription: Subscription = new Subscription();
  private productSubscription: Subscription = new Subscription();

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDeals();
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.timerSubscription.unsubscribe();
    this.productSubscription.unsubscribe();
  }

  private loadDeals(): void {
    this.productSubscription = this.productService.getAllProducts().subscribe(products => {
      this.deals = this.generateDeals(products);
    });
  }

  private generateDeals(products: Product[]): Deal[] {
    const deals: Deal[] = [];
    const now = new Date();
    
    // Create daily deals
    products.slice(0, 8).forEach((product, index) => {
      const discountPercentage = Math.floor(Math.random() * 50) + 10; // 10-60% off
      const originalPrice = product.price;
      const discountPrice = originalPrice * (1 - discountPercentage / 100);
      
      // Set end time (24 hours from now for daily deals, 2-6 hours for flash sales)
      const endTime = new Date(now.getTime() + (24 * 60 * 60 * 1000));
      
      const deal: Deal = {
        id: `deal-${product.id}`,
        product,
        originalPrice,
        discountPrice: Math.round(discountPrice * 100) / 100,
        discountPercentage,
        endTime,
        stockLeft: Math.floor(Math.random() * 50) + 10,
        totalStock: Math.floor(Math.random() * 100) + 50,
        isFlashSale: index < 3, // First 3 are flash sales
        category: product.category
      };
      
      deals.push(deal);
    });
    
    return deals;
  }

  private startTimer(): void {
    this.timerSubscription = interval(1000).subscribe(() => {
      this.updateTimeLeft();
    });
  }

  private updateTimeLeft(): void {
    if (this.deals.length > 0) {
      const currentDeal = this.deals[this.currentDealIndex];
      const now = new Date();
      const timeDiff = currentDeal.endTime.getTime() - now.getTime();
      
      if (timeDiff > 0) {
        const hours = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
        
        this.timeLeft = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        this.timeLeft = '00:00:00';
        // Move to next deal if current one expired
        this.nextDeal();
      }
    }
  }

  nextDeal(): void {
    if (this.deals.length > 0) {
      this.currentDealIndex = (this.currentDealIndex + 1) % this.deals.length;
    }
  }

  previousDeal(): void {
    if (this.deals.length > 0) {
      this.currentDealIndex = this.currentDealIndex === 0 ? this.deals.length - 1 : this.currentDealIndex - 1;
    }
  }

  goToDeal(deal: Deal): void {
    this.router.navigate(['/product', deal.product.id]);
  }

  getCurrentDeal(): Deal | null {
    return this.deals.length > 0 ? this.deals[this.currentDealIndex] : null;
  }

  getStockPercentage(deal: Deal): number {
    return (deal.stockLeft / deal.totalStock) * 100;
  }

  getFlashSales(): Deal[] {
    return this.deals.filter(deal => deal.isFlashSale);
  }

  getDailyDeals(): Deal[] {
    return this.deals.filter(deal => !deal.isFlashSale);
  }
}

