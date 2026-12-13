import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../src/components/ProtectedRoute';
import { AuthProvider } from '../src/context/AuthContext';
import { ToastProvider } from '../src/context/ToastContext';
import { AdminDashboardPage } from '../src/pages/AdminDashboardPage';
import { CreateEventPage } from '../src/pages/CreateEventPage';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../src/services/api';
import * as authService from '../src/services/auth.service';
import * as eventService from '../src/services/event.service';
import { EventItem } from '../src/types';

vi.mock('../src/services/auth.service', () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

vi.mock('../src/services/event.service', () => ({
  fetchEvents: vi.fn(),
  fetchEventById: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addEventSeats: vi.fn(),
}));

const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();

const sampleEvent: EventItem = {
  id: 'ev-10',
  eventCode: 'ROCK-2026',
  name: 'Rock Arena Tour',
  venue: 'Metro Stadium',
  category: 'Music',
  dateTime: futureDate,
  ticketPrice: 90,
  totalSeats: 200,
  availableSeats: 150,
};

describe('Admin Access Control, Dashboard, Add Seats & Create Event', () => {
  it('redirects non-admin users away from /admin to /events', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'user-jwt');
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ id: 'u1', name: 'Normal User', email: 'u@example.com', role: 'user' }),
    );
    vi.mocked(authService.fetchCurrentUser).mockResolvedValue({
      id: 'u1',
      name: 'Normal User',
      email: 'u@example.com',
      role: 'user',
    });

    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin']}>
            <Routes>
              <Route path="/events" element={<div>Customer Events View</div>} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>,
    );

    expect(await screen.findByText('Customer Events View')).toBeInTheDocument();
  });

  it('allows admin to add seats and delete an event from AdminDashboardPage', async () => {
    const user = userEvent.setup();
    vi.mocked(eventService.fetchEvents).mockResolvedValue({
      events: [sampleEvent],
      pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.mocked(eventService.addEventSeats).mockResolvedValue({
      ...sampleEvent,
      totalSeats: 250,
      availableSeats: 200,
    });
    vi.mocked(eventService.deleteEvent).mockResolvedValue(undefined);

    render(
      <ToastProvider>
        <MemoryRouter>
          <AdminDashboardPage />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect((await screen.findAllByText('Rock Arena Tour')).length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole('button', { name: /add seats/i })[0]);
    const seatsDialog = await screen.findByRole('dialog');
    await user.click(within(seatsDialog).getByRole('button', { name: '+50' }));
    await user.click(within(seatsDialog).getByRole('button', { name: /^add seats$/i }));

    await waitFor(() => {
      expect(eventService.addEventSeats).toHaveBeenCalledWith('ev-10', 50);
    });

    await user.click(screen.getAllByRole('button', { name: /delete/i })[0]);
    const deleteDialog = await screen.findByRole('dialog');
    await user.click(within(deleteDialog).getByRole('button', { name: /delete event/i }));

    await waitFor(() => {
      expect(eventService.deleteEvent).toHaveBeenCalledWith('ev-10');
    });
  });

  it('submits CreateEventPage form to createEvent service', async () => {
    const user = userEvent.setup();
    vi.mocked(eventService.createEvent).mockResolvedValue(sampleEvent);

    render(
      <ToastProvider>
        <MemoryRouter initialEntries={['/admin/events/new']}>
          <Routes>
            <Route path="/admin/events/new" element={<CreateEventPage />} />
            <Route path="/admin" element={<div>Admin Redirected</div>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.type(screen.getByLabelText(/event code/i), 'rock-2026');
    await user.type(screen.getByLabelText(/category/i), 'Music');
    await user.type(screen.getByLabelText(/event name/i), 'Rock Arena Tour');
    await user.type(screen.getByLabelText(/venue/i), 'Metro Stadium');
    await user.type(screen.getByLabelText(/date & time/i), '2027-06-15T20:00');
    await user.type(screen.getByLabelText(/ticket price/i), '90');
    await user.type(screen.getByLabelText(/total seats/i), '200');
    await user.click(screen.getByRole('button', { name: /publish event/i }));

    await waitFor(() => {
      expect(eventService.createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: 'ROCK-2026',
          name: 'Rock Arena Tour',
          venue: 'Metro Stadium',
          category: 'Music',
          ticketPrice: 90,
          totalSeats: 200,
        }),
      );
    });
    expect(await screen.findByText('Admin Redirected')).toBeInTheDocument();
  });
});
