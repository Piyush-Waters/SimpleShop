import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartRoutingModule } from './cart-routing.module';
import { CartComponent } from './cart.component';

// Lazy-Loaded Feature Module: loaded on demand only when the user navigates to /cart
@NgModule({
  declarations: [CartComponent],
  imports: [CommonModule, CartRoutingModule],
})
export class CartModule {}
