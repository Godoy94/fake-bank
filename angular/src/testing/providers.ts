import { LOCALE_ID } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import '../app/core/locale';

export function testProviders(routes: Routes = []) {
  return [provideRouter(routes), { provide: LOCALE_ID, useValue: 'pt-BR' }];
}
