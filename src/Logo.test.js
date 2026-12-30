import fs from 'fs';
import path from 'path';
import { render } from '@testing-library/react';
import App from './App';

const publicFile = (name) => fs.readFileSync(path.join(__dirname, '..', 'public', name), 'utf8');

test('the top bar and footer show the logo, not the house emoji', async () => {
  global.fetch = jest.fn(() => new Promise(() => {}));
  const { container } = render(<App />);
  for (const part of ['nav', 'footer']) {
    expect(container.querySelector(`${part} svg.vc-logo`)).toBeInTheDocument();
    expect(container.querySelector(part)).not.toHaveTextContent('🏡');
  }
});

test('the browser tab and phone icon carry our name, not the starter kit', () => {
  const page = publicFile('index.html');
  expect(page).toContain('<title>VacantConnect Kenya | Houses to rent</title>');
  expect(page).toContain('Looking for a house to rent in Kenya? See photos, rent and location in one place, or list your own house for free.');
  expect(JSON.parse(publicFile('manifest.json')).short_name).toBe('VacantConnect');
  expect(page + publicFile('manifest.json')).not.toMatch(/react app/i);
});
