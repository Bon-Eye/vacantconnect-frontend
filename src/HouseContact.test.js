import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
test('house details show the Pochi payment steps and still offer free sign-up', async () => {
  const house = { id: '1', location: 'Kasarani', area: 'Nairobi', rent: 18000, bedrooms: 2, amenities: [], description: '', status: 'available', verified: true };
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [house] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  fireEvent.click(await screen.findByRole('button', { name: 'View Full Details' }));
  expect(screen.queryByText('Payments are not open yet')).toBeNull();
  expect(screen.getByText('0742107817')).toBeInTheDocument();
  expect(screen.getByText("Get the landlord's number: KES 500")).toBeInTheDocument();
  expect(document.body.textContent).toMatch(/refund your KES 500 if the house is already taken, or if the landlord doesn't answer two calls and a WhatsApp message within 24 hours of us sending you the number/);
  const link = new URL(screen.getByRole('link', { name: /I've paid/ }).href);
  expect(link.origin + link.pathname).toBe('https://wa.me/254742107817');
  expect(link.searchParams.get('text')).toContain('Kasarani, Nairobi');
  expect(link.searchParams.get('text')).toContain('house no. 1');
  expect(document.body.textContent).not.toMatch(/seeker/i);
  fireEvent.click(screen.getByRole('button', { name: 'Register free' }));
  expect(screen.queryByRole('link', { name: /I've paid/ })).toBeNull();
  expect(screen.getByRole('heading', { name: 'Register' })).toBeInTheDocument();
  expect(screen.getByText('🔒 How we look after your details')).toBeInTheDocument();
});
