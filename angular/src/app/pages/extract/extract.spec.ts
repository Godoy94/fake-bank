import { TestBed } from '@angular/core/testing';
import { AccountService } from '../../core/account.service';
import { Extract } from './extract';
import { testProviders } from '../../../testing/providers';

describe('Extract', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Extract],
      providers: testProviders(),
    }).compileComponents();
  });

  it('filters the statement and shows a new transfer', async () => {
    const fixture = TestBed.createComponent(Extract);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('Salário');
    expect(root.textContent).toContain('Compra no supermercado');
    expect((root.querySelector('#periodo') as HTMLSelectElement).value).toBe('todos');
    expect((root.querySelector('#tipo') as HTMLSelectElement).value).toBe('todos');

    const search = root.querySelector('#busca') as HTMLInputElement;
    search.value = 'salario';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(root.textContent).toContain('Salário');
    expect(root.textContent).not.toContain('Compra no supermercado');

    TestBed.inject(AccountService).sendPix({
      recipientName: 'Oficina Central',
      amount: 15,
      description: '',
    });
    search.value = '';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(root.textContent).toContain('Oficina Central');
  });
});
