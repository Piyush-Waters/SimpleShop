import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Product, Review } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-detail',
  standalone: false,
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  product$!: Observable<Product | null>;
  errorMessage = '';

  // Properties for the Template-Driven Review Form
  reviewerName = '';
  reviewComment = '';
  reviews: Review[] = [];

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Route Parameter (:id) + RxJS switchMap + Error Handling (catchError)
    this.product$ = this.route.paramMap.pipe(
      switchMap((params) => {
        const id = Number(params.get('id'));
        return this.productService.getProductById(id).pipe(
          catchError((err: Error) => {
            this.errorMessage = err.message;
            this.cdr.markForCheck();
            return of(null);
          })
        );
      })
    );
  }

  addToCart(product: Product): void {
    this.productService.addToCart(product);
    alert(`"${product.title}" added to cart!`);
  }

  // Template-Driven Form submit handler
  submitReview(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.reviews.push({
      name: this.reviewerName,
      comment: this.reviewComment,
      date: new Date(),
    });

    form.resetForm();
  }
}
