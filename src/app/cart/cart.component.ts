import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../models/product.model';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  cartItems$: Observable<Product[]>;
  totalPrice$: Observable<number>;

  constructor(private productService: ProductService) {
    this.cartItems$ = this.productService.cartItems$;

    // RxJS map operator: calculate total price from cart items
    this.totalPrice$ = this.cartItems$.pipe(
      map((items) => items.reduce((sum, item) => sum + item.price, 0))
    );
  }

  removeItem(index: number): void {
    this.productService.removeFromCart(index);
  }

  clearCart(): void {
    this.productService.clearCart();
  }
}
