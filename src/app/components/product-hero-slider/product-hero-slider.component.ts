import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-hero-slider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-hero-slider.component.html',
  styleUrls: ['./product-hero-slider.component.scss']
})
export class ProductHeroSliderComponent implements OnInit, OnDestroy {
  @Input() products: Product[] = [];
  @Input() autoplay: boolean = true;
  @Input() autoplayInterval: number = 5000;

  currentIndex = 0;
  private autoplayTimer: any;

  constructor(private router: Router) {}

  ngOnInit() {
    if (this.autoplay && this.products.length > 1) {
      this.startAutoplay();
    }
  }

  ngOnDestroy() {
    this.stopAutoplay();
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.products.length;
  }

  previousSlide() {
    this.currentIndex = this.currentIndex === 0 ? this.products.length - 1 : this.currentIndex - 1;
  }

  goToSlide(index: number) {
    this.currentIndex = index;
  }

  viewProduct(product: Product) {
    this.router.navigate(['/product', product.id]);
  }

  addToCart(product: Product) {
    // This will be handled by parent component
    console.log('Add to cart:', product.name);
  }

  private startAutoplay() {
    this.autoplayTimer = setInterval(() => {
      this.nextSlide();
    }, this.autoplayInterval);
  }

  private stopAutoplay() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  onMouseEnter() {
    this.stopAutoplay();
  }

  onMouseLeave() {
    if (this.autoplay) {
      this.startAutoplay();
    }
  }
}


