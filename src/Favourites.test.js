import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';

const house = (id, location) => ({ id, location, area: 'Nairobi', rent: 9000, bedrooms: 1, amenities: [], description: '', status: 'available', photos: [] });
const MWIKI = house('m1', 'Mwiki');
const KASARANI = house('k1', 'Kasarani');
const openFind = async (data = [MWIKI, KASARANI]) => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data }) }));
  const page = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  await screen.findByText(`${data.length} houses found`);
  return page;
};
// Most tests are about someone who has already registered on this phone
beforeEach(() => window.localStorage.setItem('vc_registered', 'yes'));
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));

test('the heart saves a house, and Favourites shows only saved houses', async () => {
  await openFind();
  const heart = screen.getByRole('button', { name: 'Save Mwiki to favourites' });
  expect(heart).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(heart);
  expect(heart).toHaveAttribute('aria-pressed', 'true');
  // Favourites ignores the search, so a saved house is never hidden by a filter
  fireEvent.change(screen.getByPlaceholderText('e.g. Kasarani'), { target: { value: 'Kasarani' } });
  click('Favourites (1)');
  expect(screen.getByText('Mwiki')).toBeInTheDocument();
  expect(screen.queryByText('Kasarani')).toBeNull();
  click('Favourites (1)');
  expect(screen.getByText('Kasarani')).toBeInTheDocument();
});

test('favourites are still there on the next visit, and nothing is sent to the server', async () => {
  const visit = await openFind();
  click('Save Mwiki to favourites');
  expect(global.fetch.mock.calls.every(([, options]) => !options?.method || options.method === 'GET')).toBe(true);
  visit.unmount();
  await openFind();
  expect(screen.getByRole('button', { name: 'Save Mwiki to favourites' })).toHaveAttribute('aria-pressed', 'true');
  click('Save Mwiki to favourites');
  click('Favourites (0)');
  expect(screen.getByText('No favourites yet')).toBeInTheDocument();
});

test('the house page has the same heart', async () => {
  await openFind([MWIKI]);
  click('View Full Details');
  const save = await screen.findByRole('button', { name: 'Save' });
  fireEvent.click(save);
  expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');
  expect(JSON.parse(window.localStorage.getItem('vc_favourites'))).toEqual(['m1']);
});

test('saved houses that are gone are explained and can be cleared', async () => {
  window.localStorage.setItem('vc_favourites', JSON.stringify(['m1', 'gone']));
  await openFind();
  click('Favourites (1)');
  expect(screen.getByText(/1 saved house is no longer available/)).toBeInTheDocument();
  click('Remove from favourites');
  expect(screen.queryByText(/no longer available/)).toBeNull();
  expect(JSON.parse(window.localStorage.getItem('vc_favourites'))).toEqual(['m1']);
});

test('two hearts pressed at the same moment are both saved', async () => {
  await openFind();
  const hearts = screen.getAllByRole('button', { name: /^Save .* to favourites$/ });
  act(() => hearts.forEach(heart => heart.click()));
  expect(JSON.parse(window.localStorage.getItem('vc_favourites'))).toEqual(['m1', 'k1']);
});

test('damaged or blocked phone storage does not break the site', async () => {
  window.localStorage.setItem('vc_favourites', '{oops');
  const blocked = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  await openFind();
  click('Save Mwiki to favourites');
  expect(screen.getByRole('button', { name: 'Favourites (1)' })).toBeInTheDocument();
  blocked.mockRestore();
});

describe('someone who has not registered', () => {
  beforeEach(() => window.localStorage.removeItem('vc_registered'));
  const type = (placeholder, value) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
  const register = () => {
    type('e.g. John Kamau', 'Test Person');
    type('e.g. 0712345678', '0712000000');
    fireEvent.change(screen.getAllByPlaceholderText('e.g. 20000')[1], { target: { value: '9000' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /I am 18 or older/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /landlords can change the rent/ }));
    click(/Register — FREE/);
  };
  const saved = () => JSON.parse(window.localStorage.getItem('vc_favourites')) || [];

  test('the heart opens the sign-up form, and registering saves that house', async () => {
    await openFind();
    fireEvent.change(screen.getByPlaceholderText('e.g. Kasarani'), { target: { value: 'Mwiki' } });
    click('Save Mwiki to favourites');
    expect(screen.getByText(/Register first to save favourites/)).toBeInTheDocument();
    expect(saved()).toEqual([]);
    register();
    expect(await screen.findByRole('status')).toHaveTextContent(/you're registered.*Mwiki is in your favourites/);
    expect(saved()).toEqual(['m1']);
    expect(screen.getByPlaceholderText('e.g. Kasarani')).toHaveValue('Mwiki');
    // No second sign-up for the next house
    fireEvent.change(screen.getByPlaceholderText('e.g. Kasarani'), { target: { value: '' } });
    click('Save Kasarani to favourites');
    expect(saved()).toEqual(['m1', 'k1']);
  });

  test('closing the form saves nothing, and an ordinary sign-up later does not add the house', async () => {
    await openFind();
    click('Save Mwiki to favourites');
    click('Close');
    expect(screen.queryByText(/Register first to save favourites/)).toBeNull();
    click('+ Register');
    expect(screen.queryByText(/Register first to save favourites/)).toBeNull();
    register();
    await screen.findByRole('status');
    expect(saved()).toEqual([]);
  });

  test('Save on the house page leads to the sign-up form too', async () => {
    await openFind([MWIKI]);
    click('View Full Details');
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    expect(screen.getByText(/Register first to save favourites/)).toBeInTheDocument();
    register();
    await screen.findByText(/Mwiki is in your favourites/);
    expect(saved()).toEqual(['m1']);
  });

  test('a heart on the home page leads to the sign-up form too', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [MWIKI] }) }));
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: 'Save Mwiki to favourites' }));
    expect(await screen.findByText(/Register first to save favourites/)).toBeInTheDocument();
  });
});
