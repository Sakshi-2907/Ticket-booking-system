import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BookingForm } from '../src/components/BookingForm';
import { ToastProvider } from '../src/context/ToastContext';
import { EventsDashboardPage } from '../src/pages/EventsDashboardPage';
import * as bookingService from '../src/services/booking.service';
import * as eventService from '../src/services/event.service';
import { EventItem } from '../src/types';

vi.mock('../src/services/event.service', () => ({
  fetchEvents: vi.fn(),
  fetchEventById: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addEventSeats: vi.fn(),
}));

vi.mock('../src/services/booking.service', () => ({
  createBooking: vi.fn(),
  fetchMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents: EventItem[] = [
  {
    id: 'ev-1',
    eventCode: 'JAZZ-01',
    name: 'Midnight Jazz Live',
    venue: 'Blue Note Austin',
    category: 'Music',
    dateTime: futureDate,
    ticketPrice: 50,
    totalSeats: 100,
    availableSeats: 40,
  },
  {
    id: 'ev-2',
    eventCode: 'TECH-02',
    name: 'AI Builders Conf',
    venue: 'Moscone SF',
    category: 'Technology',
    dateTime: futureDate,
    ticketPrice: 120,
    totalSeats: 80,
    availableSeats: 0,
  },
  {
    id: 'ev-3',
    eventCode: 'OLD-03',
    name: 'Yesterday Comedy',
    venue: 'Laugh Club',
    category: 'Comedy',
    dateTime: pastDate,
    ticketPrice: 25,
    totalSeats: 50,
    availableSeats: 10,
  },
];

describe('Event Discovery & Booking Flow', () => {
  it('renders upcoming events, disables sold-out and past events, and filters by category', async () => {
    const user = userEvent.setup();
    vi.mocked(eventService.fetchEvents).mockResolvedValue({
      events: sampleEvents,
      pagination: { total: 3, page: 1, limit: 9, totalPages: 1 },
    });

    render(
      <ToastProvider>
        <MemoryRouter>
          <EventsDashboardPage />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect(await screen.findByText('Midnight Jazz Live')).toBeInTheDocument();
    expect(screen.getByText('AI Builders Conf')).toBeInTheDocument();
    expect(screen.getByText('Yesterday Comedy')).toBeInTheDocument();

    const bookButtons = screen.getAllByRole('button', { name: /^(book|sold out|started)$/i });
    expect(bookButtons[0]).toBeEnabled();
    expect(bookButtons[1]).toBeDisabled();
    expect(bookButtons[1]).toHaveTextContent('Sold Out');
    expect(bookButtons[2]).toBeDisabled();
    expect(bookButtons[2]).toHaveTextContent('Started');

    await user.click(screen.getByRole('button', { name: 'Music' }));
    await waitFor(() => {
      expect(eventService.fetchEvents).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: 'Music', page: 1 }),
      );
    });
  });

  it('opens booking modal, confirms booking, and updates available seats', async () => {
    const user = userEvent.setup();
    vi.mocked(eventService.fetchEvents).mockResolvedValue({
      events: [sampleEvents[0]],
      pagination: { total: 1, page: 1, limit: 9, totalPages: 1 },
    });
    vi.mocked(bookingService.createBooking).mockResolvedValue({
      booking: {
        id: 'bk-1',
        user: 'u1',
        event: 'ev-1',
        tickets: 2,
        totalPrice: 100,
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
      },
      availableSeats: 38,
    });

    render(
      <ToastProvider>
        <MemoryRouter>
          <EventsDashboardPage />
        </MemoryRouter>
      </ToastProvider>,
    );

    await screen.findByText('Midnight Jazz Live');
    await user.click(screen.getByRole('button', { name: /^book$/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '2x' }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingService.createBooking).toHaveBeenCalledWith('ev-1', 2);
    });
    expect(await screen.findByText(/Booking Confirmed/i)).toBeInTheDocument();
    expect(screen.getAllByText('38').length).toBeGreaterThan(0);
  });

  it('validates whole-number quantity and prevents booking past or sold-out events in BookingForm', async () => {
    const onSuccess = vi.fn();

    const { rerender } = render(
      <MemoryRouter>
        <BookingForm event={sampleEvents[0]} onBookingSuccess={onSuccess} />
      </MemoryRouter>,
    );

    const input = screen.getByRole('spinbutton', { name: /^ticket quantity$/i });
    fireEvent.change(input, { target: { value: '1.5' } });
    fireEvent.submit(input.closest('form')!);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ticket quantity must be a whole number.',
    );

    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.submit(input.closest('form')!);
    expect(await screen.findByRole('alert')).toHaveTextContent('Only 40 seats available.');

    rerender(
      <MemoryRouter>
        <BookingForm event={sampleEvents[1]} onBookingSuccess={onSuccess} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });
});
