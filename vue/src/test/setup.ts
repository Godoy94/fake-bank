import { cleanup } from '@testing-library/vue';
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

window.scrollTo = () => {};

afterEach(() => {
  cleanup();
});
