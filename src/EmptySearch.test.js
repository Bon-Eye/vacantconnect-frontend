import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Every test uses a fake API, so nothing reaches the live database.
const house = (id, location, rent, bedrooms) => ({ id, location, area: 'Kiambu', rent, bedrooms, amenities: [], description: '', status: 'available', verified: false });
const HOUSES = [
  house('1', 'Ruiru Dear', 45000, 2),
  house('2', 'Ruiru Mid', 30000, 2),
  house('3', 'Ruiru Low', 22000, 2),
  house('4', 'Ruiru Top', 60000, 2),
  house('5', 'Ruiru Three', 25000, 3),
  house('6', 'Kitengela', 24000, 2),
];
// No fee may be advertised until the Estate Agents Registration Board answers
const BANNED_WORDING = /24 ?h|KES 500/i;
const seekerCalls = () => global.fetch.mock.calls.filter(([url]) => url.endsWith('/api/seekers'));
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const type = (el, value) => fireEvent.change(el, { target: { value } });

async function search({ area = '', budget = '', bedrooms = '' }, houses = HOUSES) {
  global.fetch = jest.fn((url) => Promise.resolve({
    ok: true, status: 200, json: async () => ({ success: true, data: url.endsWith('/api/seekers') ? { id: '1' } : houses }),
  }));
  render(<App />);
  type(screen.getByPlaceholderText('e.g. Kasarani'), area);
  type(screen.getByPlaceholderText('e.g. 20000'), budget);
  type(screen.getByRole('combobox'), bedrooms);
  click('Search houses');
  await screen.findByText(/houses found/);
}

test.each([
  [{ area: ' Ruiru ', budget: '20000', bedrooms: '2' }, 'No 2-bedroom in Ruiru under KES 20,000 yet.'],
  [{ area: 'Thika' }, 'No houses in Thika yet.'],
  [{ budget: '5000' }, 'No houses under KES 5,000 yet.'],
  [{ bedrooms: '1' }, 'No 1-bedroom yet.'],
  [{ area: 'Thika', bedrooms: '3' }, 'No 3-bedroom in Thika yet.'],
  [{ area: 'Thika', budget: '9000', bedrooms: '0' }, 'No bedsitters in Thika under KES 9,000 yet.'],
])('message for %j leaves out empty filters', async (filters, message) => {
  await search(filters);
  expect(screen.getByText(message)).toBeInTheDocument();
});

test('the message also shows when no houses are listed at all', async () => {
  await search({ area: 'Ruiru' }, []);
  expect(screen.getByText('No houses in Ruiru yet.')).toBeInTheDocument();
  click('Clear filters');
  expect(screen.getByText('No houses listed yet')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
});

test('close matches: 3 cheapest in the same area with the same bedrooms, at their real rent', async () => {
  await search({ area: 'Ruiru', budget: '20000', bedrooms: '2' });
  expect(screen.getByText('Close matches')).toBeInTheDocument();
  expect(screen.getAllByText(/^KES [\d,]+$/).map(e => e.textContent)).toEqual(['KES 22,000', 'KES 30,000', 'KES 45,000']);
  click('Clear filters');
  expect(screen.getByText('6 houses found')).toBeInTheDocument();
  expect(screen.queryByText('Close matches')).toBeNull();
});

test('no close matches without an area, or when a house fits', async () => {
  await search({ budget: '5000' });
  expect(screen.queryByText('Close matches')).toBeNull();
  type(screen.getByPlaceholderText('e.g. Kasarani'), 'Ruiru');
  type(screen.getByPlaceholderText('e.g. 20000'), '22000');
  expect(screen.getByText('1 houses found')).toBeInTheDocument();
  expect(screen.queryByText('Close matches')).toBeNull();
});

test('search alert: the form is filled in, still needs consent, and saves', async () => {
  await search({ area: 'Ruiru', budget: '20000', bedrooms: '2' });
  click('Tell me when one comes up');
  expect(screen.getByPlaceholderText('e.g. Kasarani, Rongai')).toHaveValue('Ruiru');
  expect(screen.getAllByPlaceholderText('e.g. 20000')[1]).toHaveValue(20000);
  expect(screen.getAllByRole('combobox')[1]).toHaveValue('2');
  expect(screen.getByText('🔒 How we look after your details')).toBeInTheDocument();
  screen.getAllByRole('checkbox').forEach(box => expect(box).not.toBeChecked());
  expect(document.body.textContent).toMatch(/Registering is free\./);
  expect(document.body.textContent).not.toMatch(BANNED_WORDING);

  type(screen.getByPlaceholderText('e.g. John Kamau'), 'Test Person');
  type(screen.getByPlaceholderText('e.g. 0712345678'), '0712000000');
  click(/Register — FREE/);
  expect(screen.getByRole('alert')).toHaveTextContent(/tick the first two boxes/);
  expect(seekerCalls()).toHaveLength(0);

  fireEvent.click(screen.getByRole('checkbox', { name: /I am 18 or older/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /landlords can change the rent/ }));
  click(/Register — FREE/);
  expect(await screen.findByRole('status')).toHaveTextContent(/^Saved\. We'll WhatsApp you when a matching house comes up\.$/);
  expect(JSON.parse(seekerCalls()[0][1].body)).toEqual({
    name: 'Test Person', contact: '0712000000', budget: 20000, location: 'Ruiru', bedrooms: 2, move_in_date: null,
    email: null, marketing: false, consent: true, consent_version: 'seeker-2026-12-28',
  });
});

test('bedsitter search: finds only bedsitters, not one-bedrooms or houses with no bedroom count', async () => {
  await search({ bedrooms: '0' }, [house('1', 'Bedsitter Court', 8000, 0), house('2', 'Single Court', 9000, 1), house('3', 'Unknown Court', 7000, null)]);
  expect(screen.getByText('1 houses found')).toBeInTheDocument();
  expect(screen.getByText('Bedsitter Court')).toBeInTheDocument();
  expect(screen.getByText('Bedsitter', { selector: 'span' })).toBeInTheDocument();
  type(screen.getByRole('combobox'), '');
  expect(screen.getByText('1 BR')).toBeInTheDocument();
  expect(screen.getByText('Unknown Court')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/\b(0|null|undefined) ?BR/);
});

test('bedsitter search alert is saved as 0, not as "Any"', async () => {
  await search({ area: 'Thika', budget: '9000', bedrooms: '0' });
  click('Tell me when one comes up');
  expect(screen.getAllByRole('combobox')[1]).toHaveDisplayValue('Bedsitter');
  type(screen.getByPlaceholderText('e.g. John Kamau'), 'Test Person');
  type(screen.getByPlaceholderText('e.g. 0712345678'), '0712000000');
  fireEvent.click(screen.getByRole('checkbox', { name: /I am 18 or older/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /landlords can change the rent/ }));
  click(/Register — FREE/);
  await screen.findByRole('status');
  expect(JSON.parse(seekerCalls()[0][1].body).bedrooms).toBe(0);
});

test('ordinary sign-up mentions no fee and no 24-hour promise', async () => {
  await search({});
  click('+ Register');
  type(screen.getByPlaceholderText('e.g. John Kamau'), 'Test Person');
  type(screen.getByPlaceholderText('e.g. 0712345678'), '0712000000');
  type(screen.getAllByPlaceholderText('e.g. 20000')[1], '15000');
  fireEvent.click(screen.getByRole('checkbox', { name: /I am 18 or older/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /landlords can change the rent/ }));
  click(/Register — FREE/);
  const status = await screen.findByRole('status');
  expect(status).toHaveTextContent(/you're registered/);
  expect(status).not.toHaveTextContent(BANNED_WORDING);
});
