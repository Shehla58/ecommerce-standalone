import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { CartItem } from '../../models/cart.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent implements OnInit {
  cart$: Observable<any>;
  cartItems: CartItem[] = [];
  total = 0;
  subtotal = 0;
  shipping = 0;
  tax = 0;
  discount = 0;
  isProcessing = false;
  selectedPaymentMethod = 'card';
  selectedShippingMethod = 'standard';
  
  shippingInfo = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    zip: '',
    country: 'USA'
  };
  
  paymentInfo = {
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: '',
    billingAddress: {
      sameAsShipping: true,
      address: '',
      city: '',
      state: '',
      zip: ''
    }
  };

  shippingMethods = [
    { id: 'standard', name: 'Standard Shipping', price: 0, days: '5-7 business days' },
    { id: 'expedited', name: 'Expedited Shipping', price: 9.99, days: '2-3 business days' },
    { id: 'overnight', name: 'Overnight Shipping', price: 19.99, days: '1 business day' }
  ];

  paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'paypal', name: 'PayPal', icon: '🅿️' },
    { id: 'apple', name: 'Apple Pay', icon: '🍎' },
    { id: 'google', name: 'Google Pay', icon: 'G' }
  ];

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.cart$ = this.cartService.cart$;
  }

  ngOnInit(): void {
    this.cart$.subscribe(cart => {
      this.cartItems = cart.items;
      this.subtotal = cart.total;
      this.calculateTotals();
    });

    // Load user info if logged in
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.shippingInfo.firstName = user.firstName;
        this.shippingInfo.lastName = user.lastName;
        this.shippingInfo.email = user.email;
        this.shippingInfo.phone = user.phone || '';
        if (user.address && user.address.length > 0) {
          const address = user.address[0];
          this.shippingInfo.address = address.addressLine1;
          this.shippingInfo.city = address.city;
          this.shippingInfo.state = address.state;
          this.shippingInfo.zip = address.postalCode;
          this.shippingInfo.country = address.country;
        }
      }
    });
  }

  calculateTotals(): void {
    const selectedShipping = this.shippingMethods.find(s => s.id === this.selectedShippingMethod);
    this.shipping = selectedShipping ? selectedShipping.price : 0;
    this.tax = (this.subtotal + this.shipping) * 0.08; // 8% tax
    this.total = this.subtotal + this.shipping + this.tax - this.discount;
  }

  onShippingMethodChange(): void {
    this.calculateTotals();
  }

  onBillingAddressChange(): void {
    if (this.paymentInfo.billingAddress.sameAsShipping) {
      this.paymentInfo.billingAddress.address = this.shippingInfo.address;
      this.paymentInfo.billingAddress.city = this.shippingInfo.city;
      this.paymentInfo.billingAddress.state = this.shippingInfo.state;
      this.paymentInfo.billingAddress.zip = this.shippingInfo.zip;
    }
  }

  applyPromoCode(code: string): void {
    if (code.toLowerCase() === 'welcome10') {
      this.discount = this.subtotal * 0.1; // 10% discount
      this.calculateTotals();
      this.notificationService.success('Promo Code Applied!', '10% discount has been added to your order');
    } else {
      this.notificationService.error('Invalid Promo Code', 'The promo code you entered is not valid');
    }
  }

  placeOrder(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isProcessing = true;
    
    // Simulate order processing
    setTimeout(() => {
      this.isProcessing = false;
      this.notificationService.success('Order Placed!', 'Your order has been placed successfully');
      this.cartService.clearCart();
      this.router.navigate(['/orders']);
    }, 2000);
  }

  private validateForm(): boolean {
    const requiredFields = [
      'firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zip'
    ];
    
    for (const field of requiredFields) {
      if (!this.shippingInfo[field as keyof typeof this.shippingInfo]) {
        this.notificationService.error('Missing Information', `Please fill in ${field}`);
        return false;
      }
    }

    if (this.selectedPaymentMethod === 'card') {
      const cardFields = ['cardNumber', 'expiryDate', 'cvv', 'nameOnCard'];
      for (const field of cardFields) {
        if (!this.paymentInfo[field as keyof typeof this.paymentInfo]) {
          this.notificationService.error('Missing Payment Info', `Please fill in ${field}`);
          return false;
        }
      }
    }

    return true;
  }

}