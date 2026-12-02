import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { AccountProvider } from './core/account-context';
import { renderApp } from './test/render';

describe('App', () => {
  it('mostra o atalho de conteúdo, as quatro seções e o aviso de demonstração', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Ir para o conteúdo' })).toHaveAttribute('href', '#conteudo');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(within(nav).getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Extrato' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Pagamentos' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Pix' })).toBeInTheDocument();
    expect(screen.getByText('Demonstração')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Olá, Gustavo' })).toBeInTheDocument();
  });

  it('navega entre as telas e manda um endereço desconhecido de volta ao início', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const nav = screen.getByRole('navigation', { name: 'Principal' });

    await user.click(within(nav).getByRole('link', { name: 'Pix' }));
    expect(screen.getByRole('heading', { name: 'Pix' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Pix' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(nav).getByRole('link', { name: 'Pagamentos' }));
    expect(screen.getByRole('heading', { name: 'Pagamentos' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: 'Extrato' }));
    expect(screen.getByRole('heading', { name: 'Extrato' })).toBeInTheDocument();
  });

  it('abre e fecha o menu pelo botão e pela tecla Esc', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('redireciona uma rota inexistente para o início', async () => {
    render(
      <AccountProvider>
        <MemoryRouter initialEntries={['/nao-existe']}>
          <App />
        </MemoryRouter>
      </AccountProvider>,
    );
    expect(await screen.findByRole('heading', { name: 'Olá, Gustavo' })).toBeInTheDocument();
  });
});
