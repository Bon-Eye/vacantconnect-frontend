import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { shrinkPhoto } from './shrinkPhoto';

// This test page can't draw pictures, so the shrinking itself is checked in a real browser
jest.mock('./shrinkPhoto', () => ({ shrinkPhoto: jest.fn() }));
beforeEach(() => shrinkPhoto.mockImplementation(async (file) => `data:image/jpeg;base64,${file.name}`));
const addPhotos = (room, ...names) => fireEvent.change(screen.getByLabelText(`Add photos: ${room}`), { target: { files: names.map(n => new File(['x'], n, { type: 'image/jpeg' })) } });

// Uses a fake API, so nothing reaches the live database.
test('listing needs consent, saves it, says who pays and promises no review time', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: { id: '1' } }) }));
  render(<App />);
  const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
  const type = (placeholder, value) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
  click(/^List House$/);
  type('e.g. James Mwangi', 'Test Landlord');
  type('e.g. 0712345678', '0712000000');
  type('e.g. Kasarani, Mirema Drive', 'Kasarani');
  type('e.g. 18000', '18000');
  click(/Next/);
  // Nothing is chosen for the landlord, so a bedsitter can't be saved as 1 bedroom by accident
  expect(screen.getByRole('combobox')).toHaveValue('');
  expect(screen.queryByText(/1 Bedroom \/ Bedsitter/)).toBeNull();
  click(/Preview/);
  expect(screen.getByText('Not chosen')).toBeInTheDocument();
  click(/List My House/);
  expect(screen.getByRole('alert')).toHaveTextContent(/number of bedrooms/);
  click(/Edit/);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '0' } });
  click(/Preview/);
  expect(screen.getByText('Bedsitter')).toBeInTheDocument();
  click(/List My House/);
  expect(screen.getByRole('alert')).toHaveTextContent(/tick the box/);
  const saves = () => global.fetch.mock.calls.filter(([, options]) => options?.method === 'POST');
  expect(saves()).toHaveLength(0);
  expect(document.body.textContent).toMatch(/not shown on the public listing/);
  expect(document.body.textContent).toMatch(/People pay VacantConnect KES 500 to get your name and number\. You pay nothing\./);
  expect(document.body.textContent).toMatch(/Your photos will be public/);
  fireEvent.click(screen.getByRole('checkbox'));
  click(/List My House/);
  expect(screen.getByRole('alert')).toHaveTextContent(/at least one photo/);
  expect(saves()).toHaveLength(0);
  click(/Edit/);
  addPhotos('Kitchen', 'kitchen1');
  await screen.findByAltText('Kitchen');
  addPhotos('Outside', 'outside1');
  await screen.findByAltText('Outside');
  click(/Preview/);
  click(/List My House/);
  expect(await screen.findByText('Your house and photos are now public')).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/24 ?-?h/i);
  expect(document.body.textContent).not.toMatch(/seeker/i);
  expect(JSON.parse(saves()[0][1].body)).toMatchObject({ bedrooms: 0, consent: true, consent_version: 'landlord-2026-12-28' });
  // Outside comes first, so it is the picture on the house card
  expect(JSON.parse(saves()[0][1].body).photos).toEqual([{ room: 'Outside', data: 'outside1' }, { room: 'Kitchen', data: 'kitchen1' }]);
});

const openPhotos = () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^List House$/ }));
  fireEvent.click(screen.getByRole('button', { name: /Next/ }));
};

test('at most 8 photos are kept, and one can be removed', async () => {
  openPhotos();
  addPhotos('Bedroom', ...'123456789'.split(''));
  expect(await screen.findAllByAltText('Bedroom')).toHaveLength(8);
  expect(screen.getByRole('alert')).toHaveTextContent(/up to 8 photos/);
  fireEvent.click(screen.getAllByRole('button', { name: 'Remove photo: Bedroom' })[0]);
  expect(screen.getAllByAltText('Bedroom')).toHaveLength(7);
});

test('a file that is not a photo is refused, and the good ones are kept', async () => {
  openPhotos();
  shrinkPhoto.mockImplementation(async (file) => { if (file.name === 'bad') throw new Error('no'); return `data:image/jpeg;base64,${file.name}`; });
  addPhotos('Kitchen', 'good', 'bad');
  expect(await screen.findAllByAltText('Kitchen')).toHaveLength(1);
  expect(screen.getByRole('alert')).toHaveTextContent(/couldn't open/);
});
