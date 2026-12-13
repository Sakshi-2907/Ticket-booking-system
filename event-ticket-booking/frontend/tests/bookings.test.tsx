import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../src/context/ToastContext';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import * as bookingService from '../src/services/booking.service';
import { BookingItem } from '../src/types';

vi.mock('../src/services/booking.service', () => ({
  createBooking: vi.fn(),
  fetchMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const sampleBookings: BookingItem[] = [
  {
    id: 'bk-1',
    user: 'u1',
    event: {
      _id: 'ev-1',
      eventCode: 'JAZZ-01',
      name: 'Midnight Jazz Live',
      venue: 'Blue Note Austin',
      category: 'Music',
      dateTime: futureDate,
      ticketPrice: 50,
    },
    tickets: 2,
    totalPrice: 100,
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
  },
  {
    id: 'bk-2',
    user: 'u1',
    event: {
      _id: 'ev-2',
      eventCode: 'COMEDY-02',
      name: 'Comedy Night',
      venue: 'Laugh Factory',
      category: 'Comedy',
      dateTime: futureDate,
      ticketPrice: 30,
    },
    tickets: 1,
    totalPrice: 30,
    status: 'cancelled',
    bookedAt: new Date().toISOString(),
    cancelledAt: new Date().toISOString(),
  },
];

describe('My Bookings & Cancellation Flow', () => {
  it('displays bookings, filters by status tabs, and cancels a confirmed future booking', async () => {
    const user = userEvent.setup();
    vi.mocked(bookingService.fetchMyBookings)
      .mockResolvedValueOnce(sampleBookings)
      .mockResolvedValueOnce([
        { ...sampleBookings[0], status: 'cancelled', cancelledAt: new Date().toISOString() },
        sampleBookings[1],
      ]);
    vi.mocked(bookingService.cancelBooking).mockResolvedValue({
      booking: { ...sampleBookings[0], status: 'cancelled' },
      availableSeats: 42,
    });

    render(
      <ToastProvider>
        <MemoryRouter>
          <MyBookingsPage />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect(await screen.findByText('Midnight Jazz Live')).toBeInTheDocument();
    expect(screen.getByText('Comedy Night')).toBeInTheDocument();

    // Switch to Cancelled tab
    await user.click(screen.getByRole('tab', { name: /cancelled \(1\)/i }));
    expect(screen.queryByText('Midnight Jazz Live')).not.toBeInTheDocument();
    expect(screen.getByText('Comedy Night')).toBeInTheDocument();

    // Switch back to All and cancel Midnight Jazz Live
    await user.click(screen.getByRole('tab', { name: /all \(2\)/i }));
    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(bookingService.cancelBooking).toHaveBeenCalledWith('bk-1');
    });
    expect(bookingService.fetchMyBookings).toHaveBeenCalledTimes(2);
  });
});
