import { screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/render';

describe('Pix', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('pede os campos obrigatórios de uma transferência vazia', async () => {
    const user = userEvent.setup();
    await renderApp('/pix');
    await user.click(screen.getByRole('button', { name: 'Enviar Pix' }));

    expect(screen.getByText('Informe o nome de quem recebe.')).toBeInTheDocument();
    expect(screen.getByText('Informe a chave Pix.')).toBeInTheDocument();
    expect(screen.getByText('Informe o valor.')).toBeInTheDocument();
    expect(screen.queryByText(/enviado para/)).not.toBeInTheDocument();
  });

  it('recusa chave de outro tipo, valor acima do saldo e aceita um Pix válido', async () => {
    const user = userEvent.setup();
    const { account } = await renderApp('/pix');

    expect(screen.getByLabelText('Chave')).toHaveAttribute('placeholder', 'nome@email.com');
    await user.selectOptions(screen.getByLabelText('Tipo de chave'), 'cpf');
    expect(screen.getByLabelText('Chave')).toHaveAttribute('placeholder', '000.000.000-00');
    await user.selectOptions(screen.getByLabelText('Tipo de chave'), 'email');

    await user.type(screen.getByLabelText('Nome de quem recebe'), 'Ana Souza');
    await user.type(screen.getByLabelText('Chave'), 'ana.souza');
    await user.type(screen.getByLabelText('Valor'), '25,50');
    await user.type(screen.getByLabelText('Descrição (opcional)'), 'Almoço');
    await user.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    expect(screen.getByText('A chave não confere com o tipo selecionado.')).toBeInTheDocument();
    expect(account.balance).toBe(13224.33);

    await user.clear(screen.getByLabelText('Chave'));
    await user.type(screen.getByLabelText('Chave'), 'ana.souza@example.com');
    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), '999999');
    await user.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    expect(screen.getByText('O valor é maior que o saldo disponível.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), '0,00');
    await user.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    expect(screen.getByText('O valor mínimo é R$ 0,01.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Valor'));
    await user.type(screen.getByLabelText('Valor'), '25,50');
    await user.click(screen.getByRole('button', { name: 'Enviar Pix' }));

    expect(screen.getByText(/enviado para Ana Souza/)).toBeInTheDocument();
    expect(account.balance).toBe(13198.83);
    expect(account.transactions[0]?.description).toContain('Almoço');
    expect(screen.getByLabelText('Nome de quem recebe')).toHaveValue('');
  });

  it('copia a chave aleatória da demonstração', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    await renderApp('/pix');
    expect(screen.getByText('7c9e8a14-6b2f-4d0e-9a33-1f5b8c2d6e70')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copiar chave' }));
    expect(await screen.findByText('Chave copiada.')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith('7c9e8a14-6b2f-4d0e-9a33-1f5b8c2d6e70');
  });
});
