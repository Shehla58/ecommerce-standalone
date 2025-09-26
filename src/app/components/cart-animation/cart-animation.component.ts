import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { CartAnimationService, CartAnimation } from '../../services/cart-animation.service';

@Component({
  selector: 'app-cart-animation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-animation.component.html',
  styleUrl: './cart-animation.component.scss'
})
export class CartAnimationComponent implements OnInit, OnDestroy {
  currentAnimation: CartAnimation | null = null;
  private animationSubscription: Subscription = new Subscription();

  constructor(private cartAnimationService: CartAnimationService) {}

  ngOnInit(): void {
    this.animationSubscription = this.cartAnimationService.animation$.subscribe(
      (animation: CartAnimation | null) => {
        this.currentAnimation = animation;
      }
    );
  }

  ngOnDestroy(): void {
    this.animationSubscription.unsubscribe();
  }

  onAnimationComplete(): void {
    this.cartAnimationService.clearAnimation();
  }
}

