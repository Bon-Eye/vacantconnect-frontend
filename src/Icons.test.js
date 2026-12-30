import fs from 'fs';
import path from 'path';
import { render } from '@testing-library/react';
import App from './App';

test('no emojis are left in the site code', () => {
  for (const file of ['VacantConnect.jsx', 'PhotoViewer.js']) {
    const code = fs.readFileSync(path.join(__dirname, file), 'utf8');
    // Plain ticks and crosses are text symbols, so they are allowed.
    expect(code.match(/[\u231A-\u23FF\u2600-\u2712\u2705\u2728\u2764\u{1F000}-\u{1FAFF}]/gu)).toBeNull();
  }
});

test('the three home page steps show a drawn icon each', () => {
  global.fetch = jest.fn(() => new Promise(() => {}));
  const { container } = render(<App />);
  const names = [...container.querySelectorAll('.vc-icon-circle')].filter(icon => !icon.closest('.vc-landlord-card')).map(icon => icon.dataset.icon);
  expect(names).toEqual(['search', 'home', 'phone']);
  container.querySelectorAll('.vc-icon-circle').forEach(icon => expect(icon.querySelector('path')).toBeInTheDocument());
});
