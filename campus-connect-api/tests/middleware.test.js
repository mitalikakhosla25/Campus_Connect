
import { describe, it, expect, vi } from 'vitest';
import { requireRole } from '../middleware/auth.js';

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

// Helper function to test access
function checkAccess(user) {
  const res = fakeRes();
  const next = vi.fn();

  requireRole('admin')({ user }, res, next);

  return { res, next };
}

describe('requireRole middleware', () => {

  it('allows admin access', () => {
    const { next } = checkAccess({ id: 1, role: 'admin' });

    expect(next).toHaveBeenCalledOnce();
  });

  it('blocks students', () => {
    const { res, next } = checkAccess({ id: 2, role: 'student' });

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('blocks users without login', () => {
    const { res, next } = checkAccess(undefined);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

});
