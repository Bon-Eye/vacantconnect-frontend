// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// The test page can't scroll. Start every test at the plain address.
beforeEach(() => {
  window.scrollTo = () => {};
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});
