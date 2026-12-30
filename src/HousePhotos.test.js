import { render, screen, fireEvent, within } from '@testing-library/react';
import App from './App';

const house = (photos) => ({ id: '1', location: 'Kasarani', area: 'Nairobi', rent: 18000, bedrooms: 2, amenities: [], description: '', status: 'available', photos });
const openFind = async (row) => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [row] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  await screen.findByRole('button', { name: 'View Full Details' });
};
const PHOTOS = ['Outside', 'Kitchen', 'Bathroom'].map((room, i) => ({ room, url: `https://photos.test/${i}.jpg` }));

test('a house card scrolls through all its photos, and so do the details', async () => {
  await openFind(house(PHOTOS));
  const onCard = screen.getByRole('group', { name: 'Photos of the house in Kasarani' });
  expect(within(onCard).getAllByRole('img').map(i => i.getAttribute('src'))).toEqual(PHOTOS.map(p => p.url));
  expect(within(onCard).getByText('Outside')).toBeInTheDocument();
  // Nothing sits on top of the photo to open it: people press the photo itself
  expect(within(onCard).getByRole('button', { name: 'Open photos full screen' })).toHaveClass('vc-keyboard-only');
  // The arrows go round without end: back from the first photo is the last one
  fireEvent.click(within(onCard).getByRole('button', { name: 'Previous photo' }));
  expect(within(onCard).getByText('Bathroom')).toBeInTheDocument();
  fireEvent.click(within(onCard).getByRole('button', { name: 'Next photo' }));
  expect(within(onCard).getByText('Outside')).toBeInTheDocument();
  fireEvent.click(within(onCard).getByRole('button', { name: 'Next photo' }));
  expect(within(onCard).getByText('Kitchen')).toBeInTheDocument();
  fireEvent.click(within(onCard).getByRole('button', { name: 'Next photo' }));
  expect(within(onCard).getByText('Bathroom')).toBeInTheDocument();
  fireEvent.click(within(onCard).getByRole('button', { name: 'Next photo' }));
  expect(within(onCard).getByText('Outside')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'View Full Details' }));
  expect(screen.getByRole('heading', { name: '2 Bedroom for rent in Kasarani, Nairobi' })).toBeInTheDocument();
  expect(screen.getAllByRole('group', { name: /Photos of the house/ })).toHaveLength(1);
});

test('one photo has no arrows', async () => {
  await openFind(house(PHOTOS.slice(0, 1)));
  expect(screen.getByAltText('Outside, Kasarani')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Next photo' })).toBeNull();
});

test('a house without photos still shows the house picture', async () => {
  await openFind(house(undefined));
  expect(screen.queryByRole('group', { name: /Photos/ })).toBeNull();
  expect(document.querySelector('.vc-house-picture [data-icon="home"]')).toBeInTheDocument();
});
