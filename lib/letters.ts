// Letters as a person counts them. An emoji can be several of a computer's letters, and half of one is a broken box.

const each = new Intl.Segmenter('en', { granularity: 'grapheme' });

export const letters = (text: string): string[] => Array.from(each.segment(text), (s) => s.segment);
