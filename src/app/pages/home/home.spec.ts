import { TestBed } from '@angular/core/testing';
import { Home } from './home';
import { testProviders } from '../../../testing/providers';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: testProviders(),
    }).compileComponents();
  });

  it('shows the demo balance and masks it', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const balance = fixture.nativeElement.querySelector('#saldo-valor') as HTMLElement;

    expect(fixture.nativeElement.textContent).toContain('Olá, Gustavo');
    expect(balance.textContent?.replace(/\s/g, ' ')).toContain('13.224,33');

    const toggle = Array.from(fixture.nativeElement.querySelectorAll('button')).find((button) =>
      (button as HTMLButtonElement).textContent?.includes('Ocultar saldo'),
    ) as HTMLButtonElement;
    toggle.click();
    await fixture.whenStable();

    expect(balance.textContent).toContain('Saldo oculto');
    expect(balance.textContent).not.toContain('13.224,33');
  });
});
