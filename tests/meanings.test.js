import { describe, it, expect } from 'vitest';
import { cleanMeanings } from '../scripts/meanings.js';

describe('dictionary meanings', () => {
  it('removes regional pronunciation notes inside a gloss', () => {
    expect(cleanMeanings(['(joining two nouns) and; together with; with (Taiwan pr. [hàn])', '(math.) sum']))
      .toEqual(['(joining two nouns) and; together with; with', '(math.) sum']);
    expect(cleanMeanings(['(specifier) that; the; those (colloquial pr. [nèi])'])).toEqual(['(specifier) that; the; those']);
  });
  it('drops Taiwan/HK-only senses when Mainland ones exist', () => {
    expect(cleanMeanings(['to block', '(Tw) variant of 挡, gear', 'air conditioning (Tw)'])).toEqual(['to block']);
    expect(cleanMeanings(['to look; (Tw) to stare'])).toEqual(['to look']);
  });
  it('drops cross-references and surnames, keeps "used in" only as a last resort', () => {
    expect(cleanMeanings(['surname He', 'variant of 哪', 'also pr. [shuí]', 'who'])).toEqual(['who']);
    expect(cleanMeanings(['used in 咖啡'])).toEqual(['used in 咖啡']);
    expect(cleanMeanings(['surname Na'])).toEqual([]);
  });
  it('removes (PRC) and keeps at most 5 glosses', () => {
    expect(cleanMeanings(['(PRC) weight equal to 500 g'])).toEqual(['weight equal to 500 g']);
    expect(cleanMeanings(['a', 'b', 'c', 'd', 'e', 'f'])).toHaveLength(5);
  });
});
