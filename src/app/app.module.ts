import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { App } from './app.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductDetailComponent } from './components/product-detail/product-detail.component';
import { LoginComponent } from './components/login/login.component';
import { HighlightDirective } from './directives/highlight.directive';
import { ShortenPipe } from './pipes/shorten.pipe';

@NgModule({
  declarations: [
    App,
    ProductListComponent,
    ProductDetailComponent,
    LoginComponent,
    HighlightDirective,
    ShortenPipe,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,     // Enables HttpClient for REST API calls
    FormsModule,          // Enables [(ngModel)] and Template-Driven Forms
    ReactiveFormsModule,  // Enables FormGroup, FormControl, FormBuilder (Reactive Forms)
    AppRoutingModule,     // Enables Angular Router
  ],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}
