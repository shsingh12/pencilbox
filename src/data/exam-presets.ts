// Photo and signature rules for exam forms.
// Checked against the official documents on 21 Dec 2026:
//   JEE Main 2027 Information Bulletin (NTA, 24 Oct 2026), p. 8
//   CUET UG 2026 Information Bulletin (NTA), p. 9
//   NEET UG 2026 Information Bulletin (NTA), ch. 3 §2, p. 16
//   SSC Constable (GD) 2026 notice (1 Dec 2025), paras 8.4–8.7: photo is captured live, only the signature is uploaded
//   UPSC: “Instructions for Uploading the Photo & Signature” on upsconline (as quoted by several sites; the portal itself
//   could not be opened from here)
// Bank, RRB, GATE, CTET and CAT still follow 2025–26 notices as reported by coaching sites that quote them.
// Where a notice gives only KB limits, the pixel size is a safe default (3.5 × 4.5 cm at 300 DPI → 413 × 531 px).
// Rules change every cycle: the tool always tells people to check their own notice, and every field stays editable.
export interface Preset { id: string; exam: string; doc: string; w: number; h: number; min: number; max: number; tip: string }

export const PRESETS: Preset[] = [
  { id: 'ssc-sign', exam: 'SSC', doc: 'Signature', w: 708, h: 236, min: 10, max: 20, tip: 'About 6 × 2 cm, black ink on white paper. SSC takes your photo live with the camera on the form, so you only upload the signature.' },
  { id: 'upsc-photo', exam: 'UPSC', doc: 'Photo', w: 450, h: 580, min: 20, max: 200, tip: 'Plain white background, face covering at least three-fourths of the photo. Save the file as “photo”.' },
  { id: 'upsc-sign', exam: 'UPSC', doc: 'Signature (3 times)', w: 450, h: 450, min: 20, max: 100, tip: 'Sign three times, one below the other, in black ink on plain white paper, and photograph them together. Each side 350 to 500 pixels. Save the file as “signature”.' },
  { id: 'neet-photo', exam: 'NEET UG', doc: 'Passport photo', w: 413, h: 531, min: 10, max: 200, tip: 'White background, 80% face visible including ears, no mask. Taken on or after 1 January of the exam year.' },
  { id: 'neet-sign', exam: 'NEET UG', doc: 'Signature', w: 413, h: 177, min: 10, max: 100, tip: 'Sign clearly on white paper. The bulletin gives no fixed size, so we use about 3.5 × 1.5 cm.' },
  { id: 'jee-photo', exam: 'JEE Main', doc: 'Photo', w: 413, h: 531, min: 10, max: 200, tip: 'Colour photo, white background, 80% face visible including ears, no mask. The form also takes a live photo with your webcam or phone.' },
  { id: 'jee-sign', exam: 'JEE Main', doc: 'Signature', w: 413, h: 177, min: 10, max: 100, tip: 'Sign clearly on white paper. The bulletin gives no fixed size, so we use about 3.5 × 1.5 cm.' },
  { id: 'cuet-photo', exam: 'CUET UG', doc: 'Photo', w: 413, h: 531, min: 10, max: 200, tip: 'Colour photo, white background, 80% face visible including ears, no mask. The form also takes a live photo.' },
  { id: 'cuet-sign', exam: 'CUET UG', doc: 'Signature', w: 413, h: 177, min: 10, max: 50, tip: 'Sign clearly on white paper. The bulletin gives no fixed size, so we use about 3.5 × 1.5 cm.' },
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
