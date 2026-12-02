import { render } from '@testing-library/vue';
import type { App as VueApp } from 'vue';
import { createMemoryHistory } from 'vue-router';
import { accountKey, createAccount, type DemoAccount } from '../account';
import App from '../App.vue';
import { createAppRouter } from '../router';

function accountPlugin(account: DemoAccount) {
  return {
    install(app: VueApp) {
      app.provide(accountKey, account);
    },
  };
}

export async function renderApp(path = '/') {
  const account = createAccount();
  const router = createAppRouter(createMemoryHistory());
  await router.push(path);
  await router.isReady();
  const view = render(App, {
    global: {
      plugins: [router, accountPlugin(account)],
    },
  });
  return { account, router, ...view };
}
