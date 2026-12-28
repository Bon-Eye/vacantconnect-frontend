import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from './App';
import { zoomTo } from './PhotoViewer';

const PHOTOS = ['Outside', 'Kitchen', 'Bathroom'].map((room, i) => ({ room, url: `https://photos.test/${i}.jpg` }));
const openPhoto = async (room) => {
  const house = { id: '1', location: 'Kasarani', area: 'Nairobi', rent: 18000, bedrooms: 2, amenities: [], description: '', status: 'available', photos: PHOTOS };
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [house] }) }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  fireEvent.click(await screen.findByAltText(`${room}, Kasarani`));
  return within(screen.getByRole('dialog', { name: 'Photos of the house in Kasarani' }));
};
const press = (viewer, name) => fireEvent.click(viewer.getByRole('button', { name }));

test('pressing a photo opens that photo full screen, then the others one by one', async () => {
  const viewer = await openPhoto('Kitchen');
  expect(viewer.getAllByRole('img')).toHaveLength(1);
  expect(viewer.getByRole('img')).toHaveAttribute('src', PHOTOS[1].url);
  expect(viewer.getByText('Kitchen · 2 of 3')).toBeInTheDocument();
  press(viewer, 'Next photo');
  expect(viewer.getByRole('img')).toHaveAttribute('src', PHOTOS[2].url);
  press(viewer, 'Next photo');
  expect(viewer.getByText('Outside · 1 of 3')).toBeInTheDocument();
  press(viewer, 'Previous photo');
  expect(viewer.getByText('Bathroom · 3 of 3')).toBeInTheDocument();
  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(viewer.getByText('Kitchen · 2 of 3')).toBeInTheDocument();
});

test('zoom buttons make the photo bigger, and the next photo starts at normal size', async () => {
  const viewer = await openPhoto('Outside');
  expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  press(viewer, 'Zoom in');
  expect(viewer.getByRole('img').style.transform).toMatch(/scale\(1\.5\)/);
  for (let i = 0; i < 9; i++) press(viewer, 'Zoom in');
  expect(viewer.getByRole('img').style.transform).toMatch(/scale\(4\)/);
  press(viewer, 'Next photo');
  expect(viewer.getByRole('img').style.transform).toMatch(/scale\(1\)/);
});

test.each([
  ['the close button', (viewer) => press(viewer, 'Close photos')],
  ['the Escape key', () => fireEvent.keyDown(window, { key: 'Escape' })],
  ["the phone's Back button", () => window.history.back()],
])('%s closes the photos and stays on the page', async (_, close) => {
  close(await openPhoto('Outside'));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: /Photos of the house/ })).toBeNull());
  expect(screen.getByRole('button', { name: 'View Full Details' })).toBeInTheDocument();
  expect(document.body.style.overflow).toBe('');
});

test('zooming keeps the pressed spot in place, and never goes past the edge or below normal size', () => {
  const box = { width: 400, height: 800 };
  const start = { scale: 1, x: 0, y: 0 };
  // A spot 100 right of the middle ends up at 100 again: 100 * 2 - 100
  expect(zoomTo(start, 2, { x: 100, y: 0 }, box)).toEqual({ scale: 2, x: -100, y: 0 });
  expect(zoomTo({ scale: 2, x: -999, y: 999 }, 2, { x: 0, y: 0 }, box)).toEqual({ scale: 2, x: -200, y: 400 });
  expect(zoomTo({ scale: 2, x: -100, y: 0 }, 0.5, { x: 0, y: 0 }, box)).toEqual(start);
  expect(zoomTo(start, 99, { x: 0, y: 0 }, box).scale).toBe(4);
});
