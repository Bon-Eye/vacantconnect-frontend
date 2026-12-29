import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from './App';

// Uses a fake API and made-up payments, so nothing reaches the live database.
const KEY = 'test-admin-key-only';
let payments, houses, sent, refusal;

const reply = (status, body = {}) => ({ ok: status < 400, status, json: async () => body });
const fakeApi = async (address, { method = 'GET', body } = {}) => {
  const path = new URL(address).pathname;
  if (path === '/api/houses') return reply(200, { success: true, data: [] });
  const data = body && JSON.parse(body);
  if (method !== 'GET') {
    sent.push({ method, path, data });
    if (refusal) { const r = refusal; refusal = null; return reply(...r); }
  }
  if (path === '/api/admin/houses') return reply(200, { success: true, data: houses });
  if (path === '/api/admin/payments' && method === 'GET') return reply(200, { success: true, data: payments });
  if (path === '/api/admin/payments') payments = [{ ...paid, ...data, id: 'new', amount: Number(data.amount) }, ...payments];
  const id = path.split('/').pop();
  if (path.startsWith('/api/admin/payments/')) {
    if (method === 'DELETE') payments = payments.filter(p => p.id !== id);
    if (method === 'PATCH') payments = payments.map(p => (p.id === id ? { ...p, status: data.action, refund_ref: data.refund_ref || null } : p));
  }
  if (path.startsWith('/api/houses/')) houses = houses.map(h => (h.id === id ? { ...h, ...data } : h));
  return reply(200, { success: true });
};

const hoursAgo = (n) => new Date(Date.now() - n * 60 * 60 * 1000).toISOString();
const paid = {
  id: 'p1', house_id: 'aaaaaaaa-1', house_label: 'Openville, KES 8,000 a month, house number AAAAAAAA', phone: '0712000000', amount: 500,
  mpesa_ref: 'TESTCODE01', status: 'paid', number_sent_at: null, refund_ref: null, closed_at: null, created_at: hoursAgo(1),
};

beforeEach(() => {
  window.history.replaceState(null, '', '/#admin');
  const house = { area: 'Nairobi', amenities: [], description: '', created_at: '2026-12-28T10:00:00Z', photos: [], landlord_name: 'Test Landlord', contact: '0712000009', bedrooms: 0 };
  houses = [
    { ...house, id: 'aaaaaaaa-1', location: 'Openville', rent: 8000, status: 'available' },
    { ...house, id: 'bbbbbbbb-2', location: 'Hiddenville', rent: 7000, status: 'suspended' },
  ];
  payments = [paid];
  sent = [];
  refusal = null;
  global.fetch = jest.fn(fakeApi);
  window.confirm = jest.fn(() => true);
});

const open = async () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Admin password'), { target: { value: KEY } });
  fireEvent.click(screen.getByRole('button', { name: 'Unlock Dashboard' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Payments' }));
  await screen.findByText(/^Received KES/);
};
const card = (code = 'TESTCODE01') => within(screen.getByRole('article', { name: `Payment ${code}` }));
// Buttons are off while a change is being saved, so wait like a person would
const press = async (name) => {
  await waitFor(() => expect(card().getByRole('button', { name })).toBeEnabled()); // a closed payment moves to the other list
  fireEvent.click(card().getByRole('button', { name }));
};

test('shows totals, and separates open payments from closed ones', async () => {
  payments = [
    paid,
    { ...paid, id: 'p2', mpesa_ref: 'TESTCODE02', status: 'refund_due', amount: 400 },
    { ...paid, id: 'p3', mpesa_ref: 'TESTCODE03', status: 'refunded', refund_ref: 'TESTBACK03', amount: 300 },
    { ...paid, id: 'p4', mpesa_ref: 'TESTCODE04', status: 'finished', phone: null },
  ];
  await open();
  expect(screen.getByText('Received KES 1,700. Refunded KES 300.')).toBeInTheDocument();
  expect(screen.getByText('You still owe 1 refund: KES 400')).toBeInTheDocument();
  expect(within(screen.getByRole('region', { name: 'To do' })).getAllByRole('article')).toHaveLength(2);
  expect(within(screen.getByRole('region', { name: 'Closed' })).getAllByRole('article')).toHaveLength(2);
  expect(card('TESTCODE04').getByText('Number deleted')).toBeInTheDocument();
  expect(card('TESTCODE04').queryByRole('button', { name: 'Undo' })).toBeNull();
  expect(card('TESTCODE03').getByText('Refund code TESTBACK03')).toBeInTheDocument();
});

test('adds a payment, with 500 already filled in', async () => {
  payments = [];
  await open();
  expect(screen.getByText('No payments recorded yet.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Add payment' }));
  expect(screen.getByLabelText('Amount (KES)')).toHaveValue('500');
  expect(within(screen.getByLabelText('House')).getAllByRole('option').map(o => o.textContent))
    .toEqual(['Choose the house', 'Openville, KES 8,000, no. AAAAAAAA', 'Hiddenville, KES 7,000, no. BBBBBBBB (hidden)']);
  fireEvent.change(screen.getByLabelText('House'), { target: { value: 'aaaaaaaa-1' } });
  fireEvent.change(screen.getByLabelText("Person's phone number"), { target: { value: '0712000000' } });
  fireEvent.change(screen.getByLabelText('M-Pesa code'), { target: { value: 'TESTCODE05' } });
  const save = screen.getByRole('button', { name: 'Save payment' });
  fireEvent.click(save);
  fireEvent.click(save);
  await screen.findByRole('article', { name: 'Payment TESTCODE05' });
  expect(sent).toEqual([{ method: 'POST', path: '/api/admin/payments', data: { house_id: 'aaaaaaaa-1', phone: '0712000000', amount: '500', mpesa_ref: 'TESTCODE05' } }]);
  expect(screen.queryByLabelText('M-Pesa code')).toBeNull();
});

test('a refused entry says why and keeps what was typed', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Add payment' }));
  fireEvent.change(screen.getByLabelText('M-Pesa code'), { target: { value: 'TESTCODE01' } });
  refusal = [409, { success: false, error: 'That M-Pesa code is already in your list.' }];
  fireEvent.click(screen.getByRole('button', { name: 'Save payment' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('That M-Pesa code is already in your list.');
  expect(screen.getByLabelText('M-Pesa code')).toHaveValue('TESTCODE01');
  expect(screen.getByRole('button', { name: 'Save payment' })).toBeEnabled();
});

test("the WhatsApp message goes to the payer with the landlord's number and the refund promise", async () => {
  await open();
  const link = new URL(card().getByRole('link', { name: "Send landlord's number" }).href);
  expect(link.origin + link.pathname).toBe('https://wa.me/254712000000');
  const text = link.searchParams.get('text');
  ['Test Landlord', '0712000009', 'KES 500', 'TESTCODE01', '#house=aaaaaaaa-1', '24 hours', 'refund'].forEach(part => expect(text).toContain(part));
  expect(sent).toEqual([]);
});

test('number sent, then finished, then the house can be marked as taken', async () => {
  await open();
  await press('I sent the number');
  await press('Finished');
  await press('Mark house as taken');
  await waitFor(() => expect(card().queryByRole('button', { name: 'Mark house as taken' })).toBeNull());
  expect(sent.map(s => s.data)).toEqual([{ action: 'number_sent' }, { action: 'finished' }, { status: 'taken' }]);
  expect(houses[0].status).toBe('taken');
});

test('shows when the 24 hours end, and says when they are over', async () => {
  payments = [
    { ...paid, status: 'number_sent', number_sent_at: hoursAgo(2) },
    { ...paid, id: 'p2', mpesa_ref: 'TESTCODE02', status: 'number_sent', number_sent_at: hoursAgo(25) },
  ];
  await open();
  expect(card().getByText(/^The 24 hours end /)).toBeInTheDocument();
  expect(card('TESTCODE02').getByText(/^The 24 hours ended /)).toBeInTheDocument();
});

test("a refund is only closed with the refund's code", async () => {
  await open();
  await press('Refund needed');
  const code = await card().findByLabelText("Refund's M-Pesa code");
  fireEvent.change(code, { target: { value: 'TESTBACK01' } });
  await press('I sent the refund');
  await waitFor(() => expect(card().getByText('Refund code TESTBACK01')).toBeInTheDocument());
  expect(sent[1].data).toEqual({ action: 'refunded', refund_ref: 'TESTBACK01' });
});

test('undo and remove; remove asks first', async () => {
  await open();
  window.confirm.mockReturnValueOnce(false);
  await press('Remove entry');
  expect(sent).toEqual([]);
  await press('Remove entry');
  expect(await screen.findByText('No payments recorded yet.')).toBeInTheDocument();
  expect(sent).toEqual([{ method: 'DELETE', path: '/api/admin/payments/p1', data: undefined }]);
});

test('undo is offered after the first step', async () => {
  payments = [{ ...paid, status: 'finished' }];
  await open();
  await press('Undo');
  await waitFor(() => expect(sent[0]?.data).toEqual({ action: 'undo' }));
});

test('warns when the house is off the site, and offers no number when it was deleted', async () => {
  payments = [
    { ...paid, house_id: 'bbbbbbbb-2' },
    { ...paid, id: 'p2', mpesa_ref: 'TESTCODE02', house_id: null },
  ];
  await open();
  expect(card().getByText(/^This house is not on the site now/)).toBeInTheDocument();
  expect(card().getByRole('link', { name: "Send landlord's number" })).toBeInTheDocument();
  expect(card('TESTCODE02').getByText(/^You deleted this house/)).toBeInTheDocument();
  expect(card('TESTCODE02').queryByRole('link', { name: "Send landlord's number" })).toBeNull();
  expect(card('TESTCODE02').queryByRole('button', { name: 'I sent the number' })).toBeNull();
  expect(card('TESTCODE02').getByRole('button', { name: 'Refund needed' })).toBeInTheDocument();
});

test('a failed step says so, and shows the real state', async () => {
  await open();
  refusal = [500];
  await press('Refund needed');
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not work for payment TESTCODE01');
  await waitFor(() => expect(card().getByRole('button', { name: 'Refund needed' })).toBeEnabled());
});

test("the People and Houses tabs pass on the server's reason for refusing", async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Houses' }));
  await screen.findByRole('article', { name: 'Openville' });
  refusal = [409, { success: false, error: 'Hide it instead.' }];
  fireEvent.click(within(screen.getByRole('article', { name: 'Openville' })).getByRole('button', { name: 'Delete' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Hide it instead.');
});
