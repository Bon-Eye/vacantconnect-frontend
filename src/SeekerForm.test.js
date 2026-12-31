import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

// Every test uses a fake API, so nothing reaches the live database.
let seekerReply;
const seekerCalls = () => global.fetch.mock.calls.filter(([url]) => url.endsWith('/api/seekers'));

beforeEach(() => {
  global.fetch = jest.fn((url) =>
    url.endsWith('/api/seekers')
      ? seekerReply()
      : Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true, data: [] }) })
  );
});

const type = (placeholder, value) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
const NAME = 'e.g. John Kamau';
const registerButton = () => screen.getByRole('button', { name: /Register — FREE/ });

async function openForm({ phone = '+254 712 000 000', tick = true, tickRent = tick, email, marketing } = {}) {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Find House$/ }));
  await screen.findByText('No houses listed yet');
  fireEvent.click(screen.getByRole('button', { name: '+ Register' }));
  type(NAME, ' Test Person ');
  type('e.g. 0712345678', phone);
  fireEvent.change(screen.getAllByPlaceholderText('e.g. 20000')[1], { target: { value: '15000' } });
  if (email) type('e.g. john@example.com', email);
  if (tick) fireEvent.click(screen.getByRole('checkbox', { name: /I am 18 or older/ }));
  if (tickRent) fireEvent.click(screen.getByRole('checkbox', { name: /landlords can change the rent/ }));
  if (marketing) fireEvent.click(screen.getByRole('checkbox', { name: /Optional/ }));
}

test('saves the seeker, then shows success and closes the form', async () => {
  let finish;
  seekerReply = () => new Promise((resolve) => { finish = resolve; });
  await openForm();
  fireEvent.click(registerButton());
  const saving = await screen.findByRole('button', { name: /Saving/ });
  expect(saving).toBeDisabled();
  expect(screen.queryByText(/you're registered/)).toBeNull();
  finish({ ok: true, status: 200, json: async () => ({ success: true, data: { id: '1' } }) });
  await screen.findByText(/Test Person, you're registered/);
  expect(screen.queryByPlaceholderText(NAME)).toBeNull();
  expect(seekerCalls()).toHaveLength(1);
  expect(JSON.parse(seekerCalls()[0][1].body)).toEqual({
    name: 'Test Person', contact: '0712000000', budget: 15000, location: null, bedrooms: null, move_in_date: null,
    email: null, marketing: false, consent: true, consent_version: 'seeker-2026-12-31b',
  });
});

test.each([
  ['too many searches', () => Promise.resolve({ ok: false, status: 429, json: async () => ({ success: false }) }), /couldn't save this search\. Please call or WhatsApp/],
  ['server error', () => Promise.resolve({ ok: false, status: 500, json: async () => ({ success: false }) }), /couldn't save/],
  ['no connection', () => Promise.reject(new Error('offline')), /couldn't save/],
])('%s: shows an error and keeps what was typed', async (_name, reply, message) => {
  seekerReply = reply;
  await openForm();
  fireEvent.click(registerButton());
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(message));
  expect(screen.getByPlaceholderText(NAME)).toHaveValue(' Test Person ');
  expect(screen.queryByText(/you're registered/)).toBeNull();
});

test.each([
  ['box not ticked', { tick: false }, /tick the first two boxes/],
  ['only the optional box ticked', { tick: false, marketing: true }, /tick the first two boxes/],
  ['rent box not ticked', { tickRent: false }, /tick the first two boxes/],
  ['bad email', { email: 'nope' }, /check your email/],
  ['bad phone number', { phone: '12345' }, /Kenyan phone number/],
])('%s: sends nothing', async (_name, options, message) => {
  await openForm(options);
  fireEvent.click(registerButton());
  expect(screen.getByRole('alert')).toHaveTextContent(message);
  expect(seekerCalls()).toHaveLength(0);
});

test('email and the news tick are sent only when given', async () => {
  seekerReply = () => Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true }) });
  await openForm({ email: ' test@example.com ', marketing: true });
  fireEvent.click(registerButton());
  await screen.findByText(/you're registered/);
  expect(JSON.parse(seekerCalls()[0][1].body)).toMatchObject({ email: 'test@example.com', marketing: true, consent: true });
});

test('where details are stored shows only after pressing Read more', async () => {
  await openForm({ tick: false });
  const box = screen.getByRole('checkbox', { name: /I am 18 or older/ });
  expect(box.closest('label')).not.toHaveTextContent(/Germany|USA/);
  const shown = () => screen.queryByText(/^Your details are kept/);
  expect(shown()).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Read more' }));
  expect(shown()).toHaveTextContent(/Germany.*USA.*emails are kept by Zoho.*also in the USA.*backup copy in Google Drive.*rights could be harder to use/);
  expect(screen.getByText('Where they are kept:').closest('li')).toHaveTextContent(/backup copy in Google Drive/);
  expect(screen.getByText('Contact us:').closest('li')).toHaveTextContent(/WhatsApp 0742107817, or email hello@vacantconnect\.co\.ke\./);
  expect(document.body.textContent).not.toMatch(/from the backup/);
  expect(box).not.toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Read less' }));
  expect(shown()).toBeNull();
});
