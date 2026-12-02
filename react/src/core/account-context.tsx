import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccountStore } from './account-store';

const AccountContext = createContext<AccountStore | null>(null);

const emptySubscribe = () => () => {};
const emptySnapshotValue = { version: 0 };
const emptySnapshot = () => emptySnapshotValue;

export function AccountProvider({
  children,
  store,
}: {
  children: ReactNode;
  store?: AccountStore;
}) {
  const [value] = useState(() => store ?? new AccountStore());
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountStore {
  const store = useContext(AccountContext);
  useSyncExternalStore(
    store ? store.subscribe : emptySubscribe,
    store ? store.getSnapshot : emptySnapshot,
    store ? store.getSnapshot : emptySnapshot,
  );
  if (!store) throw new Error('Conta de demonstração indisponível.');
  return store;
}
