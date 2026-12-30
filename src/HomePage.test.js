import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from './App';

// Uses a fake API, so nothing reaches the live database.
const house = (id, location, area, rent, bedrooms) => ({ id, location, area, rent, bedrooms, amenities: [], description: '', status: 'available', verified: false });
const HOUSES = [
  house('1', 'Testville', 'Nairobi', 15000, 2),
  house('2', 'Nairobi West', 'Testshire', 14000, 2),
  house('3', 'Costly Court', 'Nairobi', 40000, 2),
  house('4', 'Small Court', 'Nairobi', 10000, 1),
  house('5', 'Faraway', 'Kiambu', 12000, 2),
];
const reply = (data) => () => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data }) });
const type = (placeholder, value) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  global.fetch = jest.fn(reply(HOUSES));
});

test('home page search opens the Find page with the filters applied', async () => {
  render(<App />);
  type('e.g. Kasarani', ' nairobi ');
  type('e.g. 20000', '20000');
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search houses' }));

  // One house matches by area, the other by location
  expect(await screen.findByText('2 houses found')).toBeInTheDocument();
  expect(screen.getByText('Testville')).toBeInTheDocument();
  expect(screen.getByText('Nairobi West')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('e.g. 20000')).toHaveValue(20000);
  expect(screen.getByRole('combobox')).toHaveValue('2');

  // The menu link starts a fresh search
  fireEvent.click(screen.getByRole('button', { name: 'Home' }));
  fireEvent.click(screen.getByRole('button', { name: 'Find House' }));
  expect(await screen.findByText('5 houses found')).toBeInTheDocument();
});

test('latest houses come from the API', async () => {
  render(<App />);
  expect(await screen.findByText('Latest Available Houses')).toBeInTheDocument();
  expect(screen.getByText('Testville')).toBeInTheDocument();
  expect(screen.queryByText('Kasarani')).toBeNull();
});

test.each([
  ['there are no houses', reply([])],
  ['loading fails', () => Promise.reject(new Error('offline'))],
])('latest houses section is hidden when %s', async (_name, fakeApi) => {
  global.fetch = jest.fn(fakeApi);
  render(<App />);
  await act(async () => {});
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Latest Available Houses')).toBeNull();
});

test('admin has no menu link and opens only at #admin, behind the password', async () => {
  render(<App />);
  await screen.findByText('Latest Available Houses');
  expect(screen.queryByRole('button', { name: 'Admin' })).toBeNull();

  act(() => {
    window.history.replaceState(null, '', '/#admin');
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(screen.getByLabelText('Admin password')).toBeInTheDocument();
  expect(screen.queryByText('Total Revenue')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Find House' }));
  await waitFor(() => expect(screen.queryByLabelText('Admin password')).toBeNull());
  expect(window.location.hash).toBe('');
  await screen.findByText('5 houses found');
});

test('the landlord card under the search opens the List House page', () => {
  render(<App />);
  const card = screen.getByRole('button', { name: /^List Your House\s*Have a vacant house\? It's free\.$/ });
  fireEvent.click(card);
  expect(screen.getByText('Your Full Name')).toBeInTheDocument();
});
