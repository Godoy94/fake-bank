import { Routes } from '@angular/router';
import { Extract } from './pages/extract/extract';
import { Home } from './pages/home/home';
import { Payments } from './pages/payments/payments';
import { Pix } from './pages/pix/pix';

export const routes: Routes = [
  { path: '', component: Home, title: 'Início | FakeBank' },
  { path: 'extrato', component: Extract, title: 'Extrato | FakeBank' },
  { path: 'pagamentos', component: Payments, title: 'Pagamentos | FakeBank' },
  { path: 'pix', component: Pix, title: 'Pix | FakeBank' },
  { path: '**', redirectTo: '' },
];
