import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Order, Product } from '../model/ecom.models';

@Injectable({ providedIn: 'root' })
export class EcomApiService {
  constructor(private readonly http: HttpClient) {}

  products(): Observable<Product[]> {
    return this.http.get<Product[]>(environment.inventoryApi + '/products');
  }

  orders(): Observable<Order[]> {
    return this.http.get<Order[]>(environment.orderApi + '/orders');
  }

  order(id: string): Observable<Order> {
    return this.http.get<Order>(environment.orderApi + '/orders/' + encodeURIComponent(id));
  }
}
