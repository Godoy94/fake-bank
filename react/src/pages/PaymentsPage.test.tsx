import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

const VALID_LINE = `${'1234567890'.repeat(4)}1234567`;

describe('Pagamentos', () => {
  it('valida a linha digitável e registra um boleto', async () => {
    const user = userEvent.setup();
    const { store } = renderApp('/pagamentos');
    const opening = store.balance;

    await user.click(screen.getByRole('button', { name: 'Pagar boleto' }));
    expect(screen.getByText('Informe a linha digitável.')).toBeInTheDocument();
    expect(screen.getByText('Informe o beneficiário.')).toBeInTheDocument();
    expect(screen.getByText('Informe o valor.')).toBeInTheDocument();
    expect(screen.getByText('Informe um vencimento válido.')).toBeInTheDocument();
    expect(store.movements).toHaveLength(14);

    await user.type(screen.getByLabelText('Linha digitável'), '123');
    await user.type(screen.getByLabelText('Beneficiário'), 'A@');
    await user.type(screen.getByLabelText('Valor'), '40,00');
    await user.type(screen.getByLabelText('Vencimento'), '2026-02-31');
    await user.click(screen.getByRole('button', { name: 'Pagar boleto' }));

    expect(screen.getByText('A linha digitável precisa ter 47 ou 48 números.')).toBeInTheDocument();
    expect(screen.getByText('Use entre 3 e 80 caracteres, sem símbolos incomuns.')).toBeInTheDocument();
    expect(screen.getByText('Informe um vencimento válido.')).toBeInTheDocument();
    expect(store.balance).toBe(opening);

    await user.clear(screen.getByLabelText('Linha digitável'));
    await user.type(screen.getByLabelText('Linha digitável'), '0'.repeat(47));
    await user.click(screen.getByRole('button', { name: 'Pagar boleto' }));
    expect(screen.getByText('A linha digitável precisa ter 47 ou 48 números.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Linha digitável'));
    await user.type(
      screen.getByLabelText('Linha digitável'),
      '12345.67890 12345.67890 12345.67890 12345.67890 1234567',
    );
    await user.clear(screen.getByLabelText('Beneficiário'));
    await user.type(screen.getByLabelText('Beneficiário'), 'Energia elétrica');
    await user.clear(screen.getByLabelText('Vencimento'));
    await user.type(screen.getByLabelText('Vencimento'), '2026-12-15');
    await user.click(screen.getByRole('button', { name: 'Pagar boleto' }));

    expect(screen.getByText(/registrado nesta demonstração/)).toBeInTheDocument();
    expect(store.movements[0]?.kind).toBe('pagamento');
    expect(store.movements[0]?.description).toContain('venc. 15/12/2026');
    expect(store.balance).toBeCloseTo(opening - 40, 2);
    expect(screen.getByLabelText('Linha digitável')).toHaveValue('');
    expect(VALID_LINE.replace(/\D/g, '')).toHaveLength(47);
  });
});
