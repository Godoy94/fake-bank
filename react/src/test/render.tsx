import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import { AccountProvider } from '../core/account-context';
import { AccountStore } from '../core/account-store';

export function renderApp(path = '/') {
  const store = new AccountStore();
  const view = render(
    <AccountProvider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AccountProvider>,
  );
  return { store, ...view };
}
