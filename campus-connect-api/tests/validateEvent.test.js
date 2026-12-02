import { describe, it, expect, vi } from 'vitest';
import validateEvent from '../middleware/validateEvent.js';

// Fake Express response
function fakeRes() {
  const res = {
    status: vi.fn(),
    json: vi.fn()
  };

  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);

  return res;
}

// Valid event data
const validBody = {
  title: 'Quiz Night',
  club: 'Coding Club',
  category: 'Tech',
  date: '2026-12-30',
  seats: 40
};

// Helper to test invalid data
function testInvalid(body) {
  const res = fakeRes();
  const next = vi.fn();

  validateEvent({ body }, res, next);

  expect(res.status).toHaveBeenCalledWith(400);
  expect(next).not.toHaveBeenCalled();
}

describe('validateEvent middleware', () => {

  it('accepts valid event data', () => {
    const res = fakeRes();
    const next = vi.fn();

    validateEvent({ body: validBody }, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects negative seats', () => {
    testInvalid({ ...validBody, seats: -5 });
  });

  it('rejects zero seats', () => {
    testInvalid({ ...validBody, seats: 0 });
  });

  it('rejects invalid category', () => {
    testInvalid({ ...validBody, category: 'Music' });
  });

  it('rejects empty title', () => {
    testInvalid({ ...validBody, title: ' ' });
  });

  it('rejects incorrect date format', () => {
    testInvalid({ ...validBody, date: '30-12-2026' });
  });

  it('rejects missing body', () => {
    testInvalid(undefined);
  });

});
