import { describe, it, expect } from 'vitest';
import { ownKeyboard, applyKey } from '../src/lib/keyboard.js';

describe('keyboard choice', () => {
  it('auto → own keyboard only in the installed app on a touch screen', () => {
    expect(ownKeyboard('auto', { standalone: true, touch: true })).toBe(true);
    expect(ownKeyboard('auto', { standalone: false, touch: true })).toBe(false);
    expect(ownKeyboard('auto', { standalone: true, touch: false })).toBe(false);
    expect(ownKeyboard('mandarin', { standalone: false, touch: false })).toBe(true);
    expect(ownKeyboard('system', { standalone: true, touch: true })).toBe(false);
  });
});

describe('keys', () => {
  it('types, breaks syllables and deletes (also after an automatic space)', () => {
    expect(applyKey('mi', 'f')).toBe('mif');
    expect(applyKey("xi", 'apos')).toBe("xi'");
    expect(applyKey('mǐ fàn ', 'back')).toBe('mǐ fà');
    expect(applyKey('', 'space')).toBe('');
    expect(applyKey('ni ', 'space')).toBe('ni ');
  });
});
