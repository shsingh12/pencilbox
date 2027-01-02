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

/* ---------- Imposter: category → English words; the imposter gets only the hint ---------- */
const E = (x: string): T3 => [x, x, x];
export const IMP_CATS: Record<string, { name: T3; hint: T3; words: T3[] }> = {
  food: { name: E('Food'), hint: E('Something you can eat'), words: ["Pizza", "Burger", "Sandwich", "Pancake", "Popcorn", "Chocolate", "Ice cream", "Noodles", "Cupcake", "Doughnut", "Cheese", "Omelette", "French fries", "Hot dog", "Salad", "Soup", "Cookie", "Waffle", "Spaghetti", "Honey", "Pineapple", "Watermelon", "Banana", "Strawberry"].map(E) },
  places: { name: E('Places'), hint: E('A place you can go to'), words: ["Airport", "Hospital", "Beach", "Library", "Museum", "Zoo", "Cinema", "Supermarket", "Gym", "Bank", "Bakery", "Train station", "Swimming pool", "Stadium", "Castle", "Desert", "Forest", "Island", "Farm", "Hotel", "Park", "School", "Post office", "Theme park"].map(E) },
  home: { name: E('Around the house'), hint: E('Something you find at home'), words: ["Pillow", "Mirror", "Umbrella", "Toothbrush", "Fridge", "Sofa", "Television", "Candle", "Blanket", "Clock", "Kettle", "Ladder", "Bucket", "Curtain", "Lamp", "Doorbell", "Teapot", "Towel", "Remote control", "Washing machine", "Bookshelf", "Frying pan", "Alarm clock", "Laptop"].map(E) },
  jobs: { name: E('Jobs'), hint: E('Something people do for work'), words: ["Doctor", "Teacher", "Chef", "Pilot", "Police officer", "Firefighter", "Farmer", "Dentist", "Photographer", "Astronaut", "Lawyer", "Nurse", "Plumber", "Painter", "Journalist", "Scientist", "Singer", "Magician", "Detective", "Tailor", "Architect", "Lifeguard", "Mechanic", "Librarian"].map(E) },
  animals: { name: E('Animals'), hint: E('An animal'), words: ["Elephant", "Peacock", "Giraffe", "Penguin", "Kangaroo", "Dolphin", "Tiger", "Monkey", "Parrot", "Camel", "Crocodile", "Butterfly", "Octopus", "Owl", "Zebra", "Rabbit", "Tortoise", "Shark", "Squirrel", "Bat", "Panda", "Horse", "Frog", "Eagle"].map(E) },
  sports: { name: E('Sports & games'), hint: E('A sport or game'), words: ["Cricket", "Football", "Tennis", "Badminton", "Basketball", "Chess", "Swimming", "Boxing", "Golf", "Cycling", "Skating", "Bowling", "Volleyball", "Table tennis", "Hockey", "Surfing", "Skiing", "Archery", "Wrestling", "Marathon", "Carrom", "Hide and seek", "Ludo", "Karate"].map(E) },
  travel: { name: E('Transport'), hint: E('A way to get around'), words: ["Bicycle", "Helicopter", "Submarine", "Rocket", "Taxi", "Train", "Ship", "Motorbike", "Scooter", "Tractor", "Ambulance", "Fire engine", "Hot air balloon", "Canoe", "Tram", "School bus", "Skateboard", "Cable car", "Jet ski", "Yacht", "Truck", "Sailboat", "Limousine", "Airplane"].map(E) },
  things: { name: E('Everyday things'), hint: E('Something you use every day'), words: ["Sunglasses", "Backpack", "Wallet", "Headphones", "Umbrella", "Watch", "Pencil", "Scissors", "Key", "Camera", "Shoes", "Comb", "Water bottle", "Notebook", "Toothpaste", "Charger", "Glasses", "Hat", "Gloves", "Passport", "Calculator", "Stapler", "Ring", "Perfume"].map(E) },
  weather: { name: E('Nature'), hint: E('Something in nature'), words: ["Rainbow", "Volcano", "Waterfall", "Thunder", "Snowflake", "Moon", "Sunset", "Glacier", "Cave", "River", "Mountain", "Storm", "Tornado", "Cloud", "Earthquake", "Lightning", "Fog", "Ocean", "Star", "Lake", "Sunflower", "Cactus", "Coral reef", "Comet"].map(E) },
  party: { name: E('Party & celebrations'), hint: E('Something at a party'), words: ["Balloon", "Birthday cake", "Fireworks", "Gift", "Candle", "Confetti", "Music", "Dance floor", "Costume", "Mask", "Cupcake", "Karaoke", "Party hat", "Selfie", "Invitation", "Magician", "DJ", "Photo booth", "Piñata", "Lanterns", "Pizza party", "Sparkler", "Streamers", "Wedding"].map(E) },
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
