import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastViewport } from '../src/components/ToastViewport';
import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import { LoginPage } from '../src/pages/LoginPage';
import { RegisterPage } from '../src/pages/RegisterPage';
import * as authService from '../src/services/auth.service';

vi.mock('../src/services/auth.service', () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

function renderAuthRoute(initialPath: '/login' | '/register') {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<div>Customer Events Home</div>} />
            <Route path="/admin" element={<div>Admin Console Home</div>} />
          </Routes>
          <ToastViewport />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

describe('Authentication Pages (Login & Register)', () => {
  it('logs in a customer user and navigates to /events', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.loginUser).mockResolvedValue({
      token: 'jwt-user-token',
      user: { id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' },
    });

    renderAuthRoute('/login');

    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Customer Events Home')).toBeInTheDocument();
    });
    expect(authService.loginUser).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'secret123',
    });
  });

  it('logs in an admin user and navigates to /admin', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.loginUser).mockResolvedValue({
      token: 'jwt-admin-token',
      user: { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' },
    });

    renderAuthRoute('/login');

    await user.type(screen.getByLabelText(/email address/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Console Home')).toBeInTheDocument();
    });
  });

  it('displays server error message when login fails', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.loginUser).mockRejectedValue(new Error('Invalid credentials'));

    renderAuthRoute('/login');

    await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'badpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('validates password mismatch on RegisterPage and registers valid user', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.registerUser).mockResolvedValue({
      token: 'jwt-new-token',
      user: { id: 'u2', name: 'Bob Builder', email: 'bob@example.com', role: 'user' },
    });

    renderAuthRoute('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Bob Builder');
    await user.type(screen.getByLabelText(/email address/i), 'bob@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'different123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.');
    expect(authService.registerUser).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/confirm password/i));
    await user.type(screen.getByLabelText(/confirm password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText('Customer Events Home')).toBeInTheDocument();
    });
    expect(authService.registerUser).toHaveBeenCalledWith({
      name: 'Bob Builder',
      email: 'bob@example.com',
      password: 'password123',
    });
  });
});
