import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from './services/auth.service';
import { ProductService } from './services/product.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  storeName = 'Simple Shop';
  isLoggedIn$: Observable<boolean>;
  cartCount$: Observable<number>;

  constructor(
    public authService: AuthService,
    private productService: ProductService,
    private router: Router
  ) {
    this.isLoggedIn$ = this.authService.isLoggedIn$;
    this.cartCount$ = this.productService.cartCount$;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
