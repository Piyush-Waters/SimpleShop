import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductDetailComponent } from './components/product-detail/product-detail.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: 'products', component: ProductListComponent },
  // Route Parameter (:id)
  { path: 'products/:id', component: ProductDetailComponent },
  { path: 'login', component: LoginComponent },
  // Lazy Loading Module + Route Guard (canActivate)
  {
    path: 'cart',
    canActivate: [authGuard],
    loadChildren: () => import('./cart/cart.module').then((m) => m.CartModule),
  },
  { path: '**', redirectTo: '/products' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}