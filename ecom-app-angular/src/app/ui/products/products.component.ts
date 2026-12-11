import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../model/ecom.models';
import { EcomApiService } from '../../services/ecom-api.service';
import { apiErrorMessage } from '../../services/api-error';

@Component({ selector: 'app-products', templateUrl: './products.component.html' })
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  error = '';

  constructor(private readonly api: EcomApiService, private readonly destroyRef: DestroyRef) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.products().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: products => { this.products = products; this.loading = false; },
      error: error => { this.error = apiErrorMessage(error); this.loading = false; }
    });
  }
}
