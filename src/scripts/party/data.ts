import type { T3 } from './core';

/* ---------- Would you rather: [option A, option B] ---------- */
type Pair = [T3, T3];
const WYR_COMMON: Pair[] = [
  [['Give up tea forever', 'हमेशा के लिए चाय छोड़ दो', 'Hamesha ke liye chai chhod do'], ['Give up coffee forever', 'हमेशा के लिए कॉफ़ी छोड़ दो', 'Hamesha ke liye coffee chhod do']],
  [['Live in the mountains', 'पहाड़ों में रहो', 'Pahadon mein raho'], ['Live by the sea', 'समंदर किनारे रहो', 'Samandar kinare raho']],
  [['Eat only street food for a year', 'एक साल सिर्फ़ स्ट्रीट फ़ूड खाओ', 'Ek saal sirf street food khao'], ['Eat only home food for a year', 'एक साल सिर्फ़ घर का खाना खाओ', 'Ek saal sirf ghar ka khana khao']],
  [['Travel back in time', 'पुराने ज़माने में जाओ', 'Past mein travel karo'], ['Travel to the future', 'भविष्य में जाओ', 'Future mein travel karo']],
  [['Never use your phone on holidays', 'छुट्टियों में कभी फ़ोन मत चलाओ', 'Holidays pe kabhi phone mat chalao'], ['Never watch TV again', 'फिर कभी टीवी मत देखो', 'Phir kabhi TV mat dekho']],
  [['Always be 10 minutes late', 'हमेशा 10 मिनट लेट पहुँचो', 'Hamesha 10 minute late pahuncho'], ['Always be 30 minutes early', 'हमेशा 30 मिनट पहले पहुँचो', 'Hamesha 30 minute pehle pahuncho']],
  [['Sing in front of everyone', 'सबके सामने गाना गाओ', 'Sabke saamne gaana gao'], ['Dance in front of everyone', 'सबके सामने डांस करो', 'Sabke saamne dance karo']],
  [['Have a summer all year', 'पूरे साल गर्मी रहे', 'Poore saal garmi rahe'], ['Have a winter all year', 'पूरे साल सर्दी रहे', 'Poore saal sardi rahe']],
  [['Win a lottery of ₹1 crore', '₹1 करोड़ की लॉटरी जीतो', '₹1 crore ki lottery jeeto'], ['Get your dream job', 'अपनी सपनों की नौकरी पाओ', 'Apni dream job pao']],
  [['Read minds', 'दूसरों के मन की बात पढ़ लो', 'Logon ka mind read karo'], ['Be invisible', 'गायब हो जाओ', 'Invisible ho jao']],
  [['Eat only sweet food', 'सिर्फ़ मीठा खाओ', 'Sirf meetha khao'], ['Eat only spicy food', 'सिर्फ़ तीखा खाओ', 'Sirf teekha khao']],
  [['A road trip with friends', 'दोस्तों के साथ रोड ट्रिप', 'Friends ke saath road trip'], ['A flight trip with family', 'परिवार के साथ फ़्लाइट ट्रिप', 'Family ke saath flight trip']],
  [['Speak every language', 'हर भाषा बोल सको', 'Har language bol sako'], ['Play every instrument', 'हर वाद्य बजा सको', 'Har instrument baja sako']],
  [['Wake up at 5 am daily', 'रोज़ सुबह 5 बजे उठो', 'Roz subah 5 baje utho'], ['Sleep at 2 am daily', 'रोज़ रात 2 बजे सो', 'Roz raat 2 baje so']],
  [['Watch only old movies', 'सिर्फ़ पुरानी फ़िल्में देखो', 'Sirf purani movies dekho'], ['Watch only new movies', 'सिर्फ़ नई फ़िल्में देखो', 'Sirf nayi movies dekho']],
  [['Have no internet for a month', 'एक महीना बिना इंटरनेट', 'Ek mahina bina internet'], ['Have no sweets for a year', 'एक साल बिना मिठाई', 'Ek saal bina mithai']],
];
const WYR_FAMILY: Pair[] = [
  [['Cook dinner for the whole family', 'पूरे परिवार का खाना बनाओ', 'Poori family ka khana banao'], ['Wash all the dishes after', 'बाद में सारे बर्तन धोओ', 'Baad mein saare bartan dhoo']],
  [['Plan the next family trip', 'अगली फ़ैमिली ट्रिप प्लान करो', 'Agli family trip plan karo'], ['Pack for everyone', 'सबका सामान पैक करो', 'Sabka saamaan pack karo']],
  [['Be the eldest sibling', 'सबसे बड़े भाई-बहन बनो', 'Sabse bade sibling bano'], ['Be the youngest sibling', 'सबसे छोटे भाई-बहन बनो', 'Sabse chhote sibling bano']],
  [['Spend Diwali at home', 'दिवाली घर पर मनाओ', 'Diwali ghar pe manao'], ['Spend Diwali on a trip', 'दिवाली किसी ट्रिप पर मनाओ', 'Diwali trip pe manao']],
  [['Have a big joint family', 'बड़ा संयुक्त परिवार', 'Badi joint family'], ['Have a small family', 'छोटा परिवार', 'Chhoti family']],
  [['Learn Nani’s recipes', 'नानी की रेसिपी सीखो', 'Nani ki recipes seekho'], ['Learn Dadu’s stories', 'दादू की कहानियाँ सीखो', 'Dadu ki kahaniyan seekho']],
  [['Host every festival at your home', 'हर त्योहार अपने घर पर मनाओ', 'Har festival apne ghar pe host karo'], ['Visit a new relative every festival', 'हर त्योहार किसी नए रिश्तेदार के घर जाओ', 'Har festival naye rishtedaar ke ghar jao']],
  [['Sunday picnic', 'रविवार को पिकनिक', 'Sunday ko picnic'], ['Sunday movie at home', 'रविवार को घर पर मूवी', 'Sunday ko ghar pe movie']],
];
export const WYR = [...WYR_COMMON, ...WYR_FAMILY];

/* ---------- Imposter: category → [word, hint for the imposter] ---------- */
export interface ImpWord { w: T3 }
export const IMP_CATS: Record<string, { name: T3; hint: T3; words: T3[] }> = {
  food: { name: ['Food', 'खाना', 'Khana'], hint: ['Something you can eat', 'कुछ खाने की चीज़', 'Kuch khaane ki cheez'], words: [
    ['Samosa', 'समोसा', 'Samosa'], ['Biryani', 'बिरयानी', 'Biryani'], ['Pani puri', 'पानी पूरी', 'Pani puri'], ['Dosa', 'डोसा', 'Dosa'], ['Jalebi', 'जलेबी', 'Jalebi'],
    ['Pizza', 'पिज़्ज़ा', 'Pizza'], ['Momos', 'मोमोज़', 'Momos'], ['Rajma chawal', 'राजमा चावल', 'Rajma chawal'], ['Maggi', 'मैगी', 'Maggi'], ['Chole bhature', 'छोले भटूरे', 'Chole bhature'],
    ['Ice cream', 'आइसक्रीम', 'Ice cream'], ['Pav bhaji', 'पाव भाजी', 'Pav bhaji'], ['Gulab jamun', 'गुलाब जामुन', 'Gulab jamun'], ['Idli', 'इडली', 'Idli'], ['Paneer tikka', 'पनीर टिक्का', 'Paneer tikka']] },
  places: { name: ['Places', 'जगहें', 'Jagahein'], hint: ['A place you can go to', 'कोई जगह जहाँ जा सकते हैं', 'Koi jagah jahan ja sakte hain'], words: [
    ['Railway station', 'रेलवे स्टेशन', 'Railway station'], ['Hospital', 'अस्पताल', 'Hospital'], ['Cinema hall', 'सिनेमा हॉल', 'Cinema hall'], ['Beach', 'समुद्र तट', 'Beach'], ['Temple', 'मंदिर', 'Mandir'],
    ['School', 'स्कूल', 'School'], ['Airport', 'हवाई अड्डा', 'Airport'], ['Mall', 'मॉल', 'Mall'], ['Wedding hall', 'शादी का हॉल', 'Shaadi ka hall'], ['Gym', 'जिम', 'Gym'],
    ['Library', 'पुस्तकालय', 'Library'], ['Zoo', 'चिड़ियाघर', 'Zoo'], ['Vegetable market', 'सब्ज़ी मंडी', 'Sabzi mandi'], ['Hill station', 'हिल स्टेशन', 'Hill station'], ['Bank', 'बैंक', 'Bank']] },
  things: { name: ['Things at home', 'घर की चीज़ें', 'Ghar ki cheezein'], hint: ['Something you find at home', 'घर में मिलने वाली चीज़', 'Ghar mein milne wali cheez'], words: [
    ['Pressure cooker', 'प्रेशर कुकर', 'Pressure cooker'], ['Ceiling fan', 'पंखा', 'Pankha'], ['Remote', 'रिमोट', 'Remote'], ['Pillow', 'तकिया', 'Takiya'], ['Mirror', 'आईना', 'Aaina'],
    ['Broom', 'झाड़ू', 'Jhaadu'], ['Fridge', 'फ़्रिज', 'Fridge'], ['Umbrella', 'छाता', 'Chhata'], ['Toothbrush', 'टूथब्रश', 'Toothbrush'], ['Bucket', 'बाल्टी', 'Baalti'],
    ['Alarm clock', 'अलार्म घड़ी', 'Alarm ghadi'], ['Tiffin box', 'टिफ़िन', 'Tiffin'], ['Charger', 'चार्जर', 'Charger'], ['Sofa', 'सोफ़ा', 'Sofa'], ['Calendar', 'कैलेंडर', 'Calendar']] },
  jobs: { name: ['Jobs', 'पेशे', 'Kaam-dhanda'], hint: ['Something people do for work', 'लोग काम में क्या करते हैं', 'Log kaam mein kya karte hain'], words: [
    ['Doctor', 'डॉक्टर', 'Doctor'], ['Teacher', 'टीचर', 'Teacher'], ['Chef', 'रसोइया', 'Chef'], ['Pilot', 'पायलट', 'Pilot'], ['Police officer', 'पुलिस', 'Police'],
    ['Auto driver', 'ऑटो ड्राइवर', 'Auto driver'], ['Tailor', 'दर्ज़ी', 'Darzi'], ['Farmer', 'किसान', 'Kisaan'], ['Dentist', 'दाँतों का डॉक्टर', 'Dentist'], ['Photographer', 'फ़ोटोग्राफ़र', 'Photographer'],
    ['Barber', 'नाई', 'Naai'], ['Astronaut', 'अंतरिक्ष यात्री', 'Astronaut'], ['Lawyer', 'वकील', 'Vakeel'], ['Cricketer', 'क्रिकेटर', 'Cricketer'], ['Delivery person', 'डिलीवरी वाला', 'Delivery wala']] },
  animals: { name: ['Animals', 'जानवर', 'Jaanwar'], hint: ['An animal', 'कोई जानवर', 'Koi jaanwar'], words: [
    ['Elephant', 'हाथी', 'Haathi'], ['Peacock', 'मोर', 'Mor'], ['Cow', 'गाय', 'Gaay'], ['Monkey', 'बंदर', 'Bandar'], ['Tiger', 'बाघ', 'Baagh'],
    ['Parrot', 'तोता', 'Tota'], ['Camel', 'ऊँट', 'Oont'], ['Dog', 'कुत्ता', 'Kutta'], ['Crocodile', 'मगरमच्छ', 'Magarmachh'], ['Butterfly', 'तितली', 'Titli'],
    ['Snake', 'साँप', 'Saanp'], ['Giraffe', 'जिराफ़', 'Giraffe'], ['Lizard', 'छिपकली', 'Chhipkali'], ['Owl', 'उल्लू', 'Ullu'], ['Horse', 'घोड़ा', 'Ghoda']] },
};

/* ---------- Word guess (hangman style). Words use A–Z only. ---------- */
export const GUESS: Record<'en' | 'hg', { cat: string; words: string[] }[]> = {
  en: [
    { cat: 'Food', words: ['SANDWICH', 'PANCAKE', 'NOODLES', 'MANGO', 'POPCORN', 'CHOCOLATE', 'BURGER', 'COOKIE'] },
    { cat: 'Animals', words: ['ELEPHANT', 'GIRAFFE', 'PENGUIN', 'KANGAROO', 'DOLPHIN', 'RABBIT', 'TORTOISE', 'PEACOCK'] },
    { cat: 'Around the house', words: ['PILLOW', 'BLANKET', 'KETTLE', 'MIRROR', 'WINDOW', 'CURTAIN', 'BUCKET', 'LADDER'] },
    { cat: 'Sports', words: ['CRICKET', 'FOOTBALL', 'BADMINTON', 'HOCKEY', 'KABADDI', 'TENNIS', 'CHESS', 'CYCLING'] },
  ],
  hg: [
    { cat: 'Khana', words: ['SAMOSA', 'BIRYANI', 'JALEBI', 'PARATHA', 'RASGULLA', 'PAKODA', 'KHICHDI', 'DHOKLA'] },
    { cat: 'Jaanwar', words: ['HAATHI', 'BANDAR', 'TITLI', 'CHHIPKALI', 'KABOOTAR', 'MACHHLI', 'GHODA', 'BILLI'] },
    { cat: 'Ghar ki cheezein', words: ['PANKHA', 'TAKIYA', 'JHAADU', 'BAALTI', 'CHHATA', 'KURSI', 'CHAADAR', 'DARWAZA'] },
    { cat: 'Tyohaar', words: ['DIWALI', 'HOLI', 'RAKHI', 'LOHRI', 'PONGAL', 'NAVRATRI', 'DUSSEHRA', 'BAISAKHI'] },
  ],
};
