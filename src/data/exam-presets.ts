// Photo and signature rules from 2026 exam notices, as reported by several coaching sites that quote them.
// Rules change every cycle: the tool always tells people to check their own notice, and every field stays editable.
// w, h: output pixels. Physical sizes are converted at 300 DPI (3.5 × 4.5 cm → 413 × 531 px).
export interface Preset { id: string; exam: string; doc: string; w: number; h: number; min: number; max: number; tip: string }

export const PRESETS: Preset[] = [
  { id: 'ssc-photo', exam: 'SSC (GD, MTS, CPO)', doc: 'Photo', w: 413, h: 531, min: 20, max: 50, tip: '3.5 × 4.5 cm, plain white background, taken in the last 3 months. CGL, CHSL and JE take a live photo instead.' },
  { id: 'ssc-sign', exam: 'SSC (all exams)', doc: 'Signature', w: 472, h: 236, min: 10, max: 20, tip: 'Black ink on white paper, about 4 × 2 cm. Some notices ask for 6 × 2 cm: change the size if yours does.' },
  { id: 'upsc-photo', exam: 'UPSC', doc: 'Photo', w: 450, h: 580, min: 20, max: 200, tip: 'Face covers about 3/4 of the photo. Sides must be 350 to 1000 pixels.' },
  { id: 'upsc-sign', exam: 'UPSC', doc: 'Signature (3 times)', w: 450, h: 450, min: 20, max: 100, tip: 'Sign three times, one below the other, in black ink on white paper, and photograph them together. Sides 350 to 500 pixels.' },
  { id: 'neet-photo', exam: 'NEET UG', doc: 'Passport photo', w: 413, h: 531, min: 10, max: 200, tip: 'White background, face covering about 80% with ears visible.' },
  { id: 'neet-post', exam: 'NEET UG', doc: 'Postcard photo (4 × 6 in)', w: 600, h: 900, min: 10, max: 200, tip: 'Same photo as the passport one. Your name and the date must be printed below the photo.' },
  { id: 'neet-sign', exam: 'NEET UG', doc: 'Signature', w: 413, h: 177, min: 4, max: 30, tip: 'Running handwriting in black ink on white paper. No capital letters.' },
  { id: 'jee-photo', exam: 'JEE Main', doc: 'Photo', w: 413, h: 531, min: 10, max: 200, tip: '3.5 × 4.5 cm, white background preferred.' },
  { id: 'jee-sign', exam: 'JEE Main', doc: 'Signature', w: 413, h: 177, min: 10, max: 100, tip: 'About 3.5 × 1.5 cm, black ink on white paper.' },
];
