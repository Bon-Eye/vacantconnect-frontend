import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
const KEY = 'test-admin-key-only';
let rows, passwordReply, failNext, sent;

const reply = (status, body = {}) => ({ ok: status < 400, status, json: async () => body });
const fakeApi = async (address, { method = 'GET', headers = {}, body } = {}) => {
  const path = new URL(address).pathname;
  if (path === '/api/houses') return reply(200, { success: true, data: [] });
  sent.push(`${method} ${path}`);
  if (headers['x-admin-key'] !== KEY) return reply(401);
  if (passwordReply !== 200) return reply(passwordReply);
  if (path === '/api/admin/check') return reply(200, { success: true });
  if (failNext) { failNext = false; return reply(500); }
  if (path === '/api/admin/houses') return reply(200, { success: true, data: rows });
  const id = path.split('/').pop();
  if (method === 'PATCH') { rows = rows.map(r => (r.id === id ? { ...r, ...JSON.parse(body) } : r)); return reply(200, { success: true, data: rows.find(r => r.id === id) }); }
  if (method === 'DELETE') { rows = rows.filter(r => r.id !== id); return reply(200, { success: true }); }
  throw new Error(`Unexpected request: ${method} ${path}`);
};

beforeEach(() => {
  window.history.replaceState(null, '', '/#admin');
  const house = { area: 'Nairobi', amenities: [], description: '', created_at: '2026-12-28T10:00:00Z', photos: [] };
  rows = [
    { ...house, id: 'aaaaaaaa-1', location: 'Openville', rent: 8000, bedrooms: 0, status: 'available', landlord_name: 'Test Landlord', contact: '0712000000', photos: [{ room: 'Outside', url: 'https://photos.test/1.jpg' }] },
    { ...house, id: 'bbbbbbbb-2', location: 'Hiddenville', rent: 7500, bedrooms: 1, status: 'suspended', landlord_name: 'Other Landlord', contact: '0712000001' },
  ];
  passwordReply = 200;
  failNext = false;
  sent = [];
  global.fetch = jest.fn(fakeApi);
  window.confirm = jest.fn(() => true);
});
afterEach(() => jest.useRealTimers());

const enter = (password = KEY) => {
  fireEvent.change(screen.getByLabelText('Admin password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Unlock Dashboard' }));
};
const card = (place) => within(screen.getByRole('article', { name: place }));
const open = async () => { render(<App />); enter(); await screen.findByRole('article', { name: 'Openville' }); };

test('shows every real house with its landlord, photos and status, and no sample figures', async () => {
  await open();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.getByText('2 houses: 1 on the site, 1 hidden')).toBeInTheDocument();
  const shown = card('Openville');
  ['KES 8,000 a month', 'Bedsitter', 'On the site', 'Test Landlord', '0712000000'].forEach(text => expect(shown.getByText(text)).toBeInTheDocument());
  expect(shown.getByAltText('Outside, Openville')).toBeInTheDocument();
  expect(card('Hiddenville').getByText('Hidden')).toBeInTheDocument();
  expect(card('Hiddenville').getByText('No photos')).toBeInTheDocument();
  ['Total Revenue', /Seekers/, /Matches/, 'Brian Otieno'].forEach(text => expect(screen.queryByText(text)).toBeNull());
});

test('hides a house and shows it again', async () => {
  await open();
  fireEvent.click(card('Openville').getByRole('button', { name: 'Hide' }));
  expect(await card('Openville').findByText('Hidden')).toBeInTheDocument();
  expect(rows[0].status).toBe('suspended');
  fireEvent.click(card('Openville').getByRole('button', { name: 'Show on site' }));
  expect(await card('Openville').findByText('On the site')).toBeInTheDocument();
  expect(rows[0].status).toBe('available');
});

test('deletes a house only after confirming', async () => {
  await open();
  window.confirm.mockReturnValueOnce(false);
  fireEvent.click(card('Openville').getByRole('button', { name: 'Delete' }));
  expect(rows).toHaveLength(2);
  expect(sent.some(s => s.startsWith('DELETE'))).toBe(false);

  fireEvent.click(card('Openville').getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(screen.queryByRole('article', { name: 'Openville' })).toBeNull());
  expect(window.confirm).toHaveBeenLastCalledWith(expect.stringContaining('Openville'));
  expect(rows.map(r => r.location)).toEqual(['Hiddenville']);
});

test('two quick presses send one request', async () => {
  await open();
  const hide = card('Openville').getByRole('button', { name: 'Hide' });
  fireEvent.click(hide);
  fireEvent.click(hide);
  await card('Openville').findByText('Hidden');
  expect(sent.filter(s => s.startsWith('PATCH'))).toHaveLength(1);
});

test('a failed action says so and shows how things really are', async () => {
  await open();
  failNext = true;
  fireEvent.click(card('Openville').getByRole('button', { name: 'Hide' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not work');
  expect(card('Openville').getByText('On the site')).toBeInTheDocument();
});

test('a list that fails to load can be tried again', async () => {
  render(<App />);
  failNext = true;
  enter();
  fireEvent.click(await screen.findByRole('button', { name: 'Try Again' }));
  expect(await screen.findByRole('article', { name: 'Openville' })).toBeInTheDocument();
});

test('a wrong password and too many wrong passwords are explained', async () => {
  render(<App />);
  enter('wrong');
  expect(await screen.findByText('Wrong password.')).toBeInTheDocument();
  passwordReply = 429;
  enter();
  expect(await screen.findByText('Too many wrong passwords. Try again in 15 minutes.')).toBeInTheDocument();
  expect(screen.queryByRole('article')).toBeNull();
});

const minutes = (n) => act(() => { jest.advanceTimersByTime(n * 60 * 1000); });

test('locks after 15 minutes without use, and forgets the password', async () => {
  await openWithClock();
  minutes(14);
  fireEvent.keyDown(window, { key: 'Tab' });
  minutes(14);
  expect(screen.getAllByRole('article')).toHaveLength(2);
  minutes(2);
  expect(screen.queryByRole('article')).toBeNull();
  expect(screen.getByLabelText('Admin password')).toHaveValue('');
  expect(screen.getByRole('alert')).toHaveTextContent('Locked after 15 minutes without use.');
});

test('locks when a phone wakes after a long sleep, before the first touch counts as use', async () => {
  await openWithClock();
  jest.setSystemTime(Date.now() + 60 * 60 * 1000); // timers do not run while a phone sleeps
  fireEvent.pointerDown(window);
  expect(screen.queryByRole('article')).toBeNull();
});

async function openWithClock() {
  jest.useFakeTimers();
  render(<App />);
  enter();
  await act(async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); });
  expect(screen.getAllByRole('article')).toHaveLength(2);
}

test('locks if the server stops accepting the password', async () => {
  await open();
  passwordReply = 401;
  fireEvent.click(card('Openville').getByRole('button', { name: 'Hide' }));
  expect(await screen.findByLabelText('Admin password')).toBeInTheDocument();
  expect(screen.queryByRole('article')).toBeNull();
});
