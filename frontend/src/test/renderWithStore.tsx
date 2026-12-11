import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '@/store';

/** Renderiza com a store de verdade, igual à da aplicação. */
export function renderWithStore(ui: ReactElement) {
  const store = makeStore();
  render(<Provider store={store}>{ui}</Provider>);
  return store;
}
