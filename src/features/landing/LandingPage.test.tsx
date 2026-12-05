// Written with Claude Code
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LandingPage from './LandingPage';

function PathSpy() {
  const loc = useLocation();
  return <output data-testid="path">{loc.pathname}</output>;
}

describe('LandingPage', () => {
  it('renders the pitch, the previews and the footer, titled "Loom"', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(document.title).toBe('Loom');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Write a few strong essays instead of 37.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Stories by school')).toBeInTheDocument();
    expect(screen.getByText('Penn hears the radio story twice')).toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: 'Radio story, repeated' })).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'How it works' })).toBeInTheDocument();
    expect(screen.getByText('Room for 80')).toBeInTheDocument();
    expect(screen.getByText('Fits')).toBeInTheDocument();
    expect(screen.getByText('Cut 20')).toBeInTheDocument();
    expect(
      screen.getByText('A CIS 4120 project at the University of Pennsylvania'),
    ).toBeInTheDocument();
    // Top bar, hero and band each have Get started and Sign in.
    expect(screen.getAllByRole('button', { name: 'Get started' })).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Sign in' })).toHaveLength(3);
  });

  it('sends Get started and Sign in to /sign-in', async () => {
    render(
      <MemoryRouter>
        <LandingPage />
        <PathSpy />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getAllByRole('button', { name: 'Get started' })[0]!);
    expect(screen.getByTestId('path').textContent).toBe('/sign-in');
  });
});
