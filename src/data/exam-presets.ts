// Photo and signature rules from 2025–26 exam notices, as reported by several coaching sites that quote them
// (GATE from the IIT Guwahati page; bank exams from IBPS notices; RRB from CEN 06/2026 coverage).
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
  { id: 'cuet-photo', exam: 'CUET UG', doc: 'Photo', w: 413, h: 531, min: 10, max: 200, tip: 'White background, face covering about 80% with ears visible, no mask.' },
  { id: 'cuet-sign', exam: 'CUET UG', doc: 'Signature', w: 413, h: 177, min: 10, max: 50, tip: 'Black ink on white paper, running handwriting.' },
  { id: 'bank-photo', exam: 'Bank exams (IBPS, SBI)', doc: 'Photo', w: 200, h: 230, min: 20, max: 50, tip: 'Recent colour photo on a light background. Same rules for IBPS PO, Clerk and RRB.' },
  { id: 'bank-sign', exam: 'Bank exams (IBPS, SBI)', doc: 'Signature', w: 140, h: 60, min: 10, max: 20, tip: 'Running handwriting in black ink on white paper. Signatures in capital letters are rejected.' },
  { id: 'bank-thumb', exam: 'Bank exams (IBPS, SBI)', doc: 'Left thumb impression', w: 240, h: 240, min: 20, max: 50, tip: 'Left thumb in black or blue ink on white paper, about 3 × 3 cm.' },
  { id: 'bank-decl', exam: 'Bank exams (IBPS, SBI)', doc: 'Handwritten declaration', w: 800, h: 400, min: 50, max: 100, tip: 'Copy the declaration from the notice by hand, in English, in black ink on white paper. Don’t write it all in capital letters.' },
  { id: 'rrb-sign', exam: 'Railways (RRB)', doc: 'Signature', w: 560, h: 240, min: 30, max: 49, tip: 'For NTPC, ALP and Group D. Black ink on white paper, at least 140 × 60 px. The photo is taken live on the form, so you only upload the signature.' },
  { id: 'gate-photo', exam: 'GATE', doc: 'Photo', w: 413, h: 531, min: 5, max: 600, tip: 'Colour photo on a white or light background. Sides 200 × 260 to 530 × 690 px.' },
  { id: 'gate-sign', exam: 'GATE', doc: 'Signature', w: 540, h: 180, min: 3, max: 300, tip: 'Black or dark blue ink. Sides 250 × 80 to 580 × 180 px, about 3 times as wide as tall.' },
  { id: 'ctet-photo', exam: 'CTET', doc: 'Photo', w: 413, h: 531, min: 10, max: 100, tip: '3.5 × 4.5 cm on a white or light background, taken in the last 3 months.' },
  { id: 'ctet-sign', exam: 'CTET', doc: 'Signature', w: 413, h: 177, min: 3, max: 30, tip: 'About 3.5 × 1.5 cm, black ink on white paper.' },
  { id: 'cat-photo', exam: 'CAT', doc: 'Photo', w: 354, h: 531, min: 10, max: 80, tip: '30 × 45 mm colour passport photo.' },
  { id: 'cat-sign', exam: 'CAT', doc: 'Signature', w: 945, h: 413, min: 10, max: 80, tip: 'About 80 × 35 mm, black ink on white paper.' },
];
