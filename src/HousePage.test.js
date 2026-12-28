import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

const house = (id, more) => ({ id, location: 'Mwiki', area: 'Nairobi', rent: 7500, bedrooms: 1, amenities: [], description: '', status: 'available', ...more });
const FULL = house('abcdef12-3456', { amenities: ['Water', 'Parking', 'Security'], description: 'Close to the stage', bathroom: '1, own', floor: '2nd', kitchen: 'Open', furnished: false, deposit: 7500, available_date: '2099-01-01' });
const load = (data) => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data }) }));
  render(<App />);
};
const TITLE = '1 Bedroom for rent in Mwiki, Nairobi';
const openFull = async (data = [FULL]) => {
  load(data);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  fireEvent.click((await screen.findAllByRole('button', { name: 'View Full Details' }))[0]);
  return screen.findByRole('heading', { name: TITLE });
};
const fact = (name) => screen.queryByText(name, { selector: 'dt' })?.nextSibling.textContent;

test('choosing a house shows all its details on its own page', async () => {
  await openFull();
  expect(screen.getByText('House no. ABCDEF12')).toBeInTheDocument();
  expect(['Bedrooms', 'Bathroom', 'Floor', 'Kitchen', 'Furnished', 'Deposit', 'Available from'].map(fact))
    .toEqual(['1', '1, own', '2nd', 'Open', 'No', 'KES 7,500', '1 January 2099']);
  expect(screen.getAllByText('Security').length).toBeGreaterThan(0);
  expect(screen.getByRole('heading', { name: 'About this house' })).toBeInTheDocument();
  expect(screen.getByText("Get the landlord's number: KES 500")).toBeInTheDocument();
  expect(window.location.hash).toBe('#house=abcdef12-3456');
});

test('an older house leaves out what the landlord was never asked', async () => {
  await openFull([house('old')]);
  ['Bathroom', 'Floor', 'Kitchen', 'Furnished', 'Deposit'].forEach(name => expect(fact(name)).toBeUndefined());
  expect(fact('Available from')).toBe('Now');
  expect(screen.queryByRole('heading', { name: 'About this house' })).toBeNull();
});

test('going back keeps the search', async () => {
  load([FULL, house('2', { location: 'Kasarani' })]);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  await screen.findByText('2 houses found');
  fireEvent.change(screen.getByPlaceholderText('e.g. Kasarani'), { target: { value: 'Mwiki' } });
  fireEvent.click(screen.getByRole('button', { name: 'View Full Details' }));
  await screen.findByRole('heading', { name: TITLE });
  fireEvent.click(screen.getByRole('button', { name: /Back/ }));
  await waitFor(() => expect(screen.queryByRole('heading', { name: TITLE })).toBeNull());
  expect(screen.getByPlaceholderText('e.g. Kasarani')).toHaveValue('Mwiki');
  expect(screen.getByText('1 houses found')).toBeInTheDocument();
});

test('a shared link opens the house, and Back leads to all houses', async () => {
  window.history.replaceState(null, '', '/#house=abcdef12-3456');
  load([FULL]);
  await screen.findByRole('heading', { name: TITLE });
  fireEvent.click(screen.getByRole('button', { name: /Back/ }));
  expect(await screen.findByText('1 houses found')).toBeInTheDocument();
  expect(window.location.hash).toBe('');
});

test('a link to a house that is gone says so', async () => {
  window.history.replaceState(null, '', '/#house=gone');
  load([FULL]);
  expect(await screen.findByText('This house is no longer available')).toBeInTheDocument();
  expect(screen.queryByText(/KES 500/)).toBeNull();
});

test('similar houses: same area only, same size first, then closest rent, at most 3', async () => {
  await openFull([FULL,
    house('far', { location: 'Thika', area: 'Kiambu' }), house('two', { bedrooms: 2, rent: 7600 }),
    house('dear', { rent: 9000 }), house('near', { rent: 8000 }), house('dearest', { rent: 20000 })]);
  await screen.findByRole('heading', { name: 'Similar houses nearby' });
  const page = screen.getByRole('main', { name: 'House details' });
  expect([...page.querySelectorAll('.vc-similar .vc-rent')].map(e => e.textContent)).toEqual(['KES 8,000', 'KES 9,000', 'KES 20,000']);
});

test('sharing sends the link to this house', async () => {
  const share = jest.fn(() => Promise.resolve());
  window.navigator.share = share;
  await openFull();
  fireEvent.click(screen.getByRole('button', { name: 'Share' }));
  expect(share).toHaveBeenCalledWith({ title: `${TITLE}, KES 7,500 a month`, url: 'http://localhost/#house=abcdef12-3456' });
  delete window.navigator.share;
});

test('without a share menu, the link is copied', async () => {
  const writeText = jest.fn(() => Promise.resolve());
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText }, configurable: true });
  await openFull();
  fireEvent.click(screen.getByRole('button', { name: 'Share' }));
  expect(await screen.findByText('Link copied')).toBeInTheDocument();
  expect(writeText).toHaveBeenCalledWith('http://localhost/#house=abcdef12-3456');
});
