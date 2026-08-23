import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { useToastStore } from './toast';

beforeEach(() => {
  useToastStore.setState({
    items: [],
  });
});

describe('useToast', () => {
  it('adds a toast', () => {
    useToastStore
      .getState()
      .add('hello', 'success');

    expect(
      useToastStore.getState().items[0].message,
    ).toBe('hello');
  });
});