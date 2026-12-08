import type { LText } from '../i18n/ui';

export interface Episode {
  id: string;
  title: LText;
}

export interface Prophet {
  id: string;
  /** Traditional order, 1 = Adam. Exact chronology is not known. */
  order: number;
  name: LText;
  /** The prophet's name in Arabic script, used as calligraphic display. */
  arabic: string;
  hook: LText;
  /** Key surahs where the story is told. */
  surahs: number[];
  episodes: Episode[];
}

/** Honorific shown after a prophet's name. */
export function honorific(p: Prophet, locale: 'en' | 'ur' | 'ar'): string {
  if (p.id === 'muhammad') return 'ﷺ';
  return locale === 'en' ? '(AS)' : 'عليه السلام';
}

export const prophets: Prophet[] = [
  {
    id: 'adam', order: 1, arabic: 'آدم',
    name: { en: 'Adam', ur: 'آدم', ar: 'آدم' },
    hook: {
      en: 'The first human, taught the names of all things — and the first to repent.',
      ur: 'پہلے انسان، جنہیں تمام چیزوں کے نام سکھائے گئے — اور جنہوں نے سب سے پہلے توبہ کی۔',
      ar: 'أول البشر، عُلِّم الأسماء كلها، وأول من تاب.',
    },
    surahs: [2, 7, 20],
    episodes: [
      { id: 'creation', title: { en: 'Creation', ur: 'تخلیق', ar: 'الخلق' } },
      { id: 'the-names', title: { en: 'The names', ur: 'اسماء کی تعلیم', ar: 'تعليم الأسماء' } },
      { id: 'iblis', title: { en: 'Iblis refuses', ur: 'ابلیس کا انکار', ar: 'إباء إبليس' } },
      { id: 'the-garden', title: { en: 'The Garden', ur: 'جنت', ar: 'الجنة' } },
    ],
  },
  {
    id: 'idris', order: 2, arabic: 'إدريس',
    name: { en: 'Idris', ur: 'ادریس', ar: 'إدريس' },
    hook: {
      en: 'A man of truth, raised to a high station.',
      ur: 'سچائی کے پیکر، جنہیں بلند مقام عطا ہوا۔',
      ar: 'صدّيقٌ نبيّ، رُفع مكانًا عليًّا.',
    },
    surahs: [19, 21],
    episodes: [
      { id: 'high-station', title: { en: 'A high station', ur: 'بلند مقام', ar: 'المكان العلي' } },
    ],
  },
  {
    id: 'nuh', order: 3, arabic: 'نوح',
    name: { en: 'Nuh', ur: 'نوح', ar: 'نوح' },
    hook: {
      en: '950 years among his people — then the Ark and the Flood.',
      ur: '۹۵۰ برس اپنی قوم میں رہے — پھر کشتی اور طوفان۔',
      ar: 'لبث في قومه ألف سنة إلا خمسين عامًا، ثم كانت السفينة والطوفان.',
    },
    surahs: [11, 71, 23],
    episodes: [
      { id: 'the-call', title: { en: 'The call', ur: 'دعوت', ar: 'الدعوة' } },
      { id: 'the-ark', title: { en: 'Building the Ark', ur: 'کشتی کی تیاری', ar: 'صنع السفينة' } },
      { id: 'the-flood', title: { en: 'The Flood', ur: 'طوفان', ar: 'الطوفان' } },
      { id: 'mount-judi', title: { en: 'Mount Judi', ur: 'جودی پہاڑ', ar: 'الجودي' } },
    ],
  },
  {
    id: 'hud', order: 4, arabic: 'هود',
    name: { en: 'Hud', ur: 'ہود', ar: 'هود' },
    hook: {
      en: 'Sent to ʿĀd, builders of towering monuments, who thought no one was stronger.',
      ur: 'قومِ عاد کی طرف بھیجے گئے، جو سمجھتے تھے کہ ان سے زیادہ طاقتور کوئی نہیں۔',
      ar: 'أُرسل إلى عاد، أصحاب العماد الذين قالوا: من أشدّ منا قوة؟',
    },
    surahs: [11, 26, 46],
    episodes: [
      { id: 'ad', title: { en: 'The people of ʿĀd', ur: 'قومِ عاد', ar: 'قوم عاد' } },
      { id: 'the-wind', title: { en: 'The furious wind', ur: 'تند ہوا', ar: 'الريح العقيم' } },
    ],
  },
  {
    id: 'salih', order: 5, arabic: 'صالح',
    name: { en: 'Salih', ur: 'صالح', ar: 'صالح' },
    hook: {
      en: 'Thamud carved homes from mountains and asked for a sign — a she-camel.',
      ur: 'ثمود پہاڑوں کو تراش کر گھر بناتے تھے، انہوں نے نشانی مانگی — ایک اونٹنی۔',
      ar: 'ثمود نحتوا من الجبال بيوتًا، وطلبوا آية فكانت الناقة.',
    },
    surahs: [7, 11, 26],
    episodes: [
      { id: 'thamud', title: { en: 'Thamud', ur: 'ثمود', ar: 'ثمود' } },
      { id: 'she-camel', title: { en: 'The she-camel', ur: 'اونٹنی', ar: 'الناقة' } },
      { id: 'the-blast', title: { en: 'The blast', ur: 'چنگھاڑ', ar: 'الصيحة' } },
    ],
  },
  {
    id: 'ibrahim', order: 6, arabic: 'إبراهيم',
    name: { en: 'Ibrahim', ur: 'ابراہیم', ar: 'إبراهيم' },
    hook: {
      en: 'He broke the idols, was thrown into a fire — and the fire was made cool.',
      ur: 'بت توڑے، آگ میں ڈالے گئے — اور آگ ٹھنڈی کر دی گئی۔',
      ar: 'حطّم الأصنام وأُلقي في النار، فكانت بردًا وسلامًا.',
    },
    surahs: [6, 21, 37, 14],
    episodes: [
      { id: 'stars', title: { en: 'The star, moon and sun', ur: 'ستارہ، چاند اور سورج', ar: 'الكوكب والقمر والشمس' } },
      { id: 'idols', title: { en: 'The idols', ur: 'بت', ar: 'الأصنام' } },
      { id: 'the-fire', title: { en: 'The fire', ur: 'آگ', ar: 'النار' } },
      { id: 'the-sacrifice', title: { en: 'The sacrifice', ur: 'قربانی', ar: 'الذبح' } },
      { id: 'the-kaaba', title: { en: 'Raising the Kaʿbah', ur: 'تعمیرِ کعبہ', ar: 'بناء الكعبة' } },
    ],
  },
  {
    id: 'lut', order: 7, arabic: 'لوط',
    name: { en: 'Lut', ur: 'لوط', ar: 'لوط' },
    hook: {
      en: 'One household of believers in a city that refused to listen.',
      ur: 'ایک ایسی بستی میں اہلِ ایمان کا ایک گھرانہ جو سننے کو تیار نہ تھی۔',
      ar: 'بيتٌ من المؤمنين في قرية أبت أن تسمع.',
    },
    surahs: [11, 15, 26],
    episodes: [
      { id: 'the-guests', title: { en: 'The guests', ur: 'مہمان', ar: 'الضيوف' } },
      { id: 'leaving-at-night', title: { en: 'Leaving by night', ur: 'رات کو روانگی', ar: 'السُّرى بالليل' } },
    ],
  },
  {
    id: 'ismail', order: 8, arabic: 'إسماعيل',
    name: { en: 'Ismail', ur: 'اسماعیل', ar: 'إسماعيل' },
    hook: {
      en: 'Left as a baby in a barren valley that became Makkah.',
      ur: 'بچپن میں ایک بے آب و گیاہ وادی میں چھوڑے گئے جو مکہ بن گئی۔',
      ar: 'تُرك رضيعًا بوادٍ غير ذي زرع، فصار مكة.',
    },
    surahs: [2, 14, 37],
    episodes: [
      { id: 'zamzam', title: { en: 'Zamzam', ur: 'زمزم', ar: 'زمزم' } },
      { id: 'the-sacrifice', title: { en: 'The sacrifice', ur: 'قربانی', ar: 'الذبح' } },
      { id: 'the-kaaba', title: { en: 'Raising the Kaʿbah', ur: 'تعمیرِ کعبہ', ar: 'بناء الكعبة' } },
    ],
  },
  {
    id: 'ishaq', order: 9, arabic: 'إسحاق',
    name: { en: 'Ishaq', ur: 'اسحاق', ar: 'إسحاق' },
    hook: {
      en: 'Glad tidings brought by angels to an elderly couple.',
      ur: 'فرشتوں کی لائی ہوئی خوشخبری، ایک عمر رسیدہ جوڑے کے لیے۔',
      ar: 'بشارةٌ حملتها الملائكة إلى شيخين كبيرين.',
    },
    surahs: [11, 37, 51],
    episodes: [
      { id: 'glad-tidings', title: { en: 'Glad tidings', ur: 'خوشخبری', ar: 'البشارة' } },
    ],
  },
  {
    id: 'yaqub', order: 10, arabic: 'يعقوب',
    name: { en: 'Yaqub', ur: 'یعقوب', ar: 'يعقوب' },
    hook: {
      en: 'He lost his beloved son and answered with “beautiful patience.”',
      ur: 'اپنے پیارے بیٹے سے بچھڑے اور ”صبرِ جمیل“ سے جواب دیا۔',
      ar: 'فقد ابنه الحبيب فقال: فصبرٌ جميل.',
    },
    surahs: [12, 2],
    episodes: [
      { id: 'beautiful-patience', title: { en: 'Beautiful patience', ur: 'صبرِ جمیل', ar: 'الصبر الجميل' } },
      { id: 'the-shirt', title: { en: 'The shirt', ur: 'قمیص', ar: 'القميص' } },
    ],
  },
  {
    id: 'yusuf', order: 11, arabic: 'يوسف',
    name: { en: 'Yusuf', ur: 'یوسف', ar: 'يوسف' },
    hook: {
      en: 'From the bottom of a well to the treasuries of Egypt — “the best of stories.”',
      ur: 'کنویں کی تہہ سے مصر کے خزانوں تک — ”بہترین قصہ“۔',
      ar: 'من غيابة الجبّ إلى خزائن مصر — أحسن القصص.',
    },
    surahs: [12],
    episodes: [
      { id: 'the-dream', title: { en: 'The dream', ur: 'خواب', ar: 'الرؤيا' } },
      { id: 'the-well', title: { en: 'The well', ur: 'کنواں', ar: 'الجبّ' } },
      { id: 'the-prison', title: { en: 'The prison', ur: 'قید خانہ', ar: 'السجن' } },
      { id: 'the-kings-dream', title: { en: 'The king’s dream', ur: 'بادشاہ کا خواب', ar: 'رؤيا الملك' } },
      { id: 'reunion', title: { en: 'Reunion', ur: 'ملاپ', ar: 'اللقاء' } },
    ],
  },
  {
    id: 'ayyub', order: 12, arabic: 'أيوب',
    name: { en: 'Ayyub', ur: 'ایوب', ar: 'أيوب' },
    hook: {
      en: 'Tested with loss and illness, he never stopped calling on his Lord.',
      ur: 'مال اور صحت کی آزمائش میں بھی اپنے رب کو پکارتے رہے۔',
      ar: 'ابتُلي في ماله وبدنه فما انقطع عن دعاء ربه.',
    },
    surahs: [21, 38],
    episodes: [
      { id: 'the-trial', title: { en: 'The trial', ur: 'آزمائش', ar: 'البلاء' } },
      { id: 'the-spring', title: { en: 'The spring', ur: 'چشمہ', ar: 'العين' } },
    ],
  },
  {
    id: 'shuaib', order: 13, arabic: 'شعيب',
    name: { en: 'Shuʿayb', ur: 'شعیب', ar: 'شعيب' },
    hook: {
      en: 'Sent to Madyan, a people who cheated in weights and measures.',
      ur: 'اہلِ مدین کی طرف بھیجے گئے جو ناپ تول میں کمی کرتے تھے۔',
      ar: 'أُرسل إلى مدين الذين كانوا يُخسرون الكيل والميزان.',
    },
    surahs: [7, 11, 26],
    episodes: [
      { id: 'fair-measure', title: { en: 'Fair measure', ur: 'پورا ناپ تول', ar: 'الكيل والميزان' } },
      { id: 'the-shadow', title: { en: 'The day of the shadow', ur: 'سائبان کا دن', ar: 'يوم الظلة' } },
    ],
  },
  {
    id: 'musa', order: 14, arabic: 'موسى',
    name: { en: 'Musa', ur: 'موسیٰ', ar: 'موسى' },
    hook: {
      en: 'A baby set adrift on the Nile grows up to stand before the most powerful king on earth.',
      ur: 'دریائے نیل میں بہایا گیا ایک بچہ، جو بڑا ہو کر روئے زمین کے سب سے طاقتور بادشاہ کے سامنے کھڑا ہوا۔',
      ar: 'رضيعٌ أُلقي في اليمّ، كبر ليقف أمام أعتى ملوك الأرض.',
    },
    surahs: [20, 28, 26, 7],
    episodes: [
      { id: 'the-nile', title: { en: 'The basket on the Nile', ur: 'دریا میں صندوق', ar: 'التابوت في اليمّ' } },
      { id: 'madyan', title: { en: 'Flight to Madyan', ur: 'مدین کی طرف', ar: 'الخروج إلى مدين' } },
      { id: 'pharaoh', title: { en: 'Fire, staff and Pharaoh', ur: 'آگ، عصا اور فرعون', ar: 'النار والعصا وفرعون' } },
      { id: 'the-sea', title: { en: 'The parting of the sea', ur: 'سمندر کا پھٹنا', ar: 'انفلاق البحر' } },
      { id: 'the-calf', title: { en: 'The Tablets and the calf', ur: 'تختیاں اور بچھڑا', ar: 'الألواح والعجل' } },
    ],
  },
  {
    id: 'harun', order: 15, arabic: 'هارون',
    name: { en: 'Harun', ur: 'ہارون', ar: 'هارون' },
    hook: {
      en: 'The eloquent brother, given as a helper when Musa asked for one.',
      ur: 'فصیح بھائی، جنہیں موسیٰؑ کی دعا پر ان کا مددگار بنایا گیا۔',
      ar: 'الأخ الأفصح لسانًا، جُعل وزيرًا لموسى حين دعا.',
    },
    surahs: [20, 28],
    episodes: [
      { id: 'the-helper', title: { en: 'The helper', ur: 'مددگار', ar: 'الوزير' } },
      { id: 'the-calf', title: { en: 'Facing the calf', ur: 'بچھڑے کا فتنہ', ar: 'فتنة العجل' } },
    ],
  },
  {
    id: 'dhulkifl', order: 16, arabic: 'ذو الكفل',
    name: { en: 'Dhul-Kifl', ur: 'ذوالکفل', ar: 'ذو الكفل' },
    hook: {
      en: 'Named among the patient and the best.',
      ur: 'صابرین اور بہترین لوگوں میں شمار۔',
      ar: 'من الصابرين ومن الأخيار.',
    },
    surahs: [21, 38],
    episodes: [
      { id: 'the-patient', title: { en: 'Among the patient', ur: 'صابرین میں', ar: 'من الصابرين' } },
    ],
  },
  {
    id: 'dawud', order: 17, arabic: 'داود',
    name: { en: 'Dawud', ur: 'داؤد', ar: 'داود' },
    hook: {
      en: 'A young man who faced Jalut, later a king whose praises the mountains echoed.',
      ur: 'ایک نوجوان جس نے جالوت کا مقابلہ کیا، بعد میں بادشاہ بنے جن کے ساتھ پہاڑ تسبیح کرتے۔',
      ar: 'فتىً واجه جالوت، ثم صار ملكًا تؤوّب معه الجبال.',
    },
    surahs: [2, 21, 34, 38],
    episodes: [
      { id: 'jalut', title: { en: 'Facing Jalut', ur: 'جالوت کا مقابلہ', ar: 'قتل جالوت' } },
      { id: 'the-mountains', title: { en: 'The mountains sing', ur: 'پہاڑوں کی تسبیح', ar: 'تأويب الجبال' } },
      { id: 'iron', title: { en: 'Iron made soft', ur: 'نرم لوہا', ar: 'إلانة الحديد' } },
    ],
  },
  {
    id: 'sulayman', order: 18, arabic: 'سليمان',
    name: { en: 'Sulayman', ur: 'سلیمان', ar: 'سليمان' },
    hook: {
      en: 'He understood the speech of birds and ants, and commanded the wind.',
      ur: 'پرندوں اور چیونٹیوں کی بولی سمجھتے تھے، اور ہوا ان کے تابع تھی۔',
      ar: 'عُلِّم منطق الطير وسمع النملة، وسُخّرت له الريح.',
    },
    surahs: [27, 34, 38],
    episodes: [
      { id: 'the-ant', title: { en: 'The valley of ants', ur: 'چیونٹیوں کی وادی', ar: 'وادي النمل' } },
      { id: 'the-hoopoe', title: { en: 'The hoopoe', ur: 'ہُدہُد', ar: 'الهدهد' } },
      { id: 'queen-of-sheba', title: { en: 'The Queen of Sabaʾ', ur: 'ملکۂ سبا', ar: 'ملكة سبأ' } },
      { id: 'the-staff', title: { en: 'The staff and the termite', ur: 'عصا اور دیمک', ar: 'المنسأة ودابة الأرض' } },
    ],
  },
  {
    id: 'ilyas', order: 19, arabic: 'إلياس',
    name: { en: 'Ilyas', ur: 'الیاس', ar: 'إلياس' },
    hook: {
      en: '“Do you call upon Baʿl and leave the best of creators?”',
      ur: '”کیا تم بعل کو پکارتے ہو اور بہترین خالق کو چھوڑ دیتے ہو؟“',
      ar: 'أتدعون بعلًا وتذرون أحسن الخالقين؟',
    },
    surahs: [37],
    episodes: [
      { id: 'baal', title: { en: 'Against Baʿl', ur: 'بعل کے خلاف', ar: 'في وجه بعل' } },
    ],
  },
  {
    id: 'alyasa', order: 20, arabic: 'اليسع',
    name: { en: 'Al-Yasaʿ', ur: 'الیسع', ar: 'اليسع' },
    hook: {
      en: 'Counted among the best, favoured above the worlds.',
      ur: 'بہترین لوگوں میں شمار، جنہیں جہانوں پر فضیلت دی گئی۔',
      ar: 'من الأخيار، فُضّل على العالمين.',
    },
    surahs: [6, 38],
    episodes: [
      { id: 'the-best', title: { en: 'Among the best', ur: 'بہترین لوگوں میں', ar: 'من الأخيار' } },
    ],
  },
  {
    id: 'yunus', order: 21, arabic: 'يونس',
    name: { en: 'Yunus', ur: 'یونس', ar: 'يونس' },
    hook: {
      en: 'Swallowed by a whale, he called out from three darknesses.',
      ur: 'مچھلی نے نگل لیا، تو اندھیروں میں سے پکارا۔',
      ar: 'التقمه الحوت فنادى في الظلمات.',
    },
    surahs: [10, 21, 37],
    episodes: [
      { id: 'the-ship', title: { en: 'The ship', ur: 'کشتی', ar: 'الفلك' } },
      { id: 'the-whale', title: { en: 'The whale', ur: 'مچھلی', ar: 'الحوت' } },
      { id: 'the-gourd', title: { en: 'The gourd vine', ur: 'کدو کی بیل', ar: 'شجرة اليقطين' } },
    ],
  },
  {
    id: 'zakariya', order: 22, arabic: 'زكريا',
    name: { en: 'Zakariya', ur: 'زکریا', ar: 'زكريا' },
    hook: {
      en: 'An old man’s quiet prayer in the sanctuary, answered.',
      ur: 'محراب میں ایک بوڑھے کی خاموش دعا، جو قبول ہوئی۔',
      ar: 'نداءٌ خفيّ من شيخ كبير في المحراب، فاستُجيب له.',
    },
    surahs: [3, 19],
    episodes: [
      { id: 'maryams-provision', title: { en: 'Maryam’s provision', ur: 'مریم کا رزق', ar: 'رزق مريم' } },
      { id: 'the-prayer', title: { en: 'The quiet prayer', ur: 'خاموش دعا', ar: 'النداء الخفي' } },
    ],
  },
  {
    id: 'yahya', order: 23, arabic: 'يحيى',
    name: { en: 'Yahya', ur: 'یحییٰ', ar: 'يحيى' },
    hook: {
      en: 'Given wisdom as a child, gentle and pure.',
      ur: 'بچپن ہی میں حکمت عطا ہوئی، نرم دل اور پاکیزہ۔',
      ar: 'أوتي الحكم صبيًّا، وحنانًا وزكاة.',
    },
    surahs: [3, 19],
    episodes: [
      { id: 'wisdom-as-a-child', title: { en: 'Wisdom as a child', ur: 'بچپن میں حکمت', ar: 'الحكم صبيًّا' } },
    ],
  },
  {
    id: 'isa', order: 24, arabic: 'عيسى',
    name: { en: 'ʿIsa', ur: 'عیسیٰ', ar: 'عيسى' },
    hook: {
      en: 'Born without a father, he spoke from the cradle.',
      ur: 'بغیر باپ کے پیدا ہوئے، اور گہوارے میں کلام کیا۔',
      ar: 'وُلد من غير أب، وكلّم الناس في المهد.',
    },
    surahs: [3, 5, 19],
    episodes: [
      { id: 'the-birth', title: { en: 'The birth', ur: 'ولادت', ar: 'الميلاد' } },
      { id: 'the-cradle', title: { en: 'Speaking from the cradle', ur: 'گہوارے میں کلام', ar: 'الكلام في المهد' } },
      { id: 'the-miracles', title: { en: 'The miracles', ur: 'معجزات', ar: 'المعجزات' } },
      { id: 'the-table', title: { en: 'The table spread', ur: 'دسترخوان', ar: 'المائدة' } },
      { id: 'raised-up', title: { en: 'Raised up', ur: 'آسمان پر اٹھایا جانا', ar: 'الرفع' } },
    ],
  },
  {
    id: 'muhammad', order: 25, arabic: 'محمد',
    name: { en: 'Muhammad', ur: 'محمد', ar: 'محمد' },
    hook: {
      en: 'The final messenger — from the cave of Hira to a mercy for the worlds.',
      ur: 'آخری رسول — غارِ حرا سے رحمۃ للعالمین تک۔',
      ar: 'خاتم المرسلين — من غار حراء إلى رحمةٍ للعالمين.',
    },
    surahs: [96, 17, 33, 48],
    episodes: [
      { id: 'hira', title: { en: 'The cave of Hira', ur: 'غارِ حرا', ar: 'غار حراء' } },
      { id: 'makkah', title: { en: 'The call in Makkah', ur: 'مکہ میں دعوت', ar: 'الدعوة في مكة' } },
      { id: 'isra', title: { en: 'The Night Journey', ur: 'اسراء و معراج', ar: 'الإسراء والمعراج' } },
      { id: 'hijrah', title: { en: 'The Hijrah', ur: 'ہجرت', ar: 'الهجرة' } },
      { id: 'madinah', title: { en: 'Madinah', ur: 'مدینہ', ar: 'المدينة' } },
      { id: 'conquest', title: { en: 'The opening of Makkah', ur: 'فتحِ مکہ', ar: 'فتح مكة' } },
    ],
  },
];

export const prophetById = new Map(prophets.map((p) => [p.id, p]));
