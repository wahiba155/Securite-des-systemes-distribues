import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Order } from '../../model/ecom.models';
import { EcomApiService } from '../../services/ecom-api.service';
import { apiErrorMessage } from '../../services/api-error';

@Component({ selector: 'app-orders', templateUrl: './orders.component.html' })
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  error = '';

  constructor(private readonly api: EcomApiService, private readonly destroyRef: DestroyRef) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.orders().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: orders => { this.orders = orders; this.loading = false; },
      error: error => { this.error = apiErrorMessage(error); this.loading = false; }
    });
  }

  total(order: Order): number {
    return order.productItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}
