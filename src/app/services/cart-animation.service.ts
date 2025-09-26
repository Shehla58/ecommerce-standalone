import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CartAnimation {
  productId: string;
  productName: string;
  productImage: string;
  fromElement: HTMLElement | null;
  toElement: HTMLElement | null;
  isAnimating: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CartAnimationService {
  private animationSubject = new BehaviorSubject<CartAnimation | null>(null);
  public animation$ = this.animationSubject.asObservable();

  constructor() {}

  triggerAddToCartAnimation(
    productId: string, 
    productName: string, 
    productImage: string, 
    fromElement: HTMLElement | null = null,
    toElement: HTMLElement | null = null
  ): void {
    const animation: CartAnimation = {
      productId,
      productName,
      productImage,
      fromElement,
      toElement,
      isAnimating: true
    };

    this.animationSubject.next(animation);

    // Clear animation after 2 seconds
    setTimeout(() => {
      this.animationSubject.next(null);
    }, 2000);
  }

  clearAnimation(): void {
    this.animationSubject.next(null);
  }
}

