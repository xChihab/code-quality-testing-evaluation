import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import App from './App';

jest.mock('./pages/ProductList', () => () => {
  throw new Error('ProductList crashed');
});

jest.mock('./pages/UserList', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return () => mockReact.createElement('h1', null, 'Users page');
});

describe('App error boundaries', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: 1, firstname: 'Admin' }));
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  test('keeps the navigation usable when a page crashes', () => {
    render(<App />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong!');
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument();
  });

  test('recovers when the user navigates to another page', () => {
    render(<App />);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Users' }));

    expect(screen.getByRole('heading', { name: 'Users page' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
