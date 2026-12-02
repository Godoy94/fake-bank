import { screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/render';

function flat(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ');
}

describe('Início', () => {
  it('mostra o saldo, oculta os valores e restaura a demonstração', async () => {
    const user = userEvent.setup();
    const { account } = await renderApp('/');
    const balance = document.getElementById('saldo-valor');

    expect(screen.getByRole('heading', { name: 'Olá, Gustavo' })).toBeInTheDocument();
    expect(flat(balance?.textContent)).toContain('13.224,33');
    expect(screen.getByText('0001')).toBeInTheDocument();
    expect(screen.getByText('12345-6')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ocultar saldo' }));
    expect(balance?.textContent).toContain('Saldo oculto');
    expect(balance?.textContent).not.toContain('13.224,33');
    expect(screen.getAllByText('Valor oculto').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: 'Mostrar saldo' })).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'Mostrar saldo' }));
    account.sendPix({ recipientName: 'Ana Souza', amount: 25.5, description: 'Almoço' });
    expect(await screen.findByText(/Pix enviado para Ana Souza/)).toBeInTheDocument();
    expect(flat(document.getElementById('saldo-valor')?.textContent)).toContain('13.198,83');

    await user.click(screen.getByRole('button', { name: 'Restaurar dados de demonstração' }));
    expect(screen.getByText(/serão apagados/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText(/serão apagados/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Restaurar dados de demonstração' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar restauração' }));
    expect(screen.queryByText(/Ana Souza/)).not.toBeInTheDocument();
    expect(account.balance).toBe(13224.33);
    expect(flat(document.getElementById('saldo-valor')?.textContent)).toContain('13.224,33');
  });
});
