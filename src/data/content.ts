import type { Tool, ToolType } from './site';

export interface Content {
  tagline: string;
  privacy: string;
  steps: [string, string, string];
  faq: { q: string; a: string }[];
}

/** Hand-written copy for tools that are live. */
export const CONTENT: Record<string, Content> = {
  'exam-form-photo-and-signature-resizer': {
    tagline: 'Resize your photo and signature to the exact size and KB your exam form asks for.',
    privacy: 'Runs on your device. Your photo is never uploaded.',
    steps: ['Pick your exam and what you’re uploading', 'Add your photo and crop it', 'Download a JPG inside the KB limit'],
    faq: [
      { q: 'Which exams are covered?', a: 'SSC, UPSC, NEET UG, JEE Main, CUET UG, bank exams (IBPS, SBI), railways (RRB), GATE, CTET and CAT, using sizes from their latest notices. Pick Custom and type the numbers for any other form.' },
      { q: 'Are these sizes official?', a: 'SSC, UPSC, NEET, JEE Main and CUET are checked against their latest official notices and bulletins. Bank, railway, GATE, CTET and CAT follow their 2025–26 notices as reported by coaching sites. Rules change every year, so always check your exam’s current notice. Every number is editable.' },
      { q: 'My file is below the minimum KB. What happens?', a: 'We add invisible padding inside the JPG so it reaches the minimum. The picture doesn’t change.' },
      { q: 'What does “Clean up signature” do?', a: 'It turns grey paper white and makes the ink darker, which helps a phone photo of a signature look like a scan.' },
    ],
  },
  'compress-image-to-exact-kb': {
    tagline: 'Shrink any photo to under 20, 50, 100 or 200 KB for forms and portals.',
    privacy: 'Runs on your device. Your image is never uploaded.',
    steps: ['Add your image', 'Pick a KB limit', 'Download the smaller JPG'],
    faq: [
      { q: 'Will it look worse?', a: 'We use the best quality that fits your limit. If quality alone isn’t enough, we also reduce the pixel size a little, unless you tick “Keep the same width and height”.' },
      { q: 'Does it work with PNG?', a: 'Yes. You get a JPG back, since that’s what almost every form accepts and it’s much smaller.' },
      { q: 'Can I set a minimum size too?', a: 'Yes. Some portals reject files that are too small, so you can type a minimum.' },
    ],
  },
  'compress-pdf-to-exact-size': {
    tagline: 'Get your PDF under 100 KB, 200 KB, 1 MB or any limit a portal sets.',
    privacy: 'Runs on your device. Your PDF is never uploaded.',
    steps: ['Add your PDF', 'Pick the size limit', 'Download a PDF under that limit'],
    faq: [
      { q: 'Will my text stay selectable?', a: 'If a light squeeze is enough, yes. For bigger savings, pages are turned into images, and we tell you when that happens.' },
      { q: 'What if it can’t reach my limit?', a: 'We say so instead of giving you an unreadable file. Split the PDF into parts, or ask the portal if a bigger file is allowed.' },
      { q: 'Is there a page limit?', a: 'No fixed limit, but big PDFs take longer, especially on older phones, because we try several quality levels on your device.' },
    ],
  },
  'passport-photo-maker': {
    tagline: 'Turn any photo into a passport photo with a white background, plus a print-ready sheet.',
    privacy: 'Runs on your device. Your photo is never uploaded.',
    steps: ['Pick “Any photo” or “Passport photo ready”', 'Add your photo; adjust if needed', 'Download one photo or a print sheet'],
    faq: [
      { q: 'What size is an Indian passport photo?', a: '3.5 × 4.5 cm with a plain light background. We also have 2 × 2 inch (US visa) and stamp size.' },
      { q: 'How many photos fit on a sheet?', a: 'A 4 × 6 inch print holds 6 passport photos; an A4 page holds 25. Print at actual size, not “fit to page”.' },
      { q: 'Can it change my background to white?', a: 'Yes. It finds you in the photo and puts you on plain white, right on your phone or laptop. Hair edges can look soft, so check the preview. A photo against a plain light wall still gives the cleanest result.' },
      { q: 'Will it be accepted?', a: 'It follows the standard size and face position, but the office decides. Use a recent photo with even light, no shadows and a neutral expression.' },
    ],
  },
  'ctc-to-in-hand-salary': {
    tagline: 'See how much of your CTC actually reaches your bank account every month.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your CTC', 'Adjust basic %, PF and variable pay', 'See your monthly in-hand salary'],
    faq: [
      { q: 'Why is in-hand so much lower than CTC?', a: 'CTC includes your employer’s PF, gratuity and variable pay. Your own PF, professional tax and income tax are then taken from your salary.' },
      { q: 'What basic % should I use?', a: 'Check your offer letter. Many companies set basic at 40–50% of fixed pay.' },
      { q: 'Which tax regime does it use?', a: 'The new regime, which is the default. Use the Income Tax Calculator to compare it with the old regime.' },
    ],
  },
  'income-tax-calculator': {
    tagline: 'Compare old and new regime tax for FY 2026-27 and see which saves you more.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your yearly income', 'Add deductions if you claim them', 'See both regimes side by side'],
    faq: [
      { q: 'Did Budget 2026 change the slabs?', a: 'No. For FY 2026-27, both regimes keep last year’s slabs. Under the new regime, income up to ₹12 lakh is tax-free after the rebate, or ₹12.75 lakh for salaried people with the ₹75,000 standard deduction.' },
      { q: 'Which regime should I pick?', a: 'Whichever costs less for you: the calculator shows both. The old regime usually wins only if you claim large deductions like 80C, HRA and home-loan interest.' },
      { q: 'Does it include surcharge and cess?', a: 'Yes: 4% cess for everyone, and surcharge above ₹50 lakh, with marginal relief.' },
      { q: 'Is this my final tax?', a: 'It’s an estimate for planning. Capital gains, special-rate income and some exemptions aren’t covered. Check with a CA for your return.' },
    ],
  },
  'cgpa-sgpa-calculator': {
    tagline: 'Work out your SGPA and CGPA in seconds, credit by credit.',
    privacy: 'Runs on your device. Your grades are saved only in this browser.',
    steps: ['Add subjects with credits and grades', 'See your SGPA update live', 'Switch to CGPA and add each semester'],
    faq: [
      { q: 'What’s the difference between SGPA and CGPA?', a: 'SGPA is for one semester. CGPA is the credit-weighted average of all your semesters so far.' },
      { q: 'How do I convert CGPA to percentage?', a: 'It depends on your university. Many use CGPA × 9.5; AICTE uses (CGPA − 0.75) × 10. We show both. Use the one printed on your marksheet.' },
      { q: 'My university gives different grade points.', a: 'Choose “Enter points” in the grade box and type the points from your grade card.' },
      { q: 'Does an F count?', a: 'Yes. An F is 0 points and its credits still count, which is how most universities calculate it.' },
    ],
  },
  'compress-pdf': {
    tagline: 'Make PDFs smaller for email, forms and upload portals.',
    privacy: 'Runs on your device. Your PDF is never uploaded.',
    steps: ['Add your PDF', 'Pick Light, Recommended or Strong', 'Download the smaller file'],
    faq: [
      { q: 'Why does Recommended turn pages into images?', a: 'Re-drawing each page as a lighter image is what makes big scans and photo-heavy PDFs much smaller. The catch: you can’t select text afterwards. Use Light to keep text selectable.' },
      { q: 'I need it under a fixed size, like 200 KB.', a: 'Try Strong first. A tool that hits an exact size for exam and job portals is on its way.' },
      { q: 'What if the file doesn’t get smaller?', a: 'We never hand you a bigger file. If your PDF is already tight, we tell you to keep the original.' },
      { q: 'Is there a size limit?', a: 'No fixed limit, but very large PDFs (100+ pages) can be slow on older phones because everything runs on your device.' },
    ],
  },
  'resume-ats-checker': {
    tagline: 'Paste your resume to get an ATS readiness score with clear fixes, and see which key words a job post wants that your resume is missing.',
    privacy: 'Runs on your device. Your resume is never uploaded or saved.',
    steps: ['Copy the text from your resume and paste it', 'See your score and what to fix', 'Paste a job description to find missing key words'],
    faq: [
      { q: 'Is this an official ATS score?', a: 'No, and no site can give one: every company’s ATS software (Workday, Naukri, Lever and others) reads resumes its own way. This score checks the things most of them, and most recruiters, agree on: contact details, standard headings, short points that start with an action word, numbers, dates, length and a simple layout.' },
      { q: 'How is the score worked out?', a: 'There are 13 checks, each with a weight: contact details 12, standard sections 12, action words 10, numbers 10, summary 8, number of points 8, point length 8, dates 8, overall length 8, one-column layout 8, skills 6, personal details 6, and not using “I” 4. A pass earns full points, a warning half, a fail none. Checks that can’t be judged, like layout from pasted text, are left out.' },
      { q: 'How does the job description match work?', a: 'We pick up to 20 key words from the job post: known skills and tools first, then words and phrases the post repeats. Then we check which of them appear in your resume. Add only the ones you really have.' },
      { q: 'Why is nothing selected when I try to copy my PDF?', a: 'Your PDF is an image (often from Canva or a scan). ATS software can’t read images either, so rebuild it in our Resume Builder, which makes text-based PDFs.' },
      { q: 'Can I check while I build?', a: 'Yes. The Resume Builder shows the same score under the preview and updates it as you type.' },
    ],
  },
  'resume-builder': {
    tagline: 'Pick from 4 formats, fill once and download a clean PDF that recruiters and job portals can read.',
    privacy: 'Runs on your device. Your details are saved only in this browser.',
    steps: ['Fill in your details', 'Watch the live preview', 'Download your resume as a PDF'],
    faq: [
      { q: 'What does ATS-friendly mean?', a: 'Many companies scan resumes with software first. A plain one-column layout with standard headings and real text (not images) is read correctly by that software.' },
      { q: 'Is my resume saved?', a: 'Yes, in this browser on this device. Clearing your browser data or using another device starts fresh.' },
      { q: 'Can I write in Hindi?', a: 'Yes. Hindi and other Devanagari text comes out correctly in the PDF.' },
      { q: 'Does it show an ATS score?', a: 'Yes. Under the preview you get an ATS readiness score with what to fix, and you can paste a job description to see which key words are missing.' },
      { q: 'Should I add a photo?', a: 'Most private-sector jobs in India don’t need one. Add one only if the job post asks for it.' },
    ],
  },
  'pomodoro-timer': {
    tagline: 'Study in focused 25-minute rounds with short breaks in between.',
    privacy: 'Runs on your device. Nothing is sent anywhere.',
    steps: ['Press Start and focus for 25 minutes', 'Take a 5-minute break when it chimes', 'After 4 rounds, take a longer break'],
    faq: [
      { q: 'What is the Pomodoro technique?', a: 'Work in short focused rounds (usually 25 minutes), then take a short break. After four rounds, take a longer break. It makes long study days easier to keep up.' },
      { q: 'Will it ring if I switch tabs?', a: 'Yes, as long as this tab stays open. The time also shows in the tab’s title.' },
      { q: 'Can I change the times?', a: 'Yes. Open “Change times” under the timer. Your settings are remembered on this device.' },
    ],
  },
  'ipc-to-bns-section-mapper': {
    tagline: 'Find the BNS section for any IPC section, and the other way round.',
    privacy: 'Runs on your device. Nothing you search is sent anywhere.',
    steps: ['Type an IPC section or an offence', 'See the matching BNS section', 'Copy it for your notes or draft'],
    faq: [
      { q: 'When did BNS replace IPC?', a: 'The Bharatiya Nyaya Sanhita, 2023 came into force on 1 July 2024. Offences committed before that date are still dealt with under the IPC.' },
      { q: 'Why is there no BNS section for 124A or 377?', a: 'They were not carried over. Sedition (124A) has no direct match; the nearest new offence is BNS 152. Section 377 has no counterpart in BNS.' },
      { q: 'Does it cover every section?', a: 'Yes. All 575 IPC sections (including lettered ones like 498A and 304B) and all 358 BNS sections, with sub-sections. Sections that were dropped, repealed earlier, or are new in BNS are marked.' },
      { q: 'Where is this data from?', a: 'The official NCRB Sankalan correspondence table, checked against the UP Police comparative table and a second open dataset. For court work, always confirm with the official Gazette.' },
      { q: 'What about CrPC and the Evidence Act?', a: 'CrPC → BNSS and Evidence Act → BSA lookups are coming next.' },
    ],
  },
  'merge-pdf': {
    tagline: 'Join PDFs into one file, in the order you want.',
    privacy: 'Runs on your device. Your PDFs are never uploaded.',
    steps: ['Add two or more PDFs', 'Use the arrows to set the order', 'Merge and download one PDF'],
    faq: [
      { q: 'Is there a limit on files?', a: 'No fixed limit. Very large files (over 200 MB in total) can be slow on older phones, since everything runs on your device.' },
      { q: 'Are my files uploaded?', a: 'No. Merging happens inside your browser. Close the tab and the files are gone.' },
      { q: 'Can I merge a password-protected PDF?', a: 'Not yet. Unlock it first, then merge.' },
      { q: 'Will the quality drop?', a: 'No. Pages are copied as they are, not re-compressed.' },
    ],
  },
  'attendance-calculator-75-rule': {
    tagline: 'See how many classes you can skip, or must attend, to stay at 75%.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter classes held and classes attended', 'Set your college’s minimum (75% by default)', 'See how many you can skip or must attend'],
    faq: [
      { q: 'How is it calculated?', a: 'Attendance % = attended ÷ held × 100. To find classes you must attend, we assume you attend every class from now on until you reach the target.' },
      { q: 'My college counts labs separately. What do I do?', a: 'Run it twice: once for theory, once for labs.' },
      { q: 'Does it count medical leave?', a: 'No. If your college adds approved leave back, add those days to “attended” first.' },
    ],
  },
  'word-counter': {
    tagline: 'Count words, characters, sentences and reading time as you type.',
    privacy: 'Runs on your device. Your text is never uploaded.',
    steps: ['Type or paste your text', 'Counts update as you type', 'Copy or clear when done'],
    faq: [
      { q: 'Does it work for Hindi and other Indian languages?', a: 'Yes. Words are counted by spaces, so Devanagari and other scripts work.' },
      { q: 'How is reading time worked out?', a: 'At 200 words a minute for reading and 130 for speaking aloud.' },
      { q: 'Do characters include spaces?', a: 'We show both: with spaces and without.' },
    ],
  },
  'images-to-pdf': {
    tagline: 'Turn photos and scans into one neat PDF, in the order you want.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add your photos', 'Put them in order', 'Download the PDF'],
    faq: [
      { q: 'How many photos can I add?', a: 'Around 50 works on most phones. For more, make two PDFs and merge them.' },
      { q: 'Why is my PDF smaller than the photos?', a: '“Smaller” shrinks big photos so the PDF is easy to email or upload. Pick “Best quality” to keep full detail.' },
      { q: 'Can I add iPhone HEIC photos?', a: 'Not yet. Share them as JPG, or set Camera › Formats to “Most Compatible”.' },
    ],
  },
  'image-to-pdf-from-phone-gallery': {
    tagline: 'Pick many photos from your gallery at once and get one PDF.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Select photos from your gallery', 'Put them in order', 'Download the PDF'],
    faq: [
      { q: 'How do I pick many photos at once?', a: 'Tap “Add photos or scans”, then tap each photo in your gallery before you press Done.' },
      { q: 'Will the order be right?', a: 'Pages follow the order you added them. Use the arrows under each photo to move it.' },
      { q: 'Can I add iPhone HEIC photos?', a: 'Not yet. Share them as JPG, or set Camera › Formats to “Most Compatible”.' },
    ],
  },
  'pdf-to-images': {
    tagline: 'Save every page of a PDF as a JPG or PNG picture.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a PDF', 'Pick format, quality and pages', 'Download one image or a zip'],
    faq: [
      { q: 'Which quality should I pick?', a: '150 DPI is sharp on phones and laptops. Pick 300 DPI if you will print the pages.' },
      { q: 'Why did I get a zip file?', a: 'When you convert more than one page, all images come in one zip so you download once.' },
      { q: 'Can I convert just one page?', a: 'Yes. Type its number in Pages, for example 3.' },
    ],
  },
  'split-pdf': {
    tagline: 'Pull out the pages you need, or break a PDF into smaller files.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a PDF', 'Pick pages, or split every page', 'Download the new PDF or zip'],
    faq: [
      { q: 'How do I type the pages?', a: 'Use commas and dashes, like 1-3, 5, 8-10. “8-” means page 8 to the end.' },
      { q: 'Does it change the quality?', a: 'No. Pages are copied as they are, so text stays sharp and selectable.' },
      { q: 'What about locked PDFs?', a: 'A PDF that needs a password to open can’t be split here. Unlock it first.' },
    ],
  },
  'image-resizer': {
    tagline: 'Change an image’s size in pixels, by percentage or to a common size.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add an image', 'Pick the new size', 'Download the resized image'],
    faq: [
      { q: 'What if the new shape is different?', a: 'Pick “Crop to fill” to trim the edges, “Fit inside” to add white edges, or “Stretch”.' },
      { q: 'Need a file under a set KB?', a: 'Use Compress Image to exact KB. It sets the file size rather than the pixel size.' },
      { q: 'Can I make a small image bigger?', a: 'Yes, but it can’t add detail that isn’t there, so it may look soft.' },
    ],
  },
  'emi-calculator': {
    tagline: 'See your monthly EMI, total interest and year-by-year balance for any loan.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter the loan amount', 'Add interest rate and tenure', 'See EMI and the full schedule'],
    faq: [
      { q: 'How is EMI worked out?', a: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan, r the monthly rate and n the number of months.' },
      { q: 'Does it include processing fees?', a: 'No. Fees, insurance and GST on fees are extra. Ask your bank for the total cost.' },
      { q: 'What if my rate is floating?', a: 'The result assumes one rate for the whole loan. If the rate changes, your EMI or tenure changes too.' },
    ],
  },
  'gst-calculator': {
    tagline: 'Add GST to a price or take it out, with the CGST, SGST or IGST split.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter a price', 'Pick the GST rate', 'See the GST and the final price'],
    faq: [
      { q: 'What are the GST rates now?', a: 'Since 22 September 2025 the main rates are 5% and 18%, with 40% for luxury and sin goods. Some items are 0%, and gold is 3%.' },
      { q: 'CGST and SGST, or IGST?', a: 'Within the same state, GST is split half and half into CGST and SGST. A sale to another state charges the full rate as IGST.' },
      { q: 'How do I remove GST from a price?', a: 'Pick “Price already has GST”. The tool divides by (1 + rate), so ₹1,180 at 18% is ₹1,000 plus ₹180 GST.' },
    ],
  },
  'qr-code-generator': {
    tagline: 'Make a QR code for a link, text, Wi-Fi or phone number in seconds.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick what the QR opens', 'Type the link or details', 'Download PNG or SVG'],
    faq: [
      { q: 'Do these QR codes expire?', a: 'No. The link or text is inside the code itself, so it works as long as the link does. There’s no tracking.' },
      { q: 'How do I share my Wi-Fi?', a: 'Pick Wi-Fi, type the name and password. Guests scan it with their phone camera to join.' },
      { q: 'PNG or SVG?', a: 'PNG works everywhere. SVG stays sharp at any size, so it’s best for posters and banners.' },
    ],
  },
  'upi-payment-qr-generator': {
    tagline: 'Make a UPI QR from your UPI ID so anyone can pay you from any UPI app.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your UPI ID and name', 'Add an amount if you want', 'Download the QR or a print card'],
    faq: [
      { q: 'Is this safe?', a: 'The QR only holds your UPI ID, name and amount. Money goes straight from the payer’s app to your bank. Pencil Box never sees it.' },
      { q: 'Where do I find my UPI ID?', a: 'Open your UPI app and look in your profile. It looks like name@bank.' },
      { q: 'Should I add an amount?', a: 'Add one for a fixed fee, like a course or a bill. Leave it empty for a shop counter, so people type what they owe.' },
    ],
  },
  'rotate-pages': {
    tagline: 'Turn sideways or upside-down PDF pages the right way up.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a PDF', 'Tap pages to turn them', 'Save the fixed PDF'],
    faq: [
      { q: 'Can I turn just one page?', a: 'Yes. Tap a page to turn it right by 90°. Tap again to keep turning.' },
      { q: 'Does it change the quality?', a: 'No. Only the page direction changes. Text stays sharp and selectable.' },
      { q: 'What about locked PDFs?', a: 'Unlock it first with Unlock PDF, then rotate.' },
    ],
  },
  'unlock-pdf': {
    tagline: 'Remove the password from a PDF you can open, so you don’t type it every time.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add your locked PDF', 'Type its password', 'Download a copy with no password'],
    faq: [
      { q: 'Can it open a PDF without the password?', a: 'No. You need the password. This removes it so you don’t have to type it again.' },
      { q: 'What password do bank statements use?', a: 'Each bank sets its own, often part of your name plus your date of birth. Check the email the statement came with.' },
      { q: 'Is my password sent anywhere?', a: 'No. It’s used on your device to open the file, then forgotten.' },
    ],
  },
  'protect-pdf': {
    tagline: 'Lock a PDF with a password so only the right people can open it.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a PDF', 'Set a password', 'Download the locked PDF'],
    faq: [
      { q: 'How strong is the lock?', a: 'It uses AES-256, the same strength banks use for statements.' },
      { q: 'What if I forget the password?', a: 'Nobody can open the file, including us. Keep the password somewhere safe.' },
      { q: 'Can I stop printing and copying?', a: 'Yes. Tick “Also stop printing, copying and editing”. Most PDF apps respect this.' },
    ],
  },
  'percentage-calculator': {
    tagline: 'Work out percentages, marks, discounts and % change in one place.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick the question you have', 'Type the two numbers', 'See the answer instantly'],
    faq: [
      { q: 'How do I find my marks percentage?', a: 'Use “X is what % of Y”. For 432 out of 500, that’s 86.4%.' },
      { q: 'How is % increase worked out?', a: '(New − Old) ÷ Old × 100. From 40,000 to 46,000 is a 15% increase.' },
      { q: 'Why isn’t +10% then −10% the same number?', a: 'The second 10% is taken from a bigger number. 100 + 10% = 110, and 110 − 10% = 99.' },
    ],
  },
  'age-calculator': {
    tagline: 'Find your exact age in years, months and days on any date.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick your date of birth', 'Pick the “as on” date', 'See your exact age'],
    faq: [
      { q: 'What does “age as on” mean in exam forms?', a: 'It’s your age on a fixed cut-off date in the notice, not today. Set “Age as on” to that date.' },
      { q: 'What if I was born on 29 February?', a: 'In other years, your birthday is counted on 28 February.' },
      { q: 'Is my birth date saved?', a: 'No. It’s used on this page only and isn’t stored or sent anywhere.' },
    ],
  },
  'image-compressor': {
    tagline: 'Make photos smaller in KB while they still look sharp. Many at once.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add your images', 'Pick quality and max width', 'Download smaller images'],
    faq: [
      { q: 'How much smaller will they get?', a: 'Phone photos usually shrink by 70–90% at quality 75 and 1920 px wide, with little visible change.' },
      { q: 'Will it ever make a file bigger?', a: 'No. If a file can’t be made smaller, you get the original back.' },
      { q: 'Need an exact size like 50 KB?', a: 'Use Compress Image to exact KB. It hits a KB limit for forms and portals.' },
    ],
  },
  'image-converter': {
    tagline: 'Change images between JPG, PNG and WebP. Many at once.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add your images', 'Pick JPG, PNG or WebP', 'Download the converted images'],
    faq: [
      { q: 'Which format should I pick?', a: 'JPG for photos and forms, PNG for screenshots and logos with see-through parts, WebP for websites.' },
      { q: 'What happens to see-through parts in JPG?', a: 'JPG can’t be see-through, so those parts turn white.' },
      { q: 'Can it convert iPhone HEIC photos?', a: 'Not yet. Share them as JPG, or set Camera › Formats to “Most Compatible”.' },
    ],
  },
  'aadhaar-masking': {
    tagline: 'Hide the first 8 digits of your Aadhaar number before you share a copy for KYC, hostels or job forms.',
    privacy: 'Runs on your device. Your Aadhaar is never uploaded.',
    steps: ['Add an Aadhaar photo or e-Aadhaar PDF', 'Check the black box over the first 8 digits', 'Download the masked JPG or PDF'],
    faq: [
      { q: 'Is a masked Aadhaar valid?', a: 'UIDAI itself offers a masked Aadhaar that shows only the last 4 digits, and asks people to share that where the full number isn’t needed. Some offices still ask for the full number (for example for a bank account or SIM). If they insist, use the original.' },
      { q: 'Does it work with the e-Aadhaar PDF?', a: 'Yes. Type the PDF password (first 4 letters of your name in CAPITALS + birth year, like RAHU1998). The masked PDF you download has no password, so keep it safe.' },
      { q: 'It missed the number. What now?', a: 'Tap ✏️ Add a box and drag over the first 8 digits. Blurry, tilted or very dark photos are harder to read. The number is often printed 2–3 times on e-Aadhaar, so check every copy.' },
      { q: 'Can someone remove the black box later?', a: 'No. The file is rebuilt from the picture with the box painted in, so the hidden digits aren’t inside the file at all. This is safer than drawing a box in a PDF editor.' },
      { q: 'What about the QR code?', a: 'The QR code on newer Aadhaar shows only the last 4 digits of the number, but it holds your name, address and photo. If you don’t want to share those, cover it with ✏️ Add a box.' },
    ],
  },
  'image-cropper': {
    tagline: 'Crop a photo to any shape, from square posts to wide banners.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add an image', 'Pick a shape and frame it', 'Download the cropped image'],
    faq: [
      { q: 'Does cropping lower the quality?', a: 'No. The cropped part keeps its original pixels.' },
      { q: 'Can I pick my own shape?', a: 'Yes. Choose Custom and type the width and height parts, like 3 and 2.' },
      { q: 'Can I straighten a sideways photo?', a: 'Use Rotate to turn it in 90° steps, and Flip to mirror it.' },
    ],
  },
  'signature-maker': {
    tagline: 'Draw, type or photograph your signature and get a clean, see-through PNG.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Draw, type or add a photo', 'Pick blue or black ink', 'Download PNG or JPG'],
    faq: [
      { q: 'What is a see-through PNG?', a: 'The paper around your signature is removed, so it sits cleanly on any document.' },
      { q: 'Can I use a photo of my real signature?', a: 'Yes. Sign on plain white paper in good light and take a photo. We remove the paper.' },
      { q: 'Is my signature stored?', a: 'Only if you tick “Keep it on this device”. Then it stays in this browser for Sign PDF, and you can forget it anytime.' },
    ],
  },
  'sign-pdf': {
    tagline: 'Add your signature and the date to any PDF, right on your phone.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add the PDF', 'Make your signature', 'Tap where it goes and save'],
    faq: [
      { q: 'Is this a legal digital signature?', a: 'It adds a picture of your signature, like signing a printout. It isn’t a certified digital signature (DSC) or Aadhaar e-Sign.' },
      { q: 'Can I sign many pages?', a: 'Yes. Go to each page and tap to place your signature. You can move, resize or remove each one.' },
      { q: 'Can I add the date?', a: 'Tap “Add today’s date” and drag it into place.' },
    ],
  },
  'typing-speed-test': {
    tagline: 'Check your typing speed in words per minute, with accuracy.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick 1, 2 or 5 minutes', 'Type the text you see', 'See your speed and accuracy'],
    faq: [
      { q: 'How is speed worked out?', a: 'Every 5 correct characters count as one word. Speed is words per minute.' },
      { q: 'What speed do typing exams ask for?', a: 'It depends on the exam and language. Check your notice; many English tests ask for 30 to 40 words a minute.' },
      { q: 'Does it work on a phone?', a: 'Yes, but a laptop keyboard gives a truer speed for exams and jobs.' },
    ],
  },
  'document-scanner': {
    tagline: 'Turn phone photos of pages into clean, flat scans and a PDF.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Take a photo of the page', 'Drag the corners to the page edges', 'Add more pages, then download the PDF'],
    faq: [
      { q: 'Why drag the corners?', a: 'It tells the scanner where the page is, so it can straighten a tilted photo into a flat, rectangular page.' },
      { q: 'Which look should I pick?', a: '“Clean document” removes shadows and makes the paper white. “Black & white” is best for text-only pages and makes the smallest files.' },
      { q: 'How do I get a good scan?', a: 'Put the page on a dark table, use daylight, and hold the phone straight above it so your shadow doesn’t fall on the page.' },
    ],
  },
  'image-to-text': {
    tagline: 'Copy the text out of a photo, screenshot or scanned PDF. English and Hindi.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a photo, screenshot or scan', 'Pick English, Hindi or both', 'Copy or download the text'],
    faq: [
      { q: 'How accurate is it?', a: 'Very good on clear printed text. Blurry photos, small fonts and handwriting cause mistakes, so check names and numbers.' },
      { q: 'Does it read Hindi?', a: 'Yes, printed Hindi in Devanagari. Pick Hindi, or Both for pages that mix Hindi and English.' },
      { q: 'Why is the first run slow?', a: 'The reader (about 6 MB) downloads once. After that it starts much faster.' },
    ],
  },
  'pdf-to-word': {
    tagline: 'Turn a PDF into a Word file you can edit.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a PDF', 'We pull out the text and headings', 'Download the .docx'],
    faq: [
      { q: 'Will it look exactly like the PDF?', a: 'Text, headings, bold and paragraphs come across. Tables, columns, images and exact fonts may not, so plan a quick tidy-up.' },
      { q: 'My PDF is a scan. Will it work?', a: 'No: a scan is a picture with no text in it. Use Image to Text to read it first.' },
      { q: 'Can I open the file in Google Docs?', a: 'Yes. A .docx opens in Word, Google Docs and WPS Office.' },
    ],
  },
  'word-to-pdf': {
    tagline: 'Turn a Word file into a PDF that looks the same on every phone and laptop.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a .docx file', 'Check the preview', 'Download the PDF'],
    faq: [
      { q: 'Will the layout stay the same?', a: 'Most letters, resumes and assignments convert well. Complex layouts, unusual fonts and charts may shift, so check the preview.' },
      { q: 'Can I select text in the PDF?', a: 'Not yet: pages are saved as images. If you need selectable text, use “Save as PDF” in Word or Google Docs.' },
      { q: 'What about old .doc files?', a: 'Open them in Word or Google Docs and save as .docx first.' },
    ],
  },
  'background-remover': {
    tagline: 'Remove the background from any photo, or swap it for a colour.',
    privacy: 'Runs on your device. Your files are never uploaded.',
    steps: ['Add a photo', 'Pick see-through or a colour', 'Download PNG or JPG'],
    faq: [
      { q: 'Does it work on products or pets?', a: 'Yes. It works on people, products, pets and objects. It works best when the subject stands out clearly from the background.' },
      { q: 'Why do hair edges look soft?', a: 'Fine hair is hard to separate from the background. A plain wall behind you gives the cleanest edges.' },
      { q: 'Need a passport photo?', a: 'Use Passport Photo Maker. It whitens the background and sizes the photo for you.' },
    ],
  },
  'notes-editor': {
    tagline: 'Quick notes with headings and lists that save as you type.',
    privacy: 'Your notes stay in this browser on this device. Nothing is uploaded.',
    steps: ['Start typing', 'Format with headings and lists', 'Copy or download when you need it'],
    faq: [
      { q: 'Where are my notes saved?', a: 'In this browser on this device. They don’t sync to other devices yet.' },
      { q: 'Can I lose my notes?', a: 'Yes, if you clear your browser data or use private mode. Download anything important as .txt.' },
      { q: 'Can I search my notes?', a: 'Yes. Use the search box to find notes by title or words inside them.' },
    ],
  },
  'invoice-generator': {
    tagline: 'Make a clean invoice PDF with your logo, items, total in words and a pay-by-UPI QR.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add your details and your client’s', 'Add items and rates', 'Download the invoice PDF'],
    faq: [
      { q: 'Do I need GST on my invoice?', a: 'Only if you’re GST-registered. Then use GST Invoice Generator, which adds GSTIN, HSN and the tax breakup.' },
      { q: 'What does the UPI QR do?', a: 'Your client scans it and the amount and invoice number fill in by themselves. The money goes straight to your bank.' },
      { q: 'Does it remember my details?', a: 'If you leave “Remember my details” on, your business details and the next invoice number stay in this browser on this device.' },
    ],
  },
  'gst-invoice-generator': {
    tagline: 'Make a GST tax invoice with GSTIN, HSN/SAC, place of supply and CGST, SGST or IGST worked out for you.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add your GSTIN and your client’s details', 'Add items with HSN/SAC and GST rate', 'Download the tax invoice PDF'],
    faq: [
      { q: 'CGST + SGST or IGST?', a: 'If your state and the place of supply are the same, tax splits equally into CGST and SGST. If they differ, it’s IGST.' },
      { q: 'Which GST rate do I pick?', a: 'Since 22 September 2025 most items are 5% or 18%, with 40% for luxury and sin goods. Check your HSN or SAC code for the exact rate.' },
      { q: 'Does this file my GST return?', a: 'No. It makes the invoice. File returns on the GST portal or through your accountant. Businesses above the e-invoicing limit must also generate an IRN.' },
    ],
  },
  'rent-receipt-generator': {
    tagline: 'Make monthly rent receipts for your HRA claim, three to a page, ready to sign.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add tenant, landlord and address', 'Pick the rent and months', 'Download, print and get them signed'],
    faq: [
      { q: 'When is the landlord’s PAN needed?', a: 'When the rent you pay is more than ₹1,00,000 in a year. Your employer will ask for it to allow your HRA claim.' },
      { q: 'Do I need a revenue stamp?', a: 'Usually only for cash payments above ₹5,000. Tick the box to add a space for it.' },
      { q: 'Do rent receipts help in the new tax regime?', a: 'No. HRA exemption is only available under the old regime.' },
    ],
  },
  'hra-calculator': {
    tagline: 'Work out how much of your HRA is tax-free, with the 8-metro rule for FY 2026-27.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter basic salary and HRA', 'Add your rent and city', 'See exempt and taxable HRA'],
    faq: [
      { q: 'How is HRA exemption worked out?', a: 'It’s the lowest of three: HRA you get, rent minus 10% of basic, and 50% of basic in a metro (40% elsewhere).' },
      { q: 'Which cities count as metro now?', a: 'From 1 April 2026: Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad, Pune and Ahmedabad.' },
      { q: 'Can I claim HRA in the new regime?', a: 'No. HRA exemption is only available under the old tax regime.' },
    ],
  },
  'pf-epf-calculator': {
    tagline: 'See how your PF grows until retirement, with your and your employer’s share.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter age and basic salary', 'Add today’s PF balance and salary hike', 'See your PF at retirement'],
    faq: [
      { q: 'What interest does PF earn?', a: '8.25% a year for FY 2025-26, the same as the two years before. EPFO declares the rate each year.' },
      { q: 'Why is my employer’s share smaller than mine?', a: 'Out of the employer’s 12%, 8.33% of up to ₹25,000 goes to your pension (EPS). Only the rest goes to your PF.' },
      { q: 'What changed in September 2026?', a: 'The PF wage ceiling rose from ₹15,000 to ₹25,000 a month from 17 September 2026, so more of your salary can go into PF.' },
    ],
  },
  'sip-calculator': {
    tagline: 'See what a monthly SIP or a lump sum could grow to, with a yearly step-up.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter amount, return and years', 'Add a yearly step-up if you like', 'See invested vs. gains'],
    faq: [
      { q: 'What return should I use?', a: 'It depends on the fund. Equity funds have often returned 10–12% a year over long periods, with ups and downs. Returns aren’t guaranteed.' },
      { q: 'What is a step-up SIP?', a: 'You raise your SIP by a set % each year, usually as your salary grows. Even 10% a year makes a big difference.' },
      { q: 'Is this before or after tax?', a: 'Before tax. Gains are taxed when you sell, depending on the fund type and how long you held it.' },
    ],
  },
  'assignment-cover-page-maker': {
    tagline: 'Front page in 11 designs and 12 colours, plus certificate, acknowledgement and index pages. In English or Hindi.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Fill in college, subject and your details', 'Pick a style and colour', 'Download the PDF and print'],
    faq: [
      { q: 'Can I add my college logo?', a: 'Yes. Add it as a PNG or JPG. A logo with a white or see-through background looks best.' },
      { q: 'Will it remember my details?', a: 'Yes, on this device. Next time you only change the subject and topic.' },
      { q: 'Can I print it in colour or black and white?', a: 'Both work. “Classic border” and “Minimal” look good even in black and white.' },
    ],
  },
  'timetable-maker': {
    tagline: 'Plan your weekly class or study timetable and save it as an image or PDF.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Set days, periods and timings', 'Type a subject in each box', 'Download as image or PDF'],
    faq: [
      { q: 'Why do subjects change colour?', a: 'Each subject gets its own colour automatically, so the same subject looks the same everywhere.' },
      { q: 'Can I add a lunch break?', a: 'Yes. Set “Break after period” and its length. It shows as a column across all days.' },
      { q: 'Is it saved?', a: 'Yes, on this device, as you type. Download it to share or print.' },
    ],
  },
  'marks-and-grade-calculator': {
    tagline: 'Add your marks to get total, percentage and CBSE grades, subject by subject.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add subjects and marks', 'Pick the grading scale', 'See percentage and grades'],
    faq: [
      { q: 'What is “best of 5”?', a: 'Some boards count your best five subjects for the final percentage. Tick it to use only your top five.' },
      { q: 'What are the CBSE grades?', a: 'A1 91–100, A2 81–90, B1 71–80, B2 61–70, C1 51–60, C2 41–50, D 33–40, and E below 33.' },
      { q: 'What is the pass mark?', a: 'Usually 33% in each subject for CBSE classes 10 and 12. Check your school or board rules.' },
    ],
  },
  'cgpa-to-percentage-converter': {
    tagline: 'Convert CGPA to percentage, or back, with the formula your university uses.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your CGPA or percentage', 'Pick your university’s formula', 'See the result and other formulas'],
    faq: [
      { q: 'Which formula is right for me?', a: 'Universities use different ones. Check the back of your marksheet or your university’s notice. CGPA × 9.5 is the most common.' },
      { q: 'What do companies accept?', a: 'Most job forms want the percentage your university states. If it gives no formula, they often accept CGPA × 9.5 or CGPA × 10; say which you used.' },
      { q: 'Can I convert percentage to CGPA?', a: 'Yes. Switch to “% → CGPA” at the top.' },
    ],
  },
  'exam-countdown': {
    tagline: 'Count down to every exam, with the study days you have left.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add exam name and date', 'Add as many exams as you like', 'Watch the days and study days left'],
    faq: [
      { q: 'What are study days?', a: 'Days left before the exam, not counting Sundays. Untick the option to count every day.' },
      { q: 'Are my exams saved?', a: 'Yes, in this browser on this device.' },
      { q: 'Are official exam dates included?', a: 'No. Dates change often, so add the date from your official date sheet or admit card.' },
    ],
  },
  'unit-converter': {
    tagline: 'Convert length, weight, temperature, area, data, lakh and crore, and more.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick what to convert', 'Type a value and choose units', 'See it in every unit at once'],
    faq: [
      { q: 'How many million is a crore?', a: '1 crore is 10 million. 1 lakh is 100 thousand. Pick “Lakh & crore” to convert any amount.' },
      { q: 'Why isn’t bigha listed?', a: 'Bigha, biswa and kanal are different sizes in different states, so one number would mislead you.' },
      { q: 'Is 1 KB 1,000 or 1,024 bytes?', a: 'This uses 1,024, as phones and computers show file sizes.' },
    ],
  },
  'case-converter': {
    tagline: 'Change text to UPPERCASE, lowercase, Title Case and more in one tap.',
    privacy: 'Runs on your device. Your text isn’t sent anywhere.',
    steps: ['Paste your text', 'Tap the case you want', 'Copy the result'],
    faq: [
      { q: 'What’s the difference between Title Case and Capitalise Each Word?', a: 'Title Case keeps small words like “of”, “and” and “the” in lowercase, as in headings. Capitalise Each Word capitalises every word.' },
      { q: 'Will it change short forms like GST or UPI?', a: 'Title Case and Capitalise Each Word keep all-capital words like GST, UPI and NASA as they are.' },
      { q: 'Can I go back?', a: 'Yes. Tap Undo to step back through your last 20 changes.' },
    ],
  },
  'password-generator': {
    tagline: 'Make a strong, random password you can copy in one tap.',
    privacy: 'Made on your device with your browser’s secure random generator. Nothing is saved or sent.',
    steps: ['Pick a length', 'Choose letters, numbers and symbols', 'Copy your password'],
    faq: [
      { q: 'How long should my password be?', a: '16 characters with letters, numbers and symbols is strong for almost any account. Use 20 or more for email and banking.' },
      { q: 'Do you store the passwords?', a: 'No. They’re made in your browser and disappear when you close the page. Save them in a password manager.' },
      { q: 'Why skip look-alike characters?', a: 'I, l, 1, O and 0 are easy to mix up when you type a password by hand. Skipping them makes it easier to read.' },
    ],
  },
  'zip-creator': {
    tagline: 'Put many files or a whole folder into one ZIP to send or upload.',
    privacy: 'Made on your device. Your files are never uploaded.',
    steps: ['Add files or a folder', 'Name your ZIP', 'Create and download'],
    faq: [
      { q: 'Why didn’t my photos get much smaller?', a: 'JPG, PNG, MP4 and PDF files are already compressed. A ZIP mainly helps you send many files as one.' },
      { q: 'Can I add a password to the ZIP?', a: 'Not yet. For a protected document, use Protect PDF instead.' },
      { q: 'Is there a size limit?', a: 'Up to 1 GB in total. Bigger than that, browsers can run out of memory, so split it into two ZIPs.' },
    ],
  },
  'image-qr-code-scanner': {
    tagline: 'Read a QR code from a photo, screenshot or your camera.',
    privacy: 'Works on your device. Your image isn’t uploaded.',
    steps: ['Add a photo, paste a screenshot or open the camera', 'See what the code says', 'Copy it or open the link'],
    faq: [
      { q: 'Can it read a QR code from a WhatsApp screenshot?', a: 'Yes. Add the screenshot or paste it. Make sure the whole code is visible.' },
      { q: 'Is it safe to scan a payment QR?', a: 'It only reads the code; it never pays. It shows the name and UPI ID so you can check them first. You never need your UPI PIN to receive money.' },
      { q: 'Why did it say no QR code found?', a: 'The code may be blurry, cut off or too small. Try a closer, sharper photo with the whole code in view.' },
    ],
  },
  'compound-interest': {
    tagline: 'See how your FD or savings grow with interest on interest.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter amount, rate and time', 'Pick how often interest is added', 'See your total and year-by-year growth'],
    faq: [
      { q: 'How often do banks add FD interest?', a: 'Most Indian bank FDs add interest every quarter. Pick Quarterly to match.' },
      { q: 'What’s the difference from simple interest?', a: 'Simple interest is only on what you put in. Compound interest also earns on past interest, so it grows faster over time.' },
      { q: 'Is the result after tax?', a: 'No, it’s before tax. FD interest is taxed at your slab rate, and banks deduct TDS above a yearly limit.' },
    ],
  },
  'break-even-calculator': {
    tagline: 'Find how many units you must sell each month to stop losing money.',
    privacy: 'Runs on your device. Your numbers aren’t sent anywhere.',
    steps: ['Enter fixed costs, price and cost per unit', 'See your break-even point', 'Add sales and a profit goal'],
    faq: [
      { q: 'What are fixed costs?', a: 'Costs you pay every month whether you sell or not: rent, salaries, EMIs, software and internet.' },
      { q: 'What goes in cost per unit?', a: 'Everything you spend for each sale: material, packing, delivery, payment and marketplace fees.' },
      { q: 'What is contribution margin?', a: 'Price minus cost per unit. It’s how much each sale gives you to cover fixed costs and then make profit.' },
    ],
  },
  'scientific-calculator': {
    tagline: 'A full scientific calculator for trig, logs, powers and factorials.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Choose DEG or RAD', 'Type or tap your sum', 'Press = and reuse it from History'],
    faq: [
      { q: 'Why is sin 30 not 0.5?', a: 'Check the mode. In DEG, sin 30 = 0.5. In RAD, 30 means 30 radians. Most school questions use DEG.' },
      { q: 'How do I find nCr or nPr?', a: 'Tap nCr, then type the two numbers with a comma, like nCr(5,2) = 10.' },
      { q: 'Can I use it in my exam?', a: 'Only where your exam allows an online calculator. Most board and university exams don’t allow phones.' },
    ],
  },
  'graph-plotter': {
    tagline: 'Draw graphs of equations and see where they cross the axes.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type an equation in x', 'Drag and zoom to explore', 'Download the graph as a PNG'],
    faq: [
      { q: 'How do I write x squared?', a: 'Type x^2. For 3 times x, type 3x or 3*x. Square root is sqrt(x).' },
      { q: 'Can I draw more than one graph?', a: 'Yes, up to four at once, each in its own colour. Where two lines meet is where the equations are equal.' },
      { q: 'Why does tan(x) have breaks?', a: 'tan(x) has no value at those points, so the line jumps. The plotter leaves a gap instead of joining across it.' },
    ],
  },
  'periodic-table': {
    tagline: 'All 118 elements with mass, family, group and electron configuration.',
    privacy: 'Works on your device. Nothing to upload.',
    steps: ['Search or tap an element', 'Read its details', 'Highlight a family by colour'],
    faq: [
      { q: 'Why is chromium 3d⁵ 4s¹ and not 3d⁴ 4s²?', a: 'A half-filled d subshell is more stable. Copper (3d¹⁰ 4s¹) is the other common exception. Both are shown correctly.' },
      { q: 'Why are some masses in brackets?', a: 'Those elements are radioactive and have no stable form. The number is the mass of their longest-lived isotope.' },
      { q: 'Where are lanthanides and actinides?', a: 'In the two rows below the main table, as in NCERT. They fit between groups 2 and 4.' },
    ],
  },
  'molar-mass-calculator': {
    tagline: 'Find the molar mass of any formula, with mass % of each element.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type a formula like H2SO4', 'See molar mass and breakdown', 'Convert grams to moles'],
    faq: [
      { q: 'How do I enter CuSO4·5H2O?', a: 'Type CuSO4.5H2O or CuSO4·5H2O. The 5 multiplies the water.' },
      { q: 'Why is my answer slightly different from the book?', a: 'Books often round masses, like Cl = 35.5 and Cu = 63.5. This uses IUPAC values, so the decimals can differ slightly.' },
      { q: 'Does it matter if I type small letters?', a: 'Yes. Co is cobalt but CO is carbon monoxide. Start each element with a capital letter.' },
    ],
  },
  'depreciation-calculator': {
    tagline: 'Year-by-year depreciation by straight line or written down value.',
    privacy: 'Runs on your device. Your numbers aren’t sent anywhere.',
    steps: ['Enter cost, scrap value and life', 'Pick SLM or WDV', 'See the year-by-year table'],
    faq: [
      { q: 'What’s the difference between SLM and WDV?', a: 'SLM charges the same amount every year. WDV charges a fixed % of what’s left, so more in early years and less later.' },
      { q: 'What rate does Income Tax allow?', a: 'It depends on the asset block: commonly 15% for machinery and cars, 40% for computers, 10% for furniture. Check the current rate list.' },
      { q: 'What is the half-rate rule?', a: 'Under Income Tax, if an asset is used for less than 180 days in the year you buy it, you claim half the normal rate that year.' },
    ],
  },
  'npv-irr-calculator': {
    tagline: 'Check if a project is worth it with NPV, IRR, payback and PI.',
    privacy: 'Runs on your device. Your numbers aren’t sent anywhere.',
    steps: ['Enter the investment and rate', 'Add each year’s cash flow', 'Read NPV, IRR and payback'],
    faq: [
      { q: 'What does a positive NPV mean?', a: 'The project earns more than your discount rate, after counting the time value of money. Positive NPV is usually a yes.' },
      { q: 'What is IRR?', a: 'The rate at which NPV becomes zero. If IRR is higher than your cost of capital, the project clears the bar.' },
      { q: 'Why can IRR be missing?', a: 'If the cash flows never make NPV zero, or change sign many times, there’s no single IRR. Use NPV then.' },
    ],
  },
  'citation-bibliography-generator': {
    tagline: 'Make references in APA, MLA, Harvard, IEEE or Chicago style.',
    privacy: 'Runs on your device. Your list is saved only in this browser.',
    steps: ['Pick a style and source type', 'Fill in the details', 'Add to your list and download as Word'],
    faq: [
      { q: 'Which style should I use?', a: 'Use the one your teacher or department asks for. APA is common in social sciences and management, MLA in English and arts, IEEE in engineering, Harvard in many Indian universities.' },
      { q: 'Does the formatting paste into Word?', a: 'Yes. Copy keeps italics in Word and Google Docs. Or download the whole list as a Word file with hanging indents.' },
      { q: 'How do I add a website with no author?', a: 'Leave the author box empty. The title takes the author’s place, as each style requires.' },
    ],
  },
  'essay-outline-builder': {
    tagline: 'Plan an essay paragraph by paragraph, with a word budget for each part.',
    privacy: 'Runs on your device. Your outline is saved only in this browser.',
    steps: ['Enter your topic and essay type', 'Fill in each prompt', 'Download your outline as Word'],
    faq: [
      { q: 'How many body paragraphs should I write?', a: 'Three is standard for 500–1,000 words. Add one for every extra 250–300 words.' },
      { q: 'What makes a good thesis?', a: 'One sentence that takes a clear position and hints at your reasons. Every body paragraph should support it.' },
      { q: 'Does it write the essay for me?', a: 'No. It gives you a structure and prompts, so the ideas and words are yours.' },
    ],
  },
  'case-study-frameworks': {
    tagline: 'SWOT, PESTLE, Porter’s 5 Forces, 4Ps, BCG and more, ready to fill in.',
    privacy: 'Runs on your device. Your work is saved only in this browser.',
    steps: ['Pick a framework', 'Fill in each box using the guide questions', 'Download as Word or copy'],
    faq: [
      { q: 'Which framework should I use?', a: 'SWOT for a quick overview, PESTLE for outside forces, Porter’s 5 Forces for how attractive an industry is, 4Ps for marketing, and 5 Whys for finding the cause of a problem.' },
      { q: 'Can I use more than one?', a: 'Yes. Each framework saves separately, so you can fill SWOT and PESTLE for the same case.' },
      { q: 'What goes in the key takeaway?', a: 'Your recommendation: what the company should do and why, in one or two lines.' },
    ],
  },
  'lab-report-practical-file-template': {
    tagline: 'Neat practical file pages for Physics, Chemistry, Biology and CS.',
    privacy: 'Made on your device. Nothing is uploaded.',
    steps: ['Pick your subject', 'Fill in aim, procedure and observations', 'Download the PDF and the index page'],
    faq: [
      { q: 'Can I add a diagram?', a: 'Add a photo of your diagram, or leave it empty to get a blank box you can draw in after printing.' },
      { q: 'Does it make the index page?', a: 'Yes. Every experiment you download is added to your index. Tap “Index page PDF” to get it.' },
      { q: 'Will my teacher accept a printed file?', a: 'It depends on your school. Many want the practical file handwritten. Use this as a neat draft to copy from if so.' },
    ],
  },
  'market-size-calculator': {
    tagline: 'Work out TAM, SAM and SOM for a startup idea or case study.',
    privacy: 'Runs on your device. Your numbers aren’t sent anywhere.',
    steps: ['Pick top-down or bottom-up', 'Enter customers and spend', 'Copy the summary into your deck'],
    faq: [
      { q: 'What are TAM, SAM and SOM?', a: 'TAM is everyone who could buy. SAM is the part you can actually serve. SOM is the share you can realistically win in a few years.' },
      { q: 'Top-down or bottom-up?', a: 'Top-down is quick for a first guess. Bottom-up starts from your price and real reachable customers, so investors trust it more.' },
      { q: 'Where do I find the numbers?', a: 'Census and government data, industry reports, company filings, or your own survey. Note the source next to each number.' },
    ],
  },
  'hindi-and-regional-typing': {
    tagline: 'Type in Hindi, Marathi, Bengali, Gujarati, Telugu and more using English letters.',
    privacy: 'Works on your device. Nothing you type is sent anywhere.',
    steps: ['Pick your language', 'Type words in English letters and press space', 'Tap a suggestion to fix a word, then copy'],
    faq: [
      { q: 'How do I type a word correctly?', a: 'Type how it sounds: “aap kaise hain” gives आप कैसे हैं. Use capitals for hard sounds: T ट, D ड, N ण.' },
      { q: 'A word came out wrong. What do I do?', a: 'Tap one of the other spellings shown under the box. You can also edit the text directly.' },
      { q: 'Which languages work?', a: 'Hindi, Marathi, Nepali, Sanskrit, Bengali, Gujarati, Odia, Telugu and Kannada. Tamil, Malayalam and Punjabi aren’t supported yet.' },
    ],
  },
  'ai-content-checker': {
    tagline: 'See which AI-like writing patterns your text has, and how to sound more like you.',
    privacy: 'Runs on your device. Your text isn’t sent anywhere.',
    steps: ['Paste at least 150 words', 'See which patterns show up', 'Rewrite the flagged parts in your own voice'],
    faq: [
      { q: 'Can this prove AI wrote something?', a: 'No, and no tool can. It shows patterns that detectors look for. Careful human writing, and writing in a second language, can have them too.' },
      { q: 'Why don’t you show an “AI %”?', a: 'A percentage looks precise but isn’t. Detectors that show one often flag human writing as AI, and students have been wrongly accused because of them.' },
      { q: 'How do I make my writing sound less like AI?', a: 'Vary sentence length, cut words like “delve” and “moreover”, and add your own examples, numbers and opinions.' },
    ],
  },
  'plagiarism-checker': {
    tagline: 'Compare your text with sources and find copied passages.',
    privacy: 'Comparing runs on your device. Online search sends only the sentence you tap to Google.',
    steps: ['Paste your text', 'Add sources, or pick “Check online”', 'Rewrite or cite the highlighted parts'],
    faq: [
      { q: 'Does it search the whole internet?', a: 'Not by itself. “Compare with sources” checks against texts you add. “Check online” picks your most distinctive sentences and opens exact-phrase Google searches for them.' },
      { q: 'What counts as a match?', a: 'Five or more words in a row that are the same as a source. Quotes in quotation marks can be skipped.' },
      { q: 'Is this the same as Turnitin?', a: 'No. Turnitin searches a huge private database of papers. Use this to check your own work before you submit.' },
    ],
  },
  'screen-recorder': {
    tagline: 'Record your screen with your voice and webcam. No sign-up, no watermark.',
    privacy: 'Recorded on your device. Nothing is uploaded.',
    steps: ['Pick voice, screen sound and webcam', 'Choose the screen, window or tab to share', 'Stop and download your video'],
    faq: [
      { q: 'Can I record on my phone?', a: 'Phones don’t let websites record the screen. Use your phone’s built-in screen recorder instead.' },
      { q: 'Why is my file WebM?', a: 'Some browsers only save WebM. It plays in Chrome, VLC and on YouTube. Newer Chrome and Safari save MP4.' },
      { q: 'Is there a time limit?', a: 'No fixed limit. Long recordings use more memory, so download and start a new one every 30 minutes or so.' },
    ],
  },
  'speech-to-text': {
    tagline: 'Speak and see your words typed, in English, Hindi and 10 more languages.',
    privacy: 'Your browser’s speech service turns your voice into text. In Chrome and Edge, audio goes to Google or Microsoft.',
    steps: ['Pick your language', 'Tap the mic and speak', 'Edit, copy or download the text'],
    faq: [
      { q: 'Which browsers work?', a: 'Chrome and Edge on computers and Android, and Safari on iPhone and Mac. Firefox doesn’t support it.' },
      { q: 'How do I add punctuation?', a: 'Say “comma”, “full stop”, “question mark” or “new line”. In Hindi, say “पूर्ण विराम” for ।.' },
      { q: 'Does it work offline?', a: 'Usually not. Most browsers need the internet to turn speech into text.' },
    ],
  },
  'photo-editor': {
    tagline: 'Crop, rotate, adjust and add filters to photos, right in your browser.',
    privacy: 'Edited on your device. Your photo isn’t uploaded.',
    steps: ['Open a photo', 'Adjust, add a filter or crop', 'Save as JPG, PNG or WebP'],
    faq: [
      { q: 'Will it reduce my photo quality?', a: 'Saving at full size with quality 90 or more looks the same to the eye. PNG keeps every detail but makes larger files.' },
      { q: 'Can I undo?', a: 'Yes. Undo steps back through crops, rotations and flips. Adjustments can be reset any time.' },
      { q: 'Can I crop for Instagram?', a: 'Yes. Pick 1:1 for a square post, 4:5 for a portrait post or 9:16 for stories and reels.' },
    ],
  },
  'pdf-editor': {
    tagline: 'Add text, ticks, highlights, drawings and images to any PDF.',
    privacy: 'Edited on your device. Your PDF isn’t uploaded.',
    steps: ['Open your PDF', 'Pick a tool and tap the page', 'Save the edited PDF'],
    faq: [
      { q: 'Can I change the existing text?', a: 'Not directly. Cover it with White-out and type new text on top. The old words can still be copied from the file.' },
      { q: 'Can I fill a form?', a: 'Yes. Use the Text tool to type in the blanks, and ✓ or ✗ for checkboxes.' },
      { q: 'Can I add my signature?', a: 'Yes. Add a photo of your signature with the image tool, or use Signature Maker first to get a clean one.' },
    ],
  },
  'trim-video': {
    tagline: 'Cut the start and end off a video in seconds.',
    privacy: 'Processed on your device. Your video isn’t uploaded.',
    steps: ['Add a video', 'Drag the handles to pick the part to keep', 'Trim and download'],
    faq: [
      { q: 'Will it lose quality?', a: 'No. By default it copies the video without re-encoding. Tick “Cut exactly to the frame” for a precise cut; that re-encodes it.' },
      { q: 'Why does my cut start slightly early?', a: 'Without re-encoding, the cut starts at the nearest key frame. Tick “Cut exactly to the frame” for a precise start.' },
      { q: 'Which browsers work?', a: 'Chrome and Edge, and Safari 17 or later. Firefox may not handle every video.' },
    ],
  },
  'compress-video': {
    tagline: 'Make videos smaller for WhatsApp, email and uploads.',
    privacy: 'Compressed on your device. Your video isn’t uploaded.',
    steps: ['Add a video', 'Pick a size or a target in MB', 'Compress and download'],
    faq: [
      { q: 'What should I pick to email a video?', a: 'Choose “Under a size” and enter 24 MB. Gmail attachments can’t be bigger than 25 MB.' },
      { q: 'How long does it take?', a: 'Usually less than the video’s own length on a recent phone or laptop. It uses your device’s video hardware.' },
      { q: 'Why didn’t it get smaller?', a: 'Some videos are already well compressed. Lower the resolution to 720p or 480p to shrink them more.' },
    ],
  },
  'quote-estimate-generator': {
    tagline: 'Send a neat quotation PDF with items, GST and terms in a minute.',
    privacy: 'Made on your device. Your details stay in this browser only.',
    steps: ['Add your details and the client', 'List items, rates and GST', 'Download the quote PDF'],
    faq: [
      { q: 'What’s the difference between a quote and an invoice?', a: 'A quote is a price offer before the work. An invoice asks for payment after it. Once the client agrees, make the invoice with Invoice Generator.' },
      { q: 'Can I add GST?', a: 'Yes. Pick a GST rate for the total. For a full CGST/SGST breakup by item, use GST Invoice Generator.' },
      { q: 'Does the quote number go up automatically?', a: 'Yes. After each download the next number is ready, like QT-2026-002.' },
    ],
  },
  'purchase-order-generator': {
    tagline: 'Make a purchase order to send to your supplier, with items and delivery date.',
    privacy: 'Made on your device. Your details stay in this browser only.',
    steps: ['Add your company and the vendor', 'List items, quantities and rates', 'Download the PO PDF'],
    faq: [
      { q: 'Why use a purchase order?', a: 'It confirms exactly what you’re buying, at what price and by when. The supplier quotes your PO number on their invoice, which makes payments easy to match.' },
      { q: 'Can I ship to a different address?', a: 'Yes. Fill “Deliver to” and it prints next to the vendor details.' },
      { q: 'Is a PO a tax document?', a: 'No. The supplier’s invoice is the tax document. The PO is your order.' },
    ],
  },
  'receipt-generator': {
    tagline: 'Give customers a payment receipt with items, mode of payment and a PAID stamp.',
    privacy: 'Made on your device. Your details stay in this browser only.',
    steps: ['Add your details and the customer', 'List what they paid for', 'Pick how they paid and download'],
    faq: [
      { q: 'When should I give a receipt?', a: 'After you’ve been paid. It’s proof of payment for the customer. To ask for payment, send an invoice instead.' },
      { q: 'Can I add a UPI reference?', a: 'Yes. Pick UPI as the mode and add the UTR or transaction ID as the reference.' },
      { q: 'Is this a GST invoice?', a: 'No. If you’re GST-registered and need a tax invoice, use GST Invoice Generator.' },
    ],
  },
  'expense-report': {
    tagline: 'Turn your travel and work expenses into a claim PDF, with receipts attached.',
    privacy: 'Made on your device. Your receipts aren’t uploaded.',
    steps: ['Add your details and the trip or purpose', 'List expenses and attach receipt photos', 'Download one PDF to submit'],
    faq: [
      { q: 'How does the advance work?', a: 'Enter any advance you took. The report shows how much the company owes you, or how much you need to return.' },
      { q: 'What about things paid on a company card?', a: 'Mark them “Company card”. They’re listed in the report but not counted in what you’re owed.' },
      { q: 'Will my company accept it?', a: 'It covers what most claim forms ask for. If your company has its own format, copy the totals across.' },
    ],
  },
  'offer-letter-experience-letter-template': {
    tagline: 'Make offer, experience and relieving letters on your company letterhead.',
    privacy: 'Made on your device. Employee details aren’t uploaded.',
    steps: ['Pick the letter type', 'Fill company and employee details', 'Edit the text and download the PDF'],
    faq: [
      { q: 'Can I change the wording?', a: 'Yes. The text fills in from your details, then you can edit any line before downloading.' },
      { q: 'Can I add our logo and a signature?', a: 'Yes. Add your logo for the letterhead and a signature image above the signatory’s name.' },
      { q: 'Is this legally checked?', a: 'It’s a standard template, not legal advice. Check terms like notice period and probation against your company policy.' },
    ],
  },
  'fraction-calculator': {
    tagline: 'Add, subtract, multiply and divide fractions with steps.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type two fractions or mixed numbers', 'Pick +, −, × or ÷', 'See the simplest answer and the steps'],
    faq: [
      { q: 'How do I enter a mixed number like 2 ½?', a: 'Put 2 in the “whole” box, 1 on top and 2 at the bottom.' },
      { q: 'Why do I need a common denominator?', a: 'To add or subtract, both fractions must have the same bottom number. We use the smallest one (the LCD) so the steps stay small.' },
      { q: 'Can it turn a decimal into a fraction?', a: 'Yes. Choose “Decimal to fraction”. For repeating decimals like 0.333 it also shows the closest simple fraction, 1/3.' },
    ],
  },
  'gcd-and-lcm-calculator': {
    tagline: 'Find the HCF (GCD) and LCM of up to 10 numbers, with prime factors.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type your numbers', 'See HCF and LCM', 'Check the prime factors and Euclid’s steps'],
    faq: [
      { q: 'Is HCF the same as GCD?', a: 'Yes. Highest common factor (HCF) and greatest common divisor (GCD) are two names for the same thing.' },
      { q: 'What does co-prime mean?', a: 'Two numbers are co-prime when their HCF is 1, like 8 and 15. They share no factor except 1.' },
      { q: 'Does HCF × LCM = product work for three numbers?', a: 'No. That shortcut only works for exactly two numbers.' },
    ],
  },
  'logarithm-calculator': {
    tagline: 'Find log, ln and antilog in any base, with log-table values.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type the number', 'Pick the base', 'See the answer and how it’s worked out'],
    faq: [
      { q: 'What’s the difference between log and ln?', a: 'log usually means base 10. ln is the natural log, base e (about 2.718).' },
      { q: 'Why can’t I take the log of 0 or a negative number?', a: 'No power of a positive base gives 0 or a negative number, so the log isn’t defined there.' },
      { q: 'What are characteristic and mantissa?', a: 'In log tables, the characteristic is the whole-number part and the mantissa is the decimal part. We show both for base 10.' },
    ],
  },
  'number-base-converter': {
    tagline: 'Convert between binary, octal, decimal and hexadecimal.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type a number', 'Pick the base it’s in', 'See it in every base'],
    faq: [
      { q: 'How do I convert decimal to binary by hand?', a: 'Keep dividing by 2 and note each remainder. Read the remainders from bottom to top. We show these steps for numbers under 1,00,000.' },
      { q: 'What do A to F mean in hex?', a: 'Hexadecimal needs 16 digits, so A to F stand for 10 to 15.' },
      { q: 'Does it work with very large numbers?', a: 'Yes, up to 400 digits, with exact results.' },
    ],
  },
  'percentile-calculator': {
    tagline: 'Turn an exam rank into percentile and back, or find percentiles in a list of marks.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick exam rank or list of marks', 'Enter your numbers', 'See the percentile and the working'],
    faq: [
      { q: 'Is percentile the same as percentage?', a: 'No. 95 percentile means you did better than 95% of candidates. Your marks percentage can be quite different.' },
      { q: 'How accurate is the rank from percentile?', a: 'It’s an estimate. Real ranks also depend on ties, shifts and category, so expect a range around it.' },
      { q: 'Which method do you use for a list?', a: 'Percentile rank counts half of any tied scores. The Pth percentile uses the same method as Excel’s PERCENTILE.INC.' },
    ],
  },
  'quadratic-equation-solver': {
    tagline: 'Solve ax² + bx + c = 0 with the discriminant, steps and a graph.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter a, b and c', 'See the roots and discriminant', 'Check the steps and graph'],
    faq: [
      { q: 'What does the discriminant tell me?', a: 'D = b² − 4ac. If D is above 0 there are two real roots, if it’s 0 there’s one repeated root, and below 0 there are no real roots.' },
      { q: 'Does it handle complex roots?', a: 'Yes. When D is negative it shows the two complex roots in the form p ± qi.' },
      { q: 'Can I enter fractions?', a: 'Yes. Type values like 1/2 or −3/4 for a, b or c.' },
    ],
  },
  'standard-deviation-calculator': {
    tagline: 'Find standard deviation, variance and mean with full steps.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Paste your numbers', 'Pick sample or population', 'See SD, variance and steps'],
    faq: [
      { q: 'Sample or population: which should I use?', a: 'Use sample (n − 1) when your data is part of a bigger group. Use population (N) when you have every value.' },
      { q: 'What does standard deviation mean?', a: 'It shows how spread out the numbers are from the mean. A small SD means values are close to the mean.' },
      { q: 'What is variance?', a: 'Variance is the standard deviation squared. It’s the average of the squared differences from the mean.' },
    ],
  },
  'roman-numeral-converter': {
    tagline: 'Convert numbers to Roman numerals and back.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type a number or Roman numeral', 'See the conversion', 'Check how it’s built'],
    faq: [
      { q: 'What’s the largest Roman numeral?', a: 'Standard Roman numerals go up to 3999 (MMMCMXCIX). There’s no symbol for zero.' },
      { q: 'Why is 4 written IV and not IIII?', a: 'A smaller letter before a bigger one is subtracted, so IV is 5 − 1. Clocks sometimes still show IIII.' },
      { q: 'How do I write 2026?', a: 'MMXXVI: M + M (2000), XX (20), VI (6).' },
    ],
  },
  'molarity-and-dilution-calculator': {
    tagline: 'Work out molarity, mass to weigh and C₁V₁ = C₂V₂ dilutions.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick what you want to find', 'Enter a formula and your amounts', 'See the answer and steps'],
    faq: [
      { q: 'What is molarity?', a: 'Molarity (M) is moles of solute per litre of solution.' },
      { q: 'Do I need the molar mass?', a: 'Type the chemical formula and we work it out, or type the molar mass yourself.' },
      { q: 'How do I use C₁V₁ = C₂V₂?', a: 'Fill in three values and leave one blank. Keep the units the same on both sides, such as M and mL.' },
    ],
  },
  'resistor-colour-code-calculator': {
    tagline: 'Read 4, 5 and 6-band resistor colours, or find the colours for a value.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick 4, 5 or 6 bands', 'Choose each band’s colour', 'See the resistance and tolerance'],
    faq: [
      { q: 'Which end do I start reading from?', a: 'Start from the end where the bands are bunched together. The tolerance band, often gold or silver, is usually a little apart on the other end.' },
      { q: 'What do gold and silver mean?', a: 'As a multiplier, gold is ×0.1 and silver ×0.01. As the last band, gold is ±5% and silver ±10% tolerance.' },
      { q: 'Can I find the colours from a value?', a: 'Yes. Open “Know the value?” and type something like 4.7k or 220.' },
    ],
  },
  'truth-table-and-logic-gate-generator': {
    tagline: 'Make a truth table for any logic expression, with SOP and POS forms.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type an expression like A AND B', 'See the truth table', 'Copy the minterms, SOP and POS'],
    faq: [
      { q: 'Which symbols can I use?', a: 'AND as AND, &, · or AB; OR as OR, | or +; NOT as NOT, !, ~ or A′. XOR, NAND, NOR and XNOR also work.' },
      { q: 'What order are operators worked out in?', a: 'NOT first, then AND, then XOR, then OR. Use brackets to be sure.' },
      { q: 'Is the SOP simplified?', a: 'No, it’s the full canonical form from the minterms. Use a K-map to simplify it.' },
    ],
  },
  'simple-interest': {
    tagline: 'Find simple interest, principal, rate or time with the steps.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick what to find', 'Enter the other three values', 'See the answer and steps'],
    faq: [
      { q: 'What’s the simple interest formula?', a: 'SI = P × R × T ÷ 100, where P is principal, R is the yearly rate and T is time in years.' },
      { q: 'How do I use months or days?', a: 'Pick months or days next to time. We convert to years by dividing by 12 or 365.' },
      { q: 'How is it different from compound interest?', a: 'Simple interest is only on the principal. Compound interest also earns on past interest, so it grows faster.' },
    ],
  },
  'date-difference': {
    tagline: 'Count the days, weeks and months between two dates.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick the two dates', 'Choose whether to count the end date', 'See days, weeks and months'],
    faq: [
      { q: 'Does it count the end date?', a: 'Not by default. Tick “Count the end date too” for things like leave or hotel stays where both days count.' },
      { q: 'How are months counted?', a: 'Like birthdays: 15 Jan to 14 Feb is 30 days, but 0 months. A full month is reached on 15 Feb.' },
      { q: 'Can I count only weekdays?', a: 'Use the Working Days Calculator to skip weekends and holidays.' },
    ],
  },
  'add-subtract-days': {
    tagline: 'Find the date that’s a number of days, weeks, months or years away.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick a start date', 'Choose add or subtract and how many', 'See the new date and weekday'],
    faq: [
      { q: 'What happens with 31 Jan + 1 month?', a: 'There’s no 31 Feb, so it lands on the last day of February: 28 Feb, or 29 Feb in a leap year.' },
      { q: 'Is the start day counted?', a: 'No. Today + 1 day is tomorrow.' },
      { q: 'Can I use it for notice periods?', a: 'Yes. Check whether your company counts the start day, as policies differ.' },
    ],
  },
  'working-days-calculator': {
    tagline: 'Count working days between dates, skipping weekends and holidays.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Pick the dates and weekly offs', 'Paste your holiday list', 'See working days, or add working days to a date'],
    faq: [
      { q: 'Which holidays are included?', a: 'Only the dates you add. There’s a button for 26 Jan, 15 Aug and 2 Oct. Festival holidays change by year and state, so paste your own list.' },
      { q: 'What does the bank option do?', a: 'It treats Sundays and the 2nd and 4th Saturday of each month as off, as banks and many government offices do.' },
      { q: 'Are the start and end dates counted?', a: 'Yes, both are counted if they’re working days. When adding working days, counting starts the next day.' },
    ],
  },
  'bmi-calculator': {
    tagline: 'Check your BMI with Asian Indian or WHO ranges.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter weight and height', 'Pick the ranges to use', 'See your BMI and normal weight range'],
    faq: [
      { q: 'Why are the Indian ranges different?', a: 'Studies show health risks like diabetes start at a lower BMI in South Asians, so ICMR and WHO Asia-Pacific use 23 and 25 as the overweight and obese cut-offs.' },
      { q: 'Is BMI accurate for everyone?', a: 'No. It doesn’t tell muscle from fat and isn’t meant for children, teens, pregnant women or athletes. Treat it as a quick check, not a diagnosis.' },
      { q: 'Is my data saved?', a: 'No. Nothing you type is stored or sent.' },
    ],
  },
  'amount-in-words': {
    tagline: 'Write any amount in words for cheques, invoices and forms.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Type the amount', 'Pick Indian or international style', 'Copy the words'],
    faq: [
      { q: 'What’s the difference between the two styles?', a: 'Indian uses lakh and crore (1,00,000 is one lakh). International uses thousand, million and billion (100,000 is one hundred thousand).' },
      { q: 'How do I write paise?', a: 'Type the amount with decimals, like 1250.50. It becomes “Rupees One Thousand Two Hundred Fifty and Fifty Paise Only”.' },
      { q: 'Should I write “Only” on a cheque?', a: 'Yes, it’s the usual practice. It stops anyone adding words after the amount.' },
    ],
  },
  'expense-splitter': {
    tagline: 'Split trip, hostel or flat expenses and see who pays whom.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add people and expenses', 'Untick anyone not in an expense', 'See the fewest payments to settle up'],
    faq: [
      { q: 'How does it decide who pays whom?', a: 'It works out each person’s balance, then matches the biggest debts to the biggest credits so you need as few UPI transfers as possible.' },
      { q: 'What if someone skipped an expense?', a: 'Untick their name under that expense and it’s split only among the others.' },
      { q: 'Is my list saved?', a: 'Yes, on this device only, so you can keep adding during the trip.' },
    ],
  },
  'profit-margin-calculator': {
    tagline: 'Find profit, margin and markup, or the price for a target margin.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter cost and selling price', 'Add GST if you charge it', 'See profit, margin and markup'],
    faq: [
      { q: 'What’s the difference between margin and markup?', a: 'Margin is profit as a share of the selling price. Markup is profit as a share of cost. ₹400 cost and ₹600 price is 33% margin but 50% markup.' },
      { q: 'Should prices include GST?', a: 'Enter prices before GST. GST you collect goes to the government, so it isn’t profit.' },
      { q: 'How do I price for a 30% margin?', a: 'Choose “Price for a target margin”. Price = cost ÷ (1 − 0.30).' },
    ],
  },
  'roi-calculator': {
    tagline: 'Work out return on investment and the yearly return (CAGR).',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter what you put in and got back', 'Add how long you held it', 'See total ROI and yearly return'],
    faq: [
      { q: 'What’s a good ROI?', a: 'Compare the yearly figure with safe options like an FD over the same years. Higher returns usually come with higher risk.' },
      { q: 'What is annualised return?', a: 'It’s the steady yearly rate that would turn your investment into the final value over the same time, also called CAGR.' },
      { q: 'Does it include tax?', a: 'No, it’s before tax and inflation.' },
    ],
  },
  'freelance-rate-calculator': {
    tagline: 'Work out the hourly and day rate you need to charge as a freelancer.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter the pay you want and your costs', 'Set your working hours and time off', 'See your minimum hourly and day rate'],
    faq: [
      { q: 'Why is the rate higher than salary ÷ hours?', a: 'Freelancers don’t bill every hour. Time off, admin, pitching and gaps between projects all come out of your billable hours, and you pay your own costs and tax.' },
      { q: 'Should I charge GST?', a: 'Services usually need GST registration once yearly turnover crosses ₹20 lakh (₹10 lakh in some states). Ask a CA for your case.' },
      { q: 'Is this what I should charge?', a: 'It’s your floor, the least that meets your goal. Charge more for rush work, specialist skills or high-value clients.' },
    ],
  },
  'financial-ratio-calculator': {
    tagline: 'Calculate liquidity, profitability, leverage and efficiency ratios.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter figures from the P&L and balance sheet', 'See each ratio with its formula', 'Read what each number means'],
    faq: [
      { q: 'Which numbers do I need?', a: 'Only the ones for the ratios you want. Each ratio appears once its figures are filled in.' },
      { q: 'What is a good current ratio?', a: 'Around 1.5 to 2 is common, but it depends on the industry. Below 1 means short-term bills exceed short-term assets.' },
      { q: 'Can I use figures in lakh or crore?', a: 'Yes, as long as every figure uses the same unit.' },
    ],
  },
  'csv-studio': {
    tagline: 'Clean, sort, filter and convert CSV and Excel files.',
    privacy: 'Your file stays on your device. Nothing is uploaded.',
    steps: ['Open a CSV or Excel file, or paste data', 'Trim, dedupe, sort, filter and pick columns', 'Download as Excel, CSV, TSV or JSON'],
    faq: [
      { q: 'Is my file uploaded?', a: 'No. The file is read and cleaned inside your browser.' },
      { q: 'Does it keep Excel formulas and formatting?', a: 'No. It works with values only, which is what most clean-up and imports need.' },
      { q: 'Can it open .xls files?', a: 'Only .xlsx. In Excel, use Save As and choose .xlsx or CSV for older files.' },
    ],
  },
  'cover-letter-builder': {
    tagline: 'Write a tailored cover letter in minutes and download it as a PDF.',
    privacy: 'Made on your device. Your details stay in this browser only.',
    steps: ['Add your details and the job', 'Say why you and why them', 'Edit the letter and download the PDF'],
    faq: [
      { q: 'Can I edit the letter?', a: 'Yes. Type straight into the letter. Your edits stay until you press Reset.' },
      { q: 'How long should a cover letter be?', a: 'Three to four short paragraphs on one page. Recruiters skim, so lead with your strongest point.' },
      { q: 'Should I send the same letter everywhere?', a: 'No. Change the company, role and the “why this company” line for every application. That’s what gets noticed.' },
    ],
  },
  'discount-calculator': {
    tagline: 'Find the sale price, your savings and the real % off on stacked discounts.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter the price and discount', 'Add an extra bank or coupon discount', 'See what you pay and save'],
    faq: [
      { q: 'Is 40% + 10% off the same as 50% off?', a: 'No. The 10% applies to the already-reduced price, so it’s 46% off in total.' },
      { q: 'How do I find the % off from the price I paid?', a: 'Fill in “price you’re actually paying” and we show the real discount.' },
      { q: 'Does it include GST?', a: 'Use the price shown on the tag. In India, retail MRP already includes GST.' },
    ],
  },
  'inflation-calculator': {
    tagline: 'See what things will cost in the future, or what your money will be worth.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter an amount', 'Set inflation and years', 'See the future cost or value'],
    faq: [
      { q: 'What inflation rate should I use?', a: 'India’s retail inflation has mostly been 4–7% a year. Education and healthcare often rise faster, around 8–10%.' },
      { q: 'Why does this matter for savings?', a: 'If your savings earn less than inflation, they buy less each year even though the number grows.' },
      { q: 'What’s the rule of 72?', a: 'Divide 72 by the inflation rate to get roughly how many years prices take to double. At 6%, that’s about 12 years.' },
    ],
  },
  'savings-goal-calculator': {
    tagline: 'Find how much to save each month to reach a goal on time.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your goal and deadline', 'Add what you’ve saved and expected return', 'See your monthly saving'],
    faq: [
      { q: 'Which return should I pick?', a: 'For goals under 3 years, use savings or FD/RD rates. Equity funds can earn more over long periods but can also fall.' },
      { q: 'Why add inflation?', a: 'A ₹3 lakh bike today may cost more in two years. Tick the inflation box to plan for that.' },
      { q: 'How do I stick to it?', a: 'Set up an RD or auto-debit on salary day so the money moves before you can spend it.' },
    ],
  },
  'unit-price-comparison': {
    tagline: 'Compare pack sizes and offers to find the cheapest per kg, litre or piece.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Add each option’s price and size', 'Mix g and kg or ml and litres freely', 'See the best value'],
    faq: [
      { q: 'Can I compare grams with kilograms?', a: 'Yes. Weights and volumes are converted, so 500 g and 2 kg compare directly.' },
      { q: 'Is the biggest pack always cheapest?', a: 'Often, but not always. Offers and small packs sometimes beat it, which is why it’s worth checking.' },
      { q: 'What about things that expire?', a: 'Cheapest per kg only helps if you use it all before it goes bad.' },
    ],
  },
  'split-bill-calculator': {
    tagline: 'Split a restaurant bill with tip between friends.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter the bill and number of people', 'Add a tip or discount', 'See each person’s share'],
    faq: [
      { q: 'Is service charge compulsory?', a: 'No. In India, restaurants can’t force service charge. You can ask for it to be removed.' },
      { q: 'Why round up?', a: 'Rounding to ₹10 makes UPI and cash easier. Any extra can go to the tip.' },
      { q: 'What about a trip with many expenses?', a: 'Use the Expense Splitter. It tracks who paid what and settles up with the fewest payments.' },
    ],
  },
  'notice-period-and-leave-calculator': {
    tagline: 'Find your last working day, and the effect of leave and notice buyout.',
    privacy: 'Runs on your device. Nothing you type is sent anywhere.',
    steps: ['Enter your resignation date and notice period', 'Add leave to adjust', 'See your last working day and buyout'],
    faq: [
      { q: 'Is the resignation day counted?', a: 'Usually yes, but check your policy. Untick the box if your company starts counting the next day.' },
      { q: 'Can I adjust leave against notice?', a: 'Some companies allow it, many don’t. Check your offer letter or HR policy.' },
      { q: 'How is buyout worked out?', a: 'Often basic pay for the days you leave early. Some companies use gross pay, so confirm with HR.' },
    ],
  },
  'journal-entry-and-trial-balance-helper': {
    tagline: 'Turn transactions into a journal, ledger accounts and a trial balance.',
    privacy: 'Runs on your device. Your entries stay in this browser only.',
    steps: ['Enter each transaction’s debit, credit and amount', 'See the journal and ledger accounts', 'Check that the trial balance agrees'],
    faq: [
      { q: 'Which account do I debit?', a: 'Debit what comes in or what you spend on: assets that increase, expenses and losses. Credit where it comes from: income, capital, liabilities and assets that decrease. The rules are in the tool.' },
      { q: 'Can I make an entry with three accounts?', a: 'Split it into lines with the same date, one debit and one credit each. The journal, ledger and trial balance still come out right.' },
      { q: 'If the trial balance agrees, is everything correct?', a: 'Not always. Using the wrong account or missing a whole entry still balances. Check your entries against the question.' },
    ],
  },
  'business-card-maker': {
    tagline: 'Design a business card with a QR code and print 10 on an A4 sheet.',
    privacy: 'Made on your device. Your details and logo aren’t uploaded.',
    steps: ['Add your details and logo', 'Pick a layout and colour', 'Download the A4 print sheet or a card image'],
    faq: [
      { q: 'What size are the cards?', a: '3.5 × 2 inches (89 × 51 mm), the usual size in India. The A4 sheet fits 10 cards with cut marks.' },
      { q: 'How do I print it?', a: 'Print the PDF at “Actual size” or 100%, not “Fit to page”. A print shop can print it on 300 gsm card.' },
      { q: 'What does the QR code do?', a: '“Save my contact” adds your details to the scanner’s phone contacts. “Open my website” opens your site or Instagram.' },
    ],
  },
};

const TYPE_LINE: Record<ToolType, string> = {
  'File in, file out': 'Free and online. No sign-up.',
  Calculator: 'Quick, free calculator. No sign-up.',
  Maker: 'Make it in minutes. Free, no sign-up.',
  Text: 'Paste, see the result, copy. Free.',
  'Live tool': 'Works right in your browser. Free.',
  Reference: 'Search and copy what you need. Free.',
};

const TYPE_STEPS: Record<ToolType, [string, string, string]> = {
  'File in, file out': ['Add your file', 'Choose your options', 'Preview and download'],
  Calculator: ['Enter your numbers', 'See the result instantly', 'Copy or share it'],
  Maker: ['Fill in a short form', 'Watch the live preview', 'Download as PDF or image'],
  Text: ['Type or paste your text', 'See the result as you type', 'Copy it'],
  'Live tool': ['Press start', 'Watch it live', 'Save or share the result'],
  Reference: ['Search or browse', 'Find what you need', 'Copy it'],
};

/** Copy for tools still being built: honest, never claims it works. */
export function contentFor(t: Tool): Content {
  return CONTENT[t.slug] ?? {
    tagline: TYPE_LINE[t.type],
    privacy: '',
    steps: TYPE_STEPS[t.type],
    faq: [],
  };
}
