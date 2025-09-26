import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Order, OrderItem, ShippingAddress, PaymentInfo } from '../../models/order.model';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];

  constructor() {}

  ngOnInit(): void {
    // Create a sample product for the order
    const sampleProduct: Product = {
      id: '1',
      name: 'Sample Product',
      description: 'This is a sample product for demonstration',
      price: 29.99,
      category: 'electronics',
      brand: 'Sample Brand',
      images: ['https://via.placeholder.com/100'],
      thumbnail: 'https://via.placeholder.com/100',
      rating: {
        rate: 4.5,
        count: 10
      },
      reviewCount: 10,
      inStock: true,
      stockQuantity: 50,
      tags: ['sample', 'demo'],
      specifications: [],
      reviews: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Create sample order item
    const orderItem: OrderItem = {
      product: sampleProduct,
      productId: '1',
      quantity: 2,
      price: 29.99,
      total: 59.98
    };

    // Create sample shipping address
    const shippingAddress: ShippingAddress = {
      firstName: 'John',
      lastName: 'Doe',
      addressLine1: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      postalCode: '90210',
      country: 'USA'
    };

    // Create sample payment info
    const paymentInfo: PaymentInfo = {
      method: 'credit_card',
      cardHolderName: 'John Doe',
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        addressLine1: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        postalCode: '90210',
        country: 'USA'
      }
    };

    this.orders = [
      {
        id: '1',
        orderNumber: 'ORD-001',
        userId: '1',
        items: [orderItem],
        subtotal: 59.98,
        tax: 4.80,
        shipping: 5.99,
        discount: 0,
        total: 70.77,
        status: 'delivered',
        paymentStatus: 'paid',
        shippingAddress: shippingAddress,
        paymentInfo: paymentInfo,
        trackingNumber: 'TRK789012',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        actualDelivery: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }
}