jest.mock('../src/models/event.model', () => ({
  __esModule: true,
  EventModel: {
    updateOne: jest.fn(),
  },
}));

import { EventModel } from '../src/models/event.model';
import { buildSampleUpcomingEvents, seedUpcomingEvents } from '../src/seeds/event.seed';

const mockedEventModel = EventModel as unknown as {
  updateOne: jest.Mock;
};

describe('Event Seed Script (seedUpcomingEvents)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('builds 5 future sample events with unique codes and valid seat counts', () => {
    const events = buildSampleUpcomingEvents();
    expect(events).toHaveLength(5);

    const codes = new Set(events.map((e) => e.eventCode));
    expect(codes.size).toBe(5);

    for (const ev of events) {
      expect(ev.dateTime.getTime()).toBeGreaterThan(Date.now());
      expect(ev.availableSeats).toBeLessThanOrEqual(ev.totalSeats);
      expect(ev.availableSeats).toBeGreaterThan(0);
    }
  });

  it('upserts sample events idempotently and tracks inserted vs skipped counts', async () => {
    mockedEventModel.updateOne
      .mockResolvedValueOnce({ upsertedCount: 1 })
      .mockResolvedValueOnce({ upsertedCount: 1 })
      .mockResolvedValueOnce({ upsertedCount: 0 })
      .mockResolvedValueOnce({ upsertedCount: 0 })
      .mockResolvedValueOnce({ upsertedCount: 1 });

    const summary = await seedUpcomingEvents();

    expect(mockedEventModel.updateOne).toHaveBeenCalledTimes(5);
    expect(summary).toEqual({ inserted: 3, skipped: 2 });
  });
});
