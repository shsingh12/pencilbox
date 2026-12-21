// One landing page per big exam, so people searching “SSC signature size” land on a page made for it.
// Each page is the Exam Photo tool with that exam picked. Numbers come from exam-presets.ts (official sources listed there).
import type { Content } from './content';

export interface ExamPage { slug: string; exam: string; short: string; content: Content }

const privacy = 'Runs on your device. Your photo and signature are never uploaded.';
const check = 'Rules can change with each new notice. Check the size in your own notice before you submit; every number here can be edited.';

export const EXAM_PAGES: ExamPage[] = [
  {
    slug: 'ssc-photo-and-signature-resizer', exam: 'SSC', short: 'SSC Photo & Signature Resizer',
    content: {
      tagline: 'Resize your SSC signature to 10–20 KB at 6 × 2 cm, ready to upload for CGL, CHSL, GD, MTS and other SSC forms.',
      privacy,
      steps: ['Sign in black ink on white paper and take a photo', 'Crop it to the signature', 'Download a JPG between 10 and 20 KB'],
      faq: [
        { q: 'What is the SSC signature size?', a: 'A JPEG of 10 to 20 KB, about 6 cm wide and 2 cm high. This page is already set to that.' },
        { q: 'What about the SSC photo?', a: 'SSC now takes your photo live with the camera while you fill the form, so there is no photo file to upload. Sit in good light against a plain background, with your face inside the marked area and no cap, mask or glasses.' },
        { q: 'Where do these numbers come from?', a: 'From the SSC Constable (GD) 2026 notice, paragraphs 8.4 to 8.7. Other SSC notices use the same signature rule. ' + check },
        { q: 'My signature is below 10 KB. What happens?', a: 'We add invisible padding inside the JPG so it reaches 10 KB. The signature itself doesn’t change.' },
      ],
    },
  },
  {
    slug: 'upsc-photo-and-signature-resizer', exam: 'UPSC', short: 'UPSC Photo & Signature Resizer',
    content: {
      tagline: 'Make your UPSC photo (20–200 KB) and three-signature image (20–100 KB) for CSE, NDA, CDS and other UPSC forms.',
      privacy,
      steps: ['Pick photo or signature', 'Add it and crop', 'Download a JPG inside UPSC’s KB limit'],
      faq: [
        { q: 'What is the UPSC photo size?', a: 'A JPG of 20 to 200 KB on a plain white background, with your face covering at least three-fourths of the photo. Save it as “photo”.' },
        { q: 'How do I make the UPSC signature?', a: 'Sign three times, one below the other, in black ink on plain white paper. Take one photo of all three and pick “Signature (3 times)” here. It comes out as a JPG of 20 to 100 KB, with each side between 350 and 500 pixels.' },
        { q: 'Is there a live photo too?', a: 'Yes. UPSC also takes a live photo during the form, so make sure the uploaded photo looks like you today.' },
        { q: 'Where do these numbers come from?', a: 'From UPSC’s “Instructions for Uploading the Photo & Signature” used with the 2026 notices. ' + check },
      ],
    },
  },
  {
    slug: 'neet-photo-and-signature-resizer', exam: 'NEET UG', short: 'NEET Photo & Signature Resizer',
    content: {
      tagline: 'Resize your NEET UG passport photo (10–200 KB) and signature (10–100 KB) for the NTA form.',
      privacy,
      steps: ['Pick photo or signature', 'Add it and crop', 'Download a JPG inside the NEET limit'],
      faq: [
        { q: 'What is the NEET photo size?', a: 'A JPG of 10 to 200 KB, colour or black and white, on a white background, with 80% of the photo showing your face, ears visible and no mask. It must be taken on or after 1 January of the exam year.' },
        { q: 'What is the NEET signature size?', a: 'A JPG of 10 to 100 KB, clearly readable. The 2026 bulletin raised it from the older 4–30 KB limit.' },
        { q: 'Do I upload the postcard-size photo?', a: 'No. Keep 4 to 6 printed 4 × 6 inch photos with a white background for the exam and counselling.' },
        { q: 'What about thumb impressions?', a: 'NEET also asks for scans of your left and right fingers and thumbs. The 2026 bulletin gives two different KB limits for these (10–200 KB and 50–300 KB), so check the portal. You can use Custom here and type the limit it shows.' },
        { q: 'Where do these numbers come from?', a: 'From the NEET (UG) 2026 Information Bulletin by NTA, chapter 3. ' + check },
      ],
    },
  },
  {
    slug: 'jee-main-photo-and-signature-resizer', exam: 'JEE Main', short: 'JEE Main Photo & Signature Resizer',
    content: {
      tagline: 'Resize your JEE Main photo (10–200 KB) and signature (10–100 KB) for the NTA application form.',
      privacy,
      steps: ['Pick photo or signature', 'Add it and crop', 'Download a JPG inside the JEE Main limit'],
      faq: [
        { q: 'What is the JEE Main photo size?', a: 'A colour JPG of 10 to 200 KB on a white background, with 80% of the photo showing your face, ears visible and no mask.' },
        { q: 'What is the JEE Main signature size?', a: 'A clear JPG of 10 to 100 KB.' },
        { q: 'Is there a live photo too?', a: 'Yes. The form also takes a live photo with your webcam, or with your phone through a QR code. Use a white background and good light.' },
        { q: 'Where do these numbers come from?', a: 'From the JEE (Main) 2027 Information Bulletin by NTA, page 8. ' + check },
      ],
    },
  },
  {
    slug: 'cuet-photo-and-signature-resizer', exam: 'CUET UG', short: 'CUET Photo & Signature Resizer',
    content: {
      tagline: 'Resize your CUET UG photo (10–200 KB) and signature (10–50 KB) for the NTA form.',
      privacy,
      steps: ['Pick photo or signature', 'Add it and crop', 'Download a JPG inside the CUET limit'],
      faq: [
        { q: 'What is the CUET photo size?', a: 'A colour JPG of 10 to 200 KB on a white background, with 80% of the photo showing your face, ears visible and no mask.' },
        { q: 'What is the CUET signature size?', a: 'A clear JPG of 10 to 50 KB.' },
        { q: 'Is there a live photo too?', a: 'Yes. CUET also takes a live photo while you fill the form.' },
        { q: 'Where do these numbers come from?', a: 'From the CUET (UG) 2026 Information Bulletin by NTA, page 9. ' + check },
      ],
    },
  },
];
