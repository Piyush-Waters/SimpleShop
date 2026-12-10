# Simple Shop — Angular E-Commerce POC

## How to Run the Project

```bash
npm start
```

Then open `http://localhost:4200`.

- **Login credentials:** Email = `abc@w.com` | Password = `12345`
- Clicking **Cart** while logged out triggers the Route Guard (`authGuard`) and redirects you to `/login`. Once you log in with `abc@w.com` / `12345`, you can access the lazy-loaded **Cart** page.

---

## End-to-End Flow of the Website (Presentation Guide)

### 1. App Startup & Navigation Shell (`AppModule` → `App`)

> *"When the website loads, Angular bootstraps our root module* `AppModule`*, which brings in* `BrowserModule`*,* `HttpClientModule` *for API calls,* `FormsModule` *&* `ReactiveFormsModule` *for forms, and* `AppRoutingModule` *for navigation."*

- Our root component `App` (`src/app/app.component.ts`) renders the top navbar and a `<router-outlet>`.
- In the navbar:
  - **Interpolation** (`{{ storeName }}`) displays the store title.
  - **RouterLink** handles navigation between **Products**, **Cart**, and **Login** without refreshing the page.
  - The **Async Pipe** (`cartCount$ | async` and `isLoggedIn$ | async`) subscribes directly to RxJS **Observables** from our services to show the live cart count and swap between **Login** and **Logout**.
- By default, `AppRoutingModule` redirects the empty path `''` to `/products`.

---

### 2. Products Panel — Fetching & Displaying Data (`ProductListComponent` + `ProductService`)

> *"To keep API logic separate from the UI, we created a **Singleton Service** called* `ProductService` *(*`providedIn: 'root'`*), which is injected into components via **Dependency Injection**."*

1. **Calling the REST API (**`ProductService`**)**:
   - `ProductService` injects Angular's `HttpClient` in its constructor and makes HTTP `GET` calls to a public **REST API** (`https://fakestoreapi.com/products`).
   - It uses RxJS `map` to format the API response and `catchError` **/** `throwError` for **Error Handling** if the network or server fails.
2. **Lifecycle Hooks (**`ngOnInit` **&** `ngOnDestroy`**)**:
   - When `ProductListComponent` loads, `ngOnInit` sets up two reactive streams:
     - **Search box (**`FormControl.valueChanges`**)** piped through RxJS operators:
       - `debounceTime(300)` → waits 300ms after the user stops typing so we don't spam the API.
       - `filter` → ignores `null` values.
     - **Category buttons** → update URL **Query Parameters** (like `/products?category=electronics`), which we read via `ActivatedRoute.queryParams`.
   - Both streams are combined and passed into `switchMap`, which cancels any old request and fetches the latest matching products from `ProductService`.
   - When the user leaves the page, `ngOnDestroy` unsubscribes from manual subscriptions to prevent memory leaks.
3. **Rendering in the Template (**`product-list.component.html`**)**:
   - The **Async Pipe** (`products$ | async`) subscribes to the product Observable automatically.
   - **Structural Directives**: `*ngIf` controls loading/error messages and `*ngFor` loops through the product cards.
   - **Data Binding**:
     - **Interpolation** (`{{ product.title }}`) shows text.
     - **Property Binding** (`[src]`, `[alt]`, `[disabled]`) binds data to HTML attributes.
     - **Event Binding** (`(click)="addToCart(product)"`) triggers actions.
     - **Two-Way Binding** (`[(ngModel)]="maxPrice"`) syncs the max-price filter input directly with the component variable.
   - **Attribute & Custom Directives**:
     - `[ngClass]` highlights the active category button.
     - `[ngStyle]` colors prices green for budget items (`<$50`) and orange for premium items.
     - Our **Custom Directive** `appHighlight` (`HighlightDirective`) uses `ElementRef` and `@HostListener` to highlight a product card on hover.
   - **Built-in & Custom Pipes**:
     - Built-in `currency` pipe formats prices (`$19.99`) and `date` pipe formats the listing date.
     - Our **Custom Pipe** `shorten` (`ShortenPipe`) trims long product descriptions to 70 characters with `...`.

---

### 3. Product Details & Review Form (`ProductDetailComponent`)

> *"Clicking 'Details' on any product uses programmatic navigation (*`router.navigate(['/products', id])`*) to open a dynamic route with a **Route Parameter** (*`/products/:id`*)."*

- `ProductDetailComponent` reads the `:id` from `ActivatedRoute.paramMap`, uses RxJS `switchMap` to call `productService.getProductById(id)`, and renders the product using the `async` **pipe**.
- Below the product, we built a **Template-Driven Form** (`#reviewForm="ngForm"` with `[(ngModel)]` and HTML `required` / `minlength` attributes) so users can post product reviews with live validation.

---

### 4. Protecting Cart with a Route Guard & Reactive Login Form (`authGuard` + `LoginComponent` + `AuthService`)

> *"Our Cart page is protected so unauthenticated users cannot open it directly."*

1. **Route Guard (**`authGuard`**)**:
   - In `AppRoutingModule`, the `/cart` route uses `canActivate: [authGuard]`.
   - `authGuard` checks `AuthService.isAuthenticated()`. If the user isn't logged in, it blocks access and redirects them to `/login?reason=auth` (using a **Query Parameter** to display a helpful message).
2. **Reactive Login Form (**`LoginComponent`**)**:
   - Built with Angular **Reactive Forms** using `FormBuilder`, `FormGroup`, and `FormControl`.
   - Applies **Built-in Validators** (`Validators.required`, `Validators.email`, `Validators.minLength(5)`) plus our **Custom Validator** (`noSpacesValidator`) which rejects spaces in email or password.
3. **Authentication (**`AuthService`**)**:
   - On form submit, `LoginComponent` calls the **Singleton Service** `AuthService.login(email, password)`.
   - Only `abc@w.com` / `12345` is accepted. Once valid, `AuthService` updates its RxJS `BehaviorSubject` (`isLoggedIn$`), the navbar automatically updates via the `async` pipe, and the Router navigates the user to `/cart`.

---

### 5. Lazy-Loaded Cart Module (`CartModule` + `CartComponent`)

> *"To keep the initial app bundle small and fast, the Cart feature is built as a **Lazy-Loaded Module**."*

- In `AppRoutingModule`, `/cart` uses `loadChildren` to load `CartModule` on demand—meaning the browser only downloads the Cart code chunk when the user actually visits `/cart`.
- Because `ProductService` is a **Singleton Service** (`providedIn: 'root'`), the cart items added on the Products page are automatically available inside the lazy-loaded `CartComponent` via `cartItems$`.
- `CartComponent` uses RxJS `map` to calculate `totalPrice$`, displays items with `*ngFor` and the `currency` pipe, and lets the user remove items or clear the cart.

---

> *"To summarize: our POC follows a clean Angular architecture—**Components** handle the UI with **Data Binding**, **Directives**, and **Pipes**; **Singleton Services** injected via **Dependency Injection** handle **REST API** calls via* `HttpClient` *and share state using **RxJS Observables and operators** (*`debounceTime`*,* `filter`*,* `switchMap`*,* `map`*,* `catchError`*); **Angular Router** manages navigation with **Route/Query Parameters**, a **Route Guard**, and a **Lazy-Loaded Module**; and we demonstrated both **Template-Driven** and **Reactive Forms** with built-in and custom validators."*

---

## Where the Data Loads From

The product data is loaded from a **free public REST API** called **Fake Store API**: `https://fakestoreapi.com/products`.

- **All products:** `https://fakestoreapi.com/products`
- **Category filter:** `https://fakestoreapi.com/products/category/<category>`
- **Single product detail:** `https://fakestoreapi.com/products/<id>`

**Data flow chain:**
`Fake Store REST API (JSON)` → `ProductService (HttpClient.get)` → `ProductListComponent (products$ Observable)` → `HTML Template (products$ | async + *ngFor)`

*(Cart items and reviews live in memory in* `ProductService` *and* `ProductDetailComponent`*, so they reset on page refresh.)*

---

## Complete Concept-by-Concept Code Map

### 1. Components & Data Binding

- **Component decorator, Template & Styles**: `@Component` with `selector`, `templateUrl`, `styleUrl` across all components (e.g., `src/app/app.component.ts`).
- **Component Lifecycle (**`ngOnInit`**,** `ngOnDestroy`**)**: `src/app/components/product-list/product-list.component.ts` (lines 50–99).
- **Interpolation (**`{{ ... }}`**)**: `src/app/app.component.html` (line 3), `src/app/components/product-list/product-list.component.html` (line 52).
- **Property binding (**`[prop]="..."`**)**: `[src]`, `[alt]`, `[disabled]` in `src/app/components/product-list/product-list.component.html` (lines 49, 73).
- **Event binding (**`(event)="..."`**)**: `(click)` in `src/app/components/product-list/product-list.component.html` (lines 68–75) & `src/app/app.component.html` (line 21); `(ngSubmit)` in `src/app/components/login/login.component.html` (line 13).
- **Two-way binding (**`[(ngModel)]`**)**: `[(ngModel)]="maxPrice"` in `src/app/components/product-list/product-list.component.html` (lines 13–18), and `[(ngModel)]="reviewerName"` / `[(ngModel)]="reviewComment"` in `src/app/components/product-detail/product-detail.component.html` (lines 31–53).

### 2. Directives & Pipes

- **Structural directives (**`*ngIf`**,** `*ngFor`**)**: `src/app/components/product-list/product-list.component.html` (lines 23, 34–36, 42) and `src/app/cart/cart.component.html` (line 10).
- **Attribute directives (**`ngClass`**,** `ngStyle`**)**: `[ngClass]` (line 26) and `[ngStyle]` (lines 58–63) in `src/app/components/product-list/product-list.component.html`.
- **Custom directive (**`appHighlight`**)**: `src/app/directives/highlight.directive.ts`, applied in `src/app/components/product-list/product-list.component.html` (line 46).
- **Built-in pipes (**`currency`**,** `date`**)**: `src/app/components/product-list/product-list.component.html` (lines 62, 66), `product-detail.component.html`, and `cart.component.html`.
- **Custom pipe (**`shorten`**)**: `src/app/pipes/shorten.pipe.ts`, used in `src/app/components/product-list/product-list.component.html` (line 55).

### 3. Services, Dependency Injection & HTTP

- **Services & Singleton services (**`providedIn: 'root'`**)**: `src/app/services/auth.service.ts` and `src/app/services/product.service.ts`.
- **Dependency Injection**: Constructor injection across services and components (e.g., `ProductService` line 25, `ProductListComponent` lines 41–46).
- `HttpClientModule` **& REST API integration**: `HttpClientModule` imported in `src/app/app.module.ts` (line 25); REST API calls in `src/app/services/product.service.ts` (lines 28–54).
- **RxJS Basics, Observables & Error handling**: `BehaviorSubject` + `.asObservable()`, `catchError` + `throwError` in `product.service.ts`, and `catchError` returning `of([])` / `of(null)` in `product-list.component.ts` & `product-detail.component.ts`.

### 4. Angular Router & Navigation

- **Angular Router**: `src/app/app-routing.module.ts` (`RouterModule.forRoot(routes)`) and `<router-outlet>` in `src/app/app.component.html` (line 28).
- **Navigation**: `routerLink` in templates and `this.router.navigate(...)` in `product-list.component.ts`, `login.component.ts`, and `app.component.ts`.
- **Route parameters**: `products/:id` in `src/app/app-routing.module.ts` (line 11), read via `ActivatedRoute.paramMap` in `src/app/components/product-detail/product-detail.component.ts` (lines 31–33).
- **Query parameters**: `[queryParams]="{ category: cat }"` in `product-list.component.html` (line 25) read in `product-list.component.ts`; `?reason=auth` sent by `authGuard` and read in `login.component.ts`.
- **Lazy loading modules**: `CartModule` (`src/app/cart/cart.module.ts`) loaded via `loadChildren` in `src/app/app-routing.module.ts` (lines 14–18).
- **Route guards**: `authGuard` in `src/app/guards/auth.guard.ts`, attached via `canActivate: [authGuard]` on `/cart`.

### 5. Forms & Validators

- **Template-driven forms**: Review form in `src/app/components/product-detail/product-detail.component.html` (lines 24–60).
- **Reactive forms (**`FormGroup`**,** `FormControl`**,** `FormBuilder`**)**: Login form in `src/app/components/login/login.component.ts` (lines 26–38) and `login.component.html` (lines 13–48).
- **Built-in validators**: `Validators.required`, `Validators.email`, `Validators.minLength(5)` in `login.component.ts`.
- **Custom validator (**`noSpacesValidator`**)**: `src/app/validators/custom.validators.ts` (lines 4–10).

### 6. RxJS Operators & Async Pipe

- `debounceTime`**,** `filter`**,** `switchMap`**,** `map`: Chained in `src/app/components/product-list/product-list.component.ts` (lines 59–92), `product-detail.component.ts` (line 32), `product.service.ts` (lines 21, 36), and `cart.component.ts` (line 21).
- **Async pipe (**`| async`**)**: Used in `product-list.component.html` (`products$ | async`), `product-detail.component.html` (`product$ | async`), `app.component.html` (`isLoggedIn$ | async`, `cartCount$ | async`), and `cart.component.html` (`cartItems$ | async`, `totalPrice$ | async`).
