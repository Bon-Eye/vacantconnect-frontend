import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
test('after listing a house, the next steps promise no review time', async () => {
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
  click(/Preview/);
  click(/List My House/);
  expect(await screen.findByText('We review your listing')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/24 ?-?h/i);
});
