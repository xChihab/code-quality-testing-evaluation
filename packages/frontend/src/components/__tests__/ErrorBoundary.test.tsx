import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import ErrorBoundary from '../ErrorBoundary';

const ProblemChild = () => {
  throw new Error('Test Error');
};

let shouldThrow = true;
const FlakyChild = () => {
  if (shouldThrow) {
    throw new Error('Flaky Error');
  }
  return <div>Recovered Content</div>;
};

describe('ErrorBoundary Component', () => {
  beforeEach(() => {
    shouldThrow = true;
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>Normal Content</div>
      </ErrorBoundary>
    );
    expect(screen.getByText('Normal Content')).toBeInTheDocument();
  });

  test('renders an accessible fallback with the error message when a child throws', () => {
    render(
      <ErrorBoundary>
        <ProblemChild />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong!')).toBeInTheDocument();
    expect(screen.getByText(/Test Error/)).toBeInTheDocument();
  });

  test('logs the error and calls onError', () => {
    const onError = jest.fn();
    render(
      <ErrorBoundary onError={onError}>
        <ProblemChild />
      </ErrorBoundary>
    );
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'Test Error' }), expect.anything());
    expect(console.error).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.objectContaining({ message: 'Test Error' }),
      expect.anything()
    );
  });

  test('hides the error details in production', () => {
    const env = process.env as { NODE_ENV: string };
    const previousEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    try {
      render(
        <ErrorBoundary>
          <ProblemChild />
        </ErrorBoundary>
      );
      expect(screen.getByText('Something went wrong!')).toBeInTheDocument();
      expect(screen.queryByText(/Test Error/)).not.toBeInTheDocument();
    } finally {
      env.NODE_ENV = previousEnv;
    }
  });

  test('renders children again when "Try again" is clicked', () => {
    render(
      <ErrorBoundary>
        <FlakyChild />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong!')).toBeInTheDocument();

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Recovered Content')).toBeInTheDocument();
  });

  test('resets automatically when a reset key changes', () => {
    const { rerender } = render(
      <ErrorBoundary resetKeys={['/products']}>
        <FlakyChild />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong!')).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <ErrorBoundary resetKeys={['/users']}>
        <FlakyChild />
      </ErrorBoundary>
    );

    expect(screen.getByText('Recovered Content')).toBeInTheDocument();
  });

  test('renders a custom fallback when provided', () => {
    render(
      <ErrorBoundary
        fallback={({ error, resetErrorBoundary }) => (
          <button type="button" onClick={resetErrorBoundary}>
            Custom fallback: {error.message}
          </button>
        )}
      >
        <ProblemChild />
      </ErrorBoundary>
    );
    expect(screen.getByRole('button', { name: 'Custom fallback: Test Error' })).toBeInTheDocument();
  });

  test('reloads page when reload button is clicked', () => {
    const originalLocation = window.location;
    delete (window as Partial<Window>).location;
    window.location = { reload: jest.fn() } as unknown as Location;

    try {
      render(
        <ErrorBoundary>
          <ProblemChild />
        </ErrorBoundary>
      );

      fireEvent.click(screen.getByRole('button', { name: 'Reload Page' }));
      expect(window.location.reload).toHaveBeenCalled();
    } finally {
      window.location = originalLocation;
    }
  });
});
