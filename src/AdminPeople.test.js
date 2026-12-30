import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import App from './App';

// Uses a fake API and made-up people, so nothing reaches the live database.
const KEY = 'test-admin-key-only';
let people, houses, failNext, passwordOk, sent;

const reply = (status, body = {}) => ({ ok: status < 400, status, json: async () => body });
const fakeApi = async (address, { method = 'GET', headers = {}, body } = {}) => {
  const path = new URL(address).pathname;
  if (path === '/api/houses') return reply(200, { success: true, data: [] });
  sent.push(`${method} ${path}`);
  if (headers['x-admin-key'] !== KEY || !passwordOk) return reply(401);
  if (path === '/api/admin/check') return reply(200, { success: true });
  if (path === '/api/admin/houses') return reply(200, { success: true, data: houses });
  if (failNext) { failNext = false; return reply(500); }
  if (path === '/api/seekers') return reply(200, { success: true, data: people });
  const { contact } = people.find(p => p.id === path.split('/').pop());
  if (method === 'PATCH') people = people.map(p => (p.contact === contact ? { ...p, ...JSON.parse(body) } : p));
  if (method === 'DELETE') people = people.filter(p => p.contact !== contact);
  return reply(200, { success: true });
};

const monthsAgo = (n) => { const d = new Date(); d.setMonth(d.getMonth() - n); return d.toISOString(); };

beforeEach(() => {
  window.history.replaceState(null, '', '/#admin');
  const person = { email: null, move_in_date: null, status: 'searching', consent_version: 'seeker-2026-12-28', marketing_consent_at: null, created_at: monthsAgo(0) };
  people = [ // newest first, like the server
    { ...person, id: 's1', name: 'Test Jane', contact: '0712000000', budget: 9000, location: 'Openville', bedrooms: 0, email: 'jane@example.com', marketing_consent_at: monthsAgo(0) },
    { ...person, id: 's2', name: 'Test Otieno', contact: '0712000001', budget: 5000, location: 'Openville', bedrooms: null },
    { ...person, id: 's3', name: 'Test Jane', contact: '0712000000', budget: 30000, location: 'Farville', bedrooms: 2 },
  ];
  const house = { area: 'Nairobi', amenities: [], description: '', created_at: '2026-12-28T10:00:00Z', photos: [], landlord_name: 'Test Landlord', contact: '0712000009' };
  houses = [
    { ...house, id: 'aaaaaaaa-1', location: 'Openville', rent: 8000, bedrooms: 0, status: 'available' },
    { ...house, id: 'bbbbbbbb-2', location: 'Openville', rent: 7000, bedrooms: 0, status: 'suspended' },
    { ...house, id: 'cccccccc-3', location: 'Openville', rent: 8500, bedrooms: 1, status: 'available' },
  ];
  failNext = false;
  passwordOk = true;
  sent = [];
  global.fetch = jest.fn(fakeApi);
  window.confirm = jest.fn(() => true);
});
afterEach(() => jest.useRealTimers());

const enter = () => {
  fireEvent.change(screen.getByLabelText('Admin password'), { target: { value: KEY } });
  fireEvent.click(screen.getByRole('button', { name: 'Unlock Dashboard' }));
};
const openTab = async () => {
  render(<App />);
  enter();
  fireEvent.click(await screen.findByRole('button', { name: 'People' }));
};
const open = async () => { await openTab(); await screen.findByRole('article', { name: 'Test Jane' }); };
const card = (name = 'Test Jane') => within(screen.getByRole('article', { name }));
const message = (name) => new URL(card(name).getByRole('link', { name: 'Message on WhatsApp' }).href);

test('one card per phone number, with every search and the news choice', async () => {
  await open();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.getByText('2 people: 2 looking, 0 found a house')).toBeInTheDocument();
  const jane = card();
  ['0712000000', 'jane@example.com', 'Bedsitter in Openville, up to KES 9,000', '2 bedrooms in Farville, up to KES 30,000', 'Said yes to news and offers']
    .forEach(text => expect(jane.getByText(text)).toBeInTheDocument());
  expect(card('Test Otieno').getByText('Any size in Openville, up to KES 5,000')).toBeInTheDocument();
  expect(card('Test Otieno').getByText('No news or offers')).toBeInTheDocument();
});

test('offers only houses on the site that fit area, budget and bedrooms', async () => {
  await open();
  const matches = card().getAllByRole('link', { name: /^Openville/ });
  expect(matches.map(a => a.textContent)).toEqual(['Openville, Bedsitter, KES 8,000']);
  expect(matches[0].getAttribute('href')).toContain('#house=aaaaaaaa-1');
  expect(card('Test Otieno').getByText('No matching house on the site now.')).toBeInTheDocument();
});

test.each([
  ['an empty area', { location: null }, 1],
  ['a longer area text', { location: 'Openville or Farville, Nairobi' }, 1],
  ['another place in the same city', { location: 'Farville, Nairobi' }, 0],
  ['any bedrooms', { bedrooms: null }, 2],
  ['a budget equal to the rent', { budget: 8000 }, 1],
  ['a budget just below the rent', { budget: 7999 }, 0],
])('matching with %s', async (_, change, count) => {
  people = [{ ...people[0], ...change }];
  await open();
  expect(card().queryAllByRole('link', { name: /^Openville/ })).toHaveLength(count);
});

test('the WhatsApp message goes to the right number, asks first, and links the house', async () => {
  await open();
  const link = message();
  expect(link.origin + link.pathname).toBe('https://wa.me/254712000000');
  const text = link.searchParams.get('text');
  expect(text).toContain('Did you request this?');
  expect(text).toContain('Bedsitter in Openville, KES 8,000 a month');
  expect(text).toContain('#house=aaaaaaaa-1');
  expect(text).not.toContain('0712000009'); // never the landlord's number
  expect(message('Test Otieno').searchParams.get('text')).not.toContain('#house=');
  expect(sent.every(s => s.startsWith('GET'))).toBe(true);
});

test('found a house moves the person to the other list, and can be undone', async () => {
  await open();
  fireEvent.click(card().getByRole('button', { name: 'Found a house' }));
  expect(await screen.findByText('2 people: 1 looking, 1 found a house')).toBeInTheDocument();
  expect(within(screen.getByRole('region', { name: 'Found a house' })).getByRole('article', { name: 'Test Jane' })).toBeInTheDocument();
  fireEvent.click(card().getByRole('button', { name: 'Still looking' }));
  expect(await screen.findByText('2 people: 2 looking, 0 found a house')).toBeInTheDocument();
});

test('deletes every search of one person, only after confirming', async () => {
  await open();
  window.confirm.mockReturnValueOnce(false);
  fireEvent.click(card().getByRole('button', { name: 'Delete details' }));
  expect(sent.some(s => s.startsWith('DELETE'))).toBe(false);
  fireEvent.click(card().getByRole('button', { name: 'Delete details' }));
  await waitFor(() => expect(screen.queryByRole('article', { name: 'Test Jane' })).toBeNull());
  expect(window.confirm).toHaveBeenLastCalledWith(expect.stringContaining('2 searches'));
  expect(people.map(p => p.name)).toEqual(['Test Otieno']);
});

test('two quick presses send one request', async () => {
  await open();
  const found = card().getByRole('button', { name: 'Found a house' });
  fireEvent.click(found);
  fireEvent.click(found);
  await screen.findByText('2 people: 1 looking, 1 found a house');
  expect(sent.filter(s => s.startsWith('PATCH'))).toHaveLength(1);
});

test('a failed action says so and the person is still shown', async () => {
  await open();
  failNext = true;
  fireEvent.click(card().getByRole('button', { name: 'Delete details' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('That did not work for Test Jane');
  expect(card().getByRole('button', { name: 'Delete details' })).toBeEnabled();
});

test('old sign-ups show their 6-month deletion date, flagged when it is near', async () => {
  people = [
    { ...people[0], id: 'o1', name: 'Near', consent_version: null, created_at: monthsAgo(7) },
    { ...people[1], id: 'o2', name: 'Far', consent_version: null },
    { ...people[1], id: 'o3', name: 'New', contact: '0712000003' },
  ];
  await openTab();
  expect(await screen.findByText(/^Delete now: we promised by /)).toBeInTheDocument();
  expect(card('Far').getByText(/^Delete by /)).toBeInTheDocument();
  expect(card('New').queryByText(/^Delete (by|now)/)).toBeNull();
});

test('nobody registered, and a list that fails to load can be tried again', async () => {
  people = [];
  failNext = true;
  await openTab();
  fireEvent.click(await screen.findByRole('button', { name: 'Try Again' }));
  expect(await screen.findByText('Nobody has registered yet.')).toBeInTheDocument();
});

test('locks from the People tab, after a refusal or 15 minutes without use', async () => {
  await open();
  passwordOk = false;
  fireEvent.click(card().getByRole('button', { name: 'Found a house' }));
  expect(await screen.findByLabelText('Admin password')).toHaveValue('');
  expect(screen.queryByRole('article')).toBeNull();

  passwordOk = true;
  jest.useFakeTimers();
  const settle = () => act(async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); });
  enter();
  await settle();
  fireEvent.click(screen.getByRole('button', { name: 'People' }));
  await settle();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  act(() => { jest.advanceTimersByTime(16 * 60 * 1000); });
  expect(screen.queryByRole('article')).toBeNull();
});
