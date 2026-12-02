import { TestBed } from '@angular/core/testing';
import { AccountService } from '../../core/account.service';
import { Payments } from './payments';
import { testProviders } from '../../../testing/providers';

describe('Payments', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Payments],
      providers: testProviders(),
    }).compileComponents();
  });

  it('asks for the boleto line and then registers a payment', async () => {
    const fixture = TestBed.createComponent(Payments);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const component = fixture.componentInstance;
    const submit = Array.from(root.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Pagar boleto'),
    ) as HTMLButtonElement;

    submit.click();
    await fixture.whenStable();
    expect(root.textContent).toContain('Informe a linha digitável.');

    component.form.setValue({
      line: '123',
      beneficiary: 'Energia elétrica',
      amount: '40,00',
      dueDate: '2026-12-15',
    });
    submit.click();
    await fixture.whenStable();
    expect(root.textContent).toContain('A linha digitável precisa ter 47 ou 48 números.');

    component.form.controls.line.setValue(`${'1234567890'.repeat(4)}1234567`);
    submit.click();
    await fixture.whenStable();

    expect(root.textContent).toContain('registrado nesta demonstração');
    expect(TestBed.inject(AccountService).movements()[0]?.kind).toBe('pagamento');
  });
});
