import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, Observable, of, Subscription } from 'rxjs';
import { catchError, debounceTime, filter, map, startWith, switchMap } from 'rxjs/operators';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: false,
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit, OnDestroy {
  // FormControl used for the live search input (RxJS valueChanges stream)
  searchControl = new FormControl('');

  // Used for Two-Way Binding [(ngModel)] in the template
  maxPrice: number | null = null;

  // Categories for Query Parameter filtering
  categories: string[] = [
    'all',
    'electronics',
    'jewelery',
    "men's clothing",
    "women's clothing",
  ];
  selectedCategory = 'all';

  // Observable consumed by the Async pipe (| async) in the HTML template
  products$!: Observable<Product[]>;

  isLoading = false;
  errorMessage = '';
  addedMessage = '';

  // Store subscriptions so we can unsubscribe in ngOnDestroy
  private subscriptions = new Subscription();

  // Dependency Injection: Angular injects ProductService, ActivatedRoute, Router, ChangeDetectorRef
  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Lifecycle Hook 1: ngOnInit runs once after the component is initialized
  ngOnInit(): void {
    // Track selected category from URL query params (e.g., /products?category=electronics)
    const querySub = this.route.queryParams.subscribe((params) => {
      this.selectedCategory = params['category'] || 'all';
      this.cdr.markForCheck();
    });
    this.subscriptions.add(querySub);

    // Search input stream using RxJS operators: debounceTime + filter + startWith
    const search$ = this.searchControl.valueChanges.pipe(
      debounceTime(300), // Wait 300ms after user stops typing
      filter((value): value is string => value !== null), // Ignore null values
      startWith('') // Emit initial empty string so products load immediately
    );

    // Category stream from URL query parameters
    const category$ = this.route.queryParams.pipe(
      map((params) => params['category'] || 'all')
    );

    // Combine search term + category, then use switchMap to call the REST API
    this.products$ = combineLatest([search$, category$]).pipe(
      switchMap(([term, category]) => {
        this.isLoading = true;
        this.errorMessage = '';
        this.cdr.markForCheck();

        return this.productService.searchProducts(term, category).pipe(
          map((products) => {
            this.isLoading = false;
            this.cdr.markForCheck();
            return products;
          }),
          catchError((err: Error) => {
            this.isLoading = false;
            this.errorMessage = err.message;
            this.cdr.markForCheck();
            return of([]); // Return empty array so the UI stays alive
          })
        );
      })
    );
  }

  // Lifecycle Hook 2: ngOnDestroy runs right before the component is removed from the page
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // Helper used with Two-Way Binding (maxPrice)
  matchesMaxPrice(product: Product): boolean {
    if (!this.maxPrice || this.maxPrice <= 0) {
      return true;
    }
    return product.price <= this.maxPrice;
  }

  // Event Binding handler: add product to cart via Singleton Service
  addToCart(product: Product): void {
    this.productService.addToCart(product);
    this.addedMessage = `"${product.title}" added to cart!`;
    setTimeout(() => {
      this.addedMessage = '';
      this.cdr.markForCheck();
    }, 2000);
  }

  // Programmatic Navigation using Router with Route Parameters (/products/:id)
  viewDetails(productId: number): void {
    this.router.navigate(['/products', productId]);
  }
}
