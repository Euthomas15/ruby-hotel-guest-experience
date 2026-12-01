import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../lib/routes.js';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const routerNavigate = useNavigate();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const navigate = useCallback((target, options) => {
    setNotice('');
    routerNavigate(ROUTES[target] ?? target, options);
    window.scrollTo({ top: 0 });
  }, [routerNavigate]);

  const run = useCallback(async (action) => {
    setBusy(true);
    setNotice('');
    try {
      return await action();
    } catch (error) {
      setNotice(error.message);
      return undefined;
    } finally {
      setBusy(false);
    }
  }, []);

  const value = useMemo(() => ({ navigate, notice, setNotice, busy, run }), [navigate, notice, busy, run]);

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const context = useContext(UiContext);
  if (!context) throw new Error('useUi must be used inside UiProvider');
  return context;
}
