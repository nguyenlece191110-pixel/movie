import { describe, expect, it } from 'vitest';
import { clampSeekTime, formatTime } from './playerTime';

describe('formatTime', () => {
  it('formats minutes and seconds cleanly', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(3661)).toBe('1:01:01');
  });

  it('handles invalid inputs safely', () => {
    expect(formatTime(-10)).toBe('0:00');
    expect(formatTime(NaN)).toBe('0:00');
  });
});

describe('clampSeekTime', () => {
  it('clamps target within [0, duration]', () => {
    expect(clampSeekTime(-5, 120)).toBe(0);
    expect(clampSeekTime(45, 120)).toBe(45);
    expect(clampSeekTime(150, 120)).toBe(120);
  });
});
