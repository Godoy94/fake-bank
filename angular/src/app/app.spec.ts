import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { routes } from './app.routes';
import { testProviders } from '../testing/providers';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: testProviders(routes),
    }).compileComponents();
  });

  it('renders the skip link and the four sections', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Ir para o conteúdo');
    expect(text).toContain('Início');
    expect(text).toContain('Extrato');
    expect(text).toContain('Pagamentos');
    expect(text).toContain('Pix');
    expect(text).toContain('Demonstração');
  });
});
