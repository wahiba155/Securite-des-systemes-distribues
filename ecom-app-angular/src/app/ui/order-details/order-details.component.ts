import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { EMPTY, Subject, catchError, startWith, switchMap, tap } from 'rxjs';
import { Order } from '../../model/ecom.models';
import { EcomApiService } from '../../services/ecom-api.service';
import { apiErrorMessage } from '../../services/api-error';

@Component({ selector: 'app-order-details', templateUrl: './order-details.component.html' })
export class OrderDetailsComponent implements OnInit {
  order?: Order;
  loading = true;
  error = '';
  private readonly reload = new Subject<void>();

  constructor(private readonly api: EcomApiService, private readonly route: ActivatedRoute,
              private readonly destroyRef: DestroyRef) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => this.reload.pipe(
        startWith(undefined),
        tap(() => { this.loading = true; this.error = ''; }),
        switchMap(() => this.api.order(params.get('id') ?? '').pipe(
          catchError(error => { this.error = apiErrorMessage(error); this.loading = false; return EMPTY; })
        ))
      )),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(order => { this.order = order; this.loading = false; });
  }

  retry(): void { this.reload.next(); }

  get total(): number {
    return this.order?.productItems.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;
  }
}
