import { screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

describe('Extrato', () => {
  it('filtra a lista e mostra um Pix feito na sessão', async () => {
    const user = userEvent.setup();
    const { account } = await renderApp('/extrato');

    expect(screen.getByText('Salário')).toBeInTheDocument();
    expect(screen.getByText('Compra no supermercado')).toBeInTheDocument();
    expect(screen.getByText('Pagamento da fatura do cartão')).toBeInTheDocument();
    expect(screen.getByLabelText('Período')).toHaveValue('todos');
    expect(screen.getByLabelText('Tipo')).toHaveValue('todos');
    expect(screen.getByText(/14 de 14 movimentações/)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Buscar'), 'salario');
    expect(screen.getByText('Salário')).toBeInTheDocument();
    expect(screen.queryByText('Compra no supermercado')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpar filtros' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Tipo'), 'pix');
    expect(screen.queryByText('Salário')).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText('Buscar'));
    await user.selectOptions(screen.getByLabelText('Tipo'), 'todos');
    await user.selectOptions(screen.getByLabelText('Período'), '7');
    expect(screen.getByText('Pix recebido de Maria Oliveira')).toBeInTheDocument();
    expect(screen.queryByText('Pagamento da fatura do cartão')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.getByLabelText('Buscar')).toHaveValue('');
    expect(screen.getByLabelText('Período')).toHaveValue('todos');
    expect(screen.getByText('Pagamento da fatura do cartão')).toBeInTheDocument();

    account.sendPix({ recipientName: 'Oficina Central', amount: 15, description: '' });
    expect(await screen.findByText('Pix enviado para Oficina Central')).toBeInTheDocument();
    expect(screen.getByText(/15 de 15 movimentações/)).toBeInTheDocument();
  });
});
