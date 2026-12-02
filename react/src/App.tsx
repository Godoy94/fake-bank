import { useEffect, useRef, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAccount } from './core/account-context';
import { ExtractPage } from './pages/ExtractPage';
import { HomePage } from './pages/HomePage';
import { PaymentsPage } from './pages/PaymentsPage';
import { PixPage } from './pages/PixPage';

const NAV = [
  { path: '/', label: 'Início', exact: true },
  { path: '/extrato', label: 'Extrato', exact: false },
  { path: '/pagamentos', label: 'Pagamentos', exact: false },
  { path: '/pix', label: 'Pix', exact: false },
] as const;

const TITLES: Record<string, string> = {
  '/': 'Início | FakeBank',
  '/extrato': 'Extrato | FakeBank',
  '/pagamentos': 'Pagamentos | FakeBank',
  '/pix': 'Pix | FakeBank',
};

export function App() {
  const account = useAccount();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const seenPath = useRef<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    document.title = TITLES[location.pathname] ?? 'FakeBank';
    window.scrollTo(0, 0);
    if (seenPath.current === null || seenPath.current === location.pathname) {
      seenPath.current = location.pathname;
      return;
    }
    seenPath.current = location.pathname;
    document.getElementById('titulo-pagina')?.focus();
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <div className="app-frame">
        <header className="bank-header">
          <div className="container-xl header-bar">
            <NavLink className="brand" to="/" aria-label="FakeBank, início" onClick={() => setMenuOpen(false)}>
              <span className="brand-mark" aria-hidden="true">
                FB
              </span>
              <span className="brand-name">FakeBank</span>
            </NavLink>

            <div className="header-tools">
              <p className="user-chip mb-0">
                <span className="visually-hidden">Titular da conta de demonstração: </span>
                <span className="d-none d-md-inline">
                  {account.holder.firstName} {account.holder.lastName}
                </span>
                <span className="d-md-none">{account.holder.firstName}</span>
              </p>
              <span className="demo-badge d-none d-sm-inline">Demonstração</span>
              <button
                type="button"
                className="menu-toggle d-lg-none"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="menu-principal"
              >
                {menuOpen ? 'Fechar' : 'Menu'}
              </button>
            </div>

            <nav
              id="menu-principal"
              className={menuOpen ? 'main-nav is-open' : 'main-nav'}
              aria-label="Principal"
            >
              <ul className="nav">
                {NAV.map((item) => (
                  <li className="nav-item" key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.exact}
                      className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        <main id="conteudo" tabIndex={-1}>
          <div className="container-xl page-wrap">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/extrato" element={<ExtractPage />} />
              <Route path="/pagamentos" element={<PaymentsPage />} />
              <Route path="/pix" element={<PixPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

        <footer className="app-footer">
          <div className="container-xl">
            FakeBank é uma demonstração de interface. Valores, chaves e boletos são fictícios e não
            saem deste navegador.
          </div>
        </footer>
      </div>
    </>
  );
}
