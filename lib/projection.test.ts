import { describe, expect, it } from 'vitest';
import {
  buildProjectionUrl,
  clearProjectionClosed,
  isProjectionMarkedClosed,
  isProjectionWindow,
  markProjectionClosed,
  pickExternalScreen,
  projectionWindowFeatures,
  type ProjectionScreenInfo,
} from './projection.ts';

const screen = (overrides: Partial<ProjectionScreenInfo> = {}): ProjectionScreenInfo => ({
  availLeft: 0,
  availTop: 0,
  availWidth: 1920,
  availHeight: 1040,
  isPrimary: true,
  ...overrides,
});

describe('isProjectionWindow', () => {
  it('detects the projection query parameter', () => {
    expect(isProjectionWindow('?projection=1')).toBe(true);
    expect(isProjectionWindow('?foo=bar&projection=1')).toBe(true);
    expect(isProjectionWindow('?projection=0')).toBe(false);
    expect(isProjectionWindow('')).toBe(false);
  });
});

describe('buildProjectionUrl', () => {
  it('adds the projection flag and keeps other parameters', () => {
    expect(buildProjectionUrl('https://example.com/?foo=1#timer')).toBe(
      'https://example.com/?foo=1&projection=1',
    );
  });

  it('replaces an existing projection flag', () => {
    expect(buildProjectionUrl('https://example.com/?projection=0')).toBe(
      'https://example.com/?projection=1',
    );
  });
});

describe('projectionWindowFeatures', () => {
  it('rounds the requested popup size', () => {
    expect(projectionWindowFeatures(1280.4, 720.6)).toBe('popup=yes,width=1280,height=721');
  });
});

describe('pickExternalScreen', () => {
  it('returns null when only the primary screen is available', () => {
    expect(pickExternalScreen([screen()])).toBeNull();
  });

  it('picks the first non-primary screen', () => {
    const projector = screen({ availLeft: 1920, availWidth: 1280, isPrimary: false });
    const secondProjector = screen({ availLeft: 3200, isPrimary: false });

    expect(pickExternalScreen([screen(), projector, secondProjector])).toBe(projector);
  });

  it('handles an empty screen list', () => {
    expect(pickExternalScreen([])).toBeNull();
  });
});

describe('projection closed marker', () => {
  it('remembers a closed projection until it is opened again', () => {
    clearProjectionClosed();
    expect(isProjectionMarkedClosed()).toBe(false);

    markProjectionClosed();
    expect(isProjectionMarkedClosed()).toBe(true);

    clearProjectionClosed();
    expect(isProjectionMarkedClosed()).toBe(false);
  });
});
