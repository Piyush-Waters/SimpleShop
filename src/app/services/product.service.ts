import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Product } from '../models/product.model';
import { environment } from '../../environments/environment';

// Singleton Service: shared across all components and lazy-loaded modules.
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  // Public REST API URL loaded from .env (via src/environments/environment.ts)
  private apiUrl = environment.apiUrl;

  // Cart state stored in a BehaviorSubject (RxJS Observable)
  private cartSubject = new BehaviorSubject<Product[]>([]);
  cartItems$: Observable<Product[]> = this.cartSubject.asObservable();

  // RxJS map operator: derive total cart item count from cartItems$
  cartCount$: Observable<number> = this.cartItems$.pipe(
    map((items) => items.length)
  );

  // Dependency Injection: Angular injects HttpClient automatically
  constructor(private http: HttpClient) {}

  // REST API integration + RxJS map + Error handling (catchError)
  getProducts(category?: string): Observable<Product[]> {
    const url =
      category && category !== 'all'
        ? `${this.apiUrl}/category/${encodeURIComponent(category)}`
        : this.apiUrl;

    return this.http.get<any[]>(url).pipe(
      map((items) =>
        items.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          category: item.category,
          description: item.description,
          image: item.image,
          createdAt: new Date(), // Used to demonstrate Angular's built-in date pipe
        }))
      ),
      catchError((error) => {
        console.error('API Error while fetching products:', error);
        return throwError(
          () => new Error('Could not load products from the server. Please try again.')
        );
      })
    );
  }

  // Fetch a single product by ID (used with Route Parameters)
  getProductById(id: number): Observable<Product> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        category: item.category,
        description: item.description,
        image: item.image,
        createdAt: new Date(),
      })),
      catchError((error) => {
        console.error('API Error while fetching product detail:', error);
        return throwError(() => new Error('Product not found or server error.'));
      })
    );
  }

  // Search products by keyword (used with debounceTime + filter + switchMap)
  searchProducts(searchTerm: string, category?: string): Observable<Product[]> {
    return this.getProducts(category).pipe(
      map((products) => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) {
          return products;
        }
        return products.filter((p) => p.title.toLowerCase().includes(term));
      })
    );
  }

  // Cart helper methods
  addToCart(product: Product): void {
    const currentItems = this.cartSubject.value;
    this.cartSubject.next([...currentItems, product]);
  }

  removeFromCart(index: number): void {
    const updated = this.cartSubject.value.filter((_, i) => i !== index);
    this.cartSubject.next(updated);
  }

  clearCart(): void {
    this.cartSubject.next([]);
  }
}
