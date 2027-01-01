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
const WYR_COUPLE: Pair[] = [
  [['A surprise date every month', 'हर महीने एक सरप्राइज़ डेट', 'Har mahine ek surprise date'], ['One big trip every year', 'हर साल एक बड़ी ट्रिप', 'Har saal ek badi trip']],
  [['Cook together', 'साथ में खाना बनाओ', 'Saath mein khana banao'], ['Order in together', 'साथ में खाना मँगाओ', 'Saath mein order karo']],
  [['Slow-dance in the kitchen', 'किचन में धीमा डांस', 'Kitchen mein slow dance'], ['Sing a duet in the car', 'कार में साथ गाना', 'Car mein duet gaana']],
  [['Get matching outfits', 'एक जैसे कपड़े पहनो', 'Matching outfits pehno'], ['Get matching phone covers', 'एक जैसे फ़ोन कवर लो', 'Matching phone covers lo']],
  [['Watch the sunrise together', 'साथ में सूर्योदय देखो', 'Saath mein sunrise dekho'], ['Watch the stars together', 'साथ में तारे देखो', 'Saath mein taare dekho']],
  [['Write each other letters', 'एक-दूसरे को चिट्ठी लिखो', 'Ek doosre ko letter likho'], ['Make each other playlists', 'एक-दूसरे के लिए प्लेलिस्ट बनाओ', 'Ek doosre ke liye playlist banao']],
  [['Re-live your first date', 'पहली डेट दोबारा जियो', 'First date dobara jiyo'], ['Plan your dream date', 'अपनी ड्रीम डेट प्लान करो', 'Apni dream date plan karo']],
  [['Always pick the movie', 'हमेशा फ़िल्म तुम चुनो', 'Hamesha movie tum chuno'], ['Always pick the food', 'हमेशा खाना तुम चुनो', 'Hamesha khana tum chuno']],
];
export const WYR = { family: [...WYR_COMMON, ...WYR_FAMILY], couple: [...WYR_COMMON, ...WYR_COUPLE] };

/* ---------- Couple / family quiz: question + 4 options ---------- */
export interface QuizQ { q: T3; o: [T3, T3, T3, T3] }
const Q_COMMON: QuizQ[] = [
  { q: ['My favourite snack is…', 'मेरा पसंदीदा नाश्ता है…', 'Mera favourite snack hai…'], o: [['Samosa', 'समोसा', 'Samosa'], ['Pani puri', 'पानी पूरी', 'Pani puri'], ['Chips', 'चिप्स', 'Chips'], ['Something sweet', 'कुछ मीठा', 'Kuch meetha']] },
  { q: ['My ideal Sunday is…', 'मेरा आदर्श रविवार है…', 'Mera ideal Sunday hai…'], o: [['Sleeping in', 'देर तक सोना', 'Der tak sona'], ['Going out', 'बाहर घूमना', 'Bahar ghoomna'], ['Movies at home', 'घर पर फ़िल्में', 'Ghar pe movies'], ['Cooking something new', 'कुछ नया बनाना', 'Kuch naya banana']] },
  { q: ['When I’m upset, I…', 'जब मैं परेशान होता/होती हूँ, तो…', 'Jab main upset hota/hoti hoon, toh…'], o: [['Go quiet', 'चुप हो जाता/जाती हूँ', 'Chup ho jata/jati hoon'], ['Talk it out', 'बात कर लेता/लेती हूँ', 'Baat kar leta/leti hoon'], ['Eat something', 'कुछ खा लेता/लेती हूँ', 'Kuch kha leta/leti hoon'], ['Sleep', 'सो जाता/जाती हूँ', 'So jata/jati hoon']] },
  { q: ['My dream holiday is…', 'मेरी सपनों की छुट्टी है…', 'Meri dream holiday hai…'], o: [['Mountains', 'पहाड़', 'Pahad'], ['Beach', 'समुद्र तट', 'Beach'], ['A new city abroad', 'विदेश का कोई शहर', 'Abroad ka koi sheher'], ['Home with family', 'घर पर परिवार के साथ', 'Ghar pe family ke saath']] },
  { q: ['I can’t live without my…', 'मैं इसके बिना नहीं रह सकता/सकती…', 'Main iske bina nahi reh sakta/sakti…'], o: [['Phone', 'फ़ोन', 'Phone'], ['Tea or coffee', 'चाय या कॉफ़ी', 'Chai ya coffee'], ['Music', 'संगीत', 'Music'], ['Sleep', 'नींद', 'Neend']] },
  { q: ['My favourite festival is…', 'मेरा पसंदीदा त्योहार है…', 'Mera favourite festival hai…'], o: [['Diwali', 'दिवाली', 'Diwali'], ['Holi', 'होली', 'Holi'], ['Eid / Christmas', 'ईद / क्रिसमस', 'Eid / Christmas'], ['My birthday', 'मेरा जन्मदिन', 'Mera birthday']] },
  { q: ['I’m most scared of…', 'मुझे सबसे ज़्यादा डर लगता है…', 'Mujhe sabse zyada darr lagta hai…'], o: [['Heights', 'ऊँचाई से', 'Height se'], ['Insects', 'कीड़ों से', 'Keedon se'], ['The dark', 'अँधेरे से', 'Andhere se'], ['Exams / reviews', 'परीक्षा / रिव्यू से', 'Exam / review se']] },
  { q: ['My go-to order is…', 'मेरा पक्का ऑर्डर है…', 'Mera pakka order hai…'], o: [['Biryani', 'बिरयानी', 'Biryani'], ['Pizza', 'पिज़्ज़ा', 'Pizza'], ['Thali', 'थाली', 'Thali'], ['Chinese', 'चाइनीज़', 'Chinese']] },
  { q: ['Morning person or night owl?', 'सुबह वाले या रात वाले?', 'Morning person ya night owl?'], o: [['Early bird', 'सुबह जल्दी', 'Subah jaldi'], ['Night owl', 'रात का उल्लू', 'Night owl'], ['Depends on the day', 'दिन पर निर्भर', 'Din pe depend'], ['Always sleepy', 'हमेशा नींद में', 'Hamesha neend mein']] },
  { q: ['My superpower would be…', 'मेरी सुपरपावर होगी…', 'Meri superpower hogi…'], o: [['Flying', 'उड़ना', 'Udna'], ['Teleporting', 'पल में कहीं भी पहुँचना', 'Teleport karna'], ['Reading minds', 'मन पढ़ना', 'Mind read karna'], ['Stopping time', 'समय रोकना', 'Time rokna']] },
];
const Q_COUPLE: QuizQ[] = [
  { q: ['My favourite way to spend time together is…', 'साथ में समय बिताने का मेरा पसंदीदा तरीका…', 'Saath time spend karne ka mera favourite tareeka…'], o: [['Long walks', 'लंबी सैर', 'Lambi walk'], ['Food dates', 'खाने की डेट', 'Food dates'], ['Movies', 'फ़िल्में', 'Movies'], ['Just talking', 'बस बातें', 'Bas baatein']] },
  { q: ['The best gift for me is…', 'मेरे लिए सबसे अच्छा तोहफ़ा…', 'Mere liye best gift…'], o: [['Something handmade', 'हाथ से बना कुछ', 'Handmade kuch'], ['A surprise trip', 'सरप्राइज़ ट्रिप', 'Surprise trip'], ['Flowers', 'फूल', 'Phool'], ['Your time', 'तुम्हारा समय', 'Tumhara time']] },
  { q: ['What I first noticed about you…', 'तुम्हारी पहली बात जो मैंने देखी…', 'Tumhare baare mein pehli cheez jo notice ki…'], o: [['Smile', 'मुस्कान', 'Smile'], ['Eyes', 'आँखें', 'Aankhein'], ['Sense of humour', 'मज़ाकिया अंदाज़', 'Sense of humour'], ['Style', 'स्टाइल', 'Style']] },
  { q: ['Our song would be…', 'हमारा गाना होगा…', 'Hamara gaana hoga…'], o: [['A romantic classic', 'पुराना रोमांटिक गाना', 'Purana romantic gaana'], ['A party song', 'पार्टी गाना', 'Party song'], ['An English song', 'अंग्रेज़ी गाना', 'English song'], ['Whatever’s on the radio', 'जो रेडियो पर चले', 'Jo radio pe chale']] },
  { q: ['After a fight, I want you to…', 'झगड़े के बाद मैं चाहता/चाहती हूँ कि तुम…', 'Fight ke baad main chahta/chahti hoon tum…'], o: [['Say sorry first', 'पहले सॉरी बोलो', 'Pehle sorry bolo'], ['Give me space', 'मुझे थोड़ा समय दो', 'Mujhe thoda space do'], ['Hug me', 'गले लगाओ', 'Hug karo'], ['Bring food', 'खाना ले आओ', 'Khana le aao']] },
];
const Q_FAMILY: QuizQ[] = [
  { q: ['The family member I call most is…', 'परिवार में सबसे ज़्यादा फ़ोन मैं करता/करती हूँ…', 'Family mein sabse zyada call main karta/karti hoon…'], o: [['Mummy', 'मम्मी', 'Mummy'], ['Papa', 'पापा', 'Papa'], ['Sibling', 'भाई/बहन', 'Bhai/Behen'], ['Grandparents', 'दादा-दादी / नाना-नानी', 'Dada-dadi / Nana-nani']] },
  { q: ['My favourite home dish is…', 'घर की मेरी पसंदीदा डिश…', 'Ghar ki meri favourite dish…'], o: [['Rajma chawal', 'राजमा चावल', 'Rajma chawal'], ['Aloo paratha', 'आलू पराठा', 'Aloo paratha'], ['Dal tadka', 'दाल तड़का', 'Dal tadka'], ['Kheer', 'खीर', 'Kheer']] },
  { q: ['At family functions, I’m the one who…', 'फ़ैमिली फ़ंक्शन में मैं वो हूँ जो…', 'Family function mein main woh hoon jo…'], o: [['Dances first', 'सबसे पहले नाचता/नाचती है', 'Sabse pehle naachta/naachti hai'], ['Sits with the food', 'खाने के पास बैठा/बैठी रहता/रहती है', 'Khane ke paas baitha/baithi rehta/rehti hai'], ['Takes photos', 'फ़ोटो खींचता/खींचती है', 'Photos kheenchta/kheenchti hai'], ['Helps in the kitchen', 'किचन में मदद करता/करती है', 'Kitchen mein help karta/karti hai']] },
  { q: ['The family trip I remember most…', 'परिवार की वो ट्रिप जो सबसे याद है…', 'Family trip jo sabse yaad hai…'], o: [['A hill station', 'हिल स्टेशन', 'Hill station'], ['A pilgrimage', 'तीर्थ यात्रा', 'Teerth yatra'], ['A wedding trip', 'शादी वाली ट्रिप', 'Shaadi wali trip'], ['A train journey', 'ट्रेन का सफ़र', 'Train ka safar']] },
  { q: ['My childhood dream job was…', 'बचपन में मेरा सपना था बनना…', 'Bachpan mein banna chahta/chahti tha/thi…'], o: [['Doctor', 'डॉक्टर', 'Doctor'], ['Pilot', 'पायलट', 'Pilot'], ['Teacher', 'टीचर', 'Teacher'], ['Cricketer / actor', 'क्रिकेटर / एक्टर', 'Cricketer / actor']] },
];
export const QUIZ = { couple: [...Q_COMMON, ...Q_COUPLE], family: [...Q_COMMON, ...Q_FAMILY] };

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
