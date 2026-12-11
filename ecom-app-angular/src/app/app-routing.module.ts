import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { ProductsComponent } from './ui/products/products.component';
import { OrdersComponent } from './ui/orders/orders.component';
import { OrderDetailsComponent } from './ui/order-details/order-details.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', children: [] },
  { path: 'products', component: ProductsComponent, canActivate: [AuthGuard], data: { roles: ['ADMIN'] } },
  { path: 'orders', component: OrdersComponent, canActivate: [AuthGuard], data: { roles: ['USER'] } },
  { path: 'order-details/:id', component: OrderDetailsComponent, canActivate: [AuthGuard], data: { roles: ['USER'] } },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
