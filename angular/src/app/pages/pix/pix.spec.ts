import { TestBed } from '@angular/core/testing';
import { AccountService } from '../../core/account.service';
import { Pix } from './pix';
import { testProviders } from '../../../testing/providers';

function field(root: HTMLElement, id: string): HTMLInputElement {
  const element = root.querySelector(`#${id}`);
  if (!(element instanceof HTMLInputElement)) throw new Error(`missing #${id}`);
  return element;
}

describe('Pix', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pix],
      providers: testProviders(),
    }).compileComponents();
  });

  it('shows validation messages for an empty transfer', async () => {
    const fixture = TestBed.createComponent(Pix);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const submit = Array.from(root.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Enviar Pix'),
    ) as HTMLButtonElement;

    submit.click();
    await fixture.whenStable();

    expect(root.textContent).toContain('Informe o nome de quem recebe.');
    expect(root.textContent).toContain('Informe a chave Pix.');
    expect(root.textContent).toContain('Informe o valor.');
  });

  it('rejects a key that does not match the type and accepts a valid Pix', async () => {
    const fixture = TestBed.createComponent(Pix);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const component = fixture.componentInstance;
    const submit = Array.from(root.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Enviar Pix'),
    ) as HTMLButtonElement;

    component.form.setValue({
      recipientName: 'Ana Souza',
      keyType: 'email',
      key: 'ana.souza',
      amount: '25,50',
      description: 'Almoço',
    });
    submit.click();
    await fixture.whenStable();
    expect(root.textContent).toContain('A chave não confere com o tipo selecionado.');

    field(root, 'pix-chave').value = 'ana.souza@example.com';
    component.form.controls.key.setValue('ana.souza@example.com');
    submit.click();
    await fixture.whenStable();

    expect(root.textContent).toContain('enviado para Ana Souza');
    expect(TestBed.inject(AccountService).balance()).toBe(13198.83);
  });
});
