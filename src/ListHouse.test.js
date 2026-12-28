import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
test('listing needs consent, saves it, advertises no fee and promises no review time', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: { id: '1' } }) }));
  render(<App />);
  const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
  const type = (placeholder, value) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
  click(/^List House$/);
  type('e.g. James Mwangi', 'Test Landlord');
  type('e.g. 0712345678', '0712000000');
  type('e.g. Kasarani, Mirema Drive', 'Kasarani');
  type('e.g. 18000', '18000');
  click(/Next/);
  // Nothing is chosen for the landlord, so a bedsitter can't be saved as 1 bedroom by accident
  expect(screen.getByRole('combobox')).toHaveValue('');
  expect(screen.queryByText(/1 Bedroom \/ Bedsitter/)).toBeNull();
  click(/Preview/);
  expect(screen.getByText('Not chosen')).toBeInTheDocument();
  click(/List My House/);
  expect(screen.getByRole('alert')).toHaveTextContent(/number of bedrooms/);
  click(/Edit/);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '0' } });
  click(/Preview/);
  expect(screen.getByText('Bedsitter')).toBeInTheDocument();
  click(/List My House/);
  expect(screen.getByRole('alert')).toHaveTextContent(/tick the box/);
  const saves = () => global.fetch.mock.calls.filter(([, options]) => options?.method === 'POST');
  expect(saves()).toHaveLength(0);
  expect(document.body.textContent).toMatch(/not shown on the public listing/);
  expect(document.body.textContent).not.toMatch(/KES 500/);
  fireEvent.click(screen.getByRole('checkbox'));
  click(/List My House/);
  expect(await screen.findByText('We review your listing')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/24 ?-?h/i);
  expect(document.body.textContent).not.toMatch(/seeker/i);
  expect(JSON.parse(saves()[0][1].body)).toMatchObject({ bedrooms: 0, consent: true, consent_version: 'landlord-2026-12-27' });
});
