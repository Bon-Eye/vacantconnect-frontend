import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
test('house details ask for no payment before the Board replies, and still offer free sign-up', async () => {
  const house = { id: '1', location: 'Kasarani', area: 'Nairobi', rent: 18000, bedrooms: 2, amenities: [], description: '', status: 'available', verified: true };
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [house] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  fireEvent.click(await screen.findByRole('button', { name: 'View Full Details' }));
  expect(await screen.findByText('House no. 1')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/KES 500|Pochi|M-Pesa|refund|0742107817/i);
  expect(document.querySelector('a[href*="wa.me"]')).toBeNull();
  expect(document.body.textContent).not.toMatch(/seeker/i);
  fireEvent.click(screen.getByRole('button', { name: 'Register free' }));
  expect(screen.getByRole('heading', { name: 'Register' })).toBeInTheDocument();
  expect(screen.getByText('🔒 How we look after your details')).toBeInTheDocument();
});
