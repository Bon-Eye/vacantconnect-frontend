import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
test('house details ask for no money and lead to the free sign-up form', async () => {
  const house = { id: '1', location: 'Kasarani', area: 'Nairobi', rent: 18000, bedrooms: 2, amenities: [], description: '', status: 'available', verified: true };
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [house] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  fireEvent.click(await screen.findByRole('button', { name: 'View Contact Details' }));
  expect(screen.getByText('Payments are not open yet')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/0712 345 678/);
  expect(document.querySelector('a[href*="wa.me"]')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Register as Seeker' }));
  expect(screen.queryByText('Payments are not open yet')).toBeNull();
  expect(screen.getByText('🔒 How we look after your details')).toBeInTheDocument();
});
