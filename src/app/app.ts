import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AccountService } from './core/account.service';

interface NavItem {
  path: string;
  label: string;
  exact: boolean;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly account = inject(AccountService);
  protected readonly menuOpen = signal(false);

  protected readonly nav: readonly NavItem[] = [
    { path: '/', label: 'Início', exact: true },
    { path: '/extrato', label: 'Extrato', exact: false },
    { path: '/pagamentos', label: 'Pagamentos', exact: false },
    { path: '/pix', label: 'Pix', exact: false },
  ];

  private skipFocus = true;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
        if (this.skipFocus) {
          this.skipFocus = false;
          return;
        }
        setTimeout(() => {
          const title = document.getElementById('titulo-pagina');
          if (title instanceof HTMLElement) title.focus();
        });
      });
  }

  @HostListener('document:keydown.escape')
  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }
}
