import { readFile } from 'node:fs/promises'

import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { Payload } from 'payload'

import type { Locale } from '@/i18n/routing'

type Text = { ar: string; en: string }
type Article = { slug: string; title: Text; excerpt: Text; products: string[]; crops: string[]; reviewNotes: string }

/** Guides waiting for an agronomist. The text is in ./articles, one Markdown file per language. */
export const articles: Article[] = [
  {
    slug: 'wheat-fertilization',
    title: {
      ar: 'تسميد القمح: الكميات والمواعيد من الزراعة لطرد السنابل',
      en: 'Wheat fertilization: rates and timing from planting to heading',
    },
    excerpt: {
      ar: 'القمح محتاج حوالي 70 وحدة آزوت للفدان على 3 دفعات. اعرف كمية كل دفعة وميعادها، والغلطات اللي بتقلل المحصول.',
      en: 'Wheat needs about 70 units of nitrogen per feddan in 3 doses. See the size and timing of each dose, and the mistakes that cost yield.',
    },
    products: ['urea-46', 'ssp-15', 'sop-50', 'zinc-15'],
    crops: ['wheat'],
    reviewNotes: `مطلوب من المهندس:
1. المقال وصفحة القمح وصفحة اليوريا بقوا بنفس الرقم: 70 وحدة آزوت (150 كجم يوريا) على 3 دفعات 20% و40% و40%، زي المصدر. أكّد إنه مناسب.
2. نترات النشادر مكتوبة 210 كجم بالحساب (70 ÷ 33.5%)، والمصدر مقرّبها لـ 200.
3. المصدر ما فرّقش بين الأراضي القديمة والجديدة. هل نكتب كمية مختلفة للأراضي الرملية؟
4. فقرة الزنك والرقاد وحرق الورق من معلومات عامة، مش من المصادر دي.

المصادر:
- د. محمد علي فهيم، مركز معلومات المناخ، موسم 2026/2027: https://vetogate.com/5775409
- الإضافة قبل الري: معهد المحاصيل الحقلية، ديسمبر 2022: https://www.albawabhnews.com/4708335
- تطاير اليوريا: جامعة ولاية مونتانا: https://landresources.montana.edu/soilfertility/documents/PDF/pub/UvolBMPEB0209.pdf`,
  },
  {
    slug: 'potato-fertilization',
    title: { ar: 'برنامج تسميد البطاطس مرحلة بمرحلة', en: 'Potato fertilization, stage by stage' },
    excerpt: {
      ar: 'فوسفور في الأول، وآزوت للعرش، وبوتاسيوم للتحجيم. اعرف البطاطس محتاجة إيه في كل مرحلة، وليه الآزوت المتأخر بيضر.',
      en: 'Phosphorus first, nitrogen for the canopy, potassium for bulking. See what potatoes need at each stage, and why late nitrogen does harm.',
    },
    products: ['ssp-15', 'map-12-61', 'kno3', 'sop-50'],
    crops: ['potato'],
    reviewNotes: `مطلوب من المهندس (المقال ده محتاج أكبر مراجعة):
1. ما لقيناش مصدر مصري رسمي مؤكد لإجمالي الآزوت والفوسفور والبوتاسيوم للفدان، فالمقال مفيهوش إجمالي. محتاجين الرقم منك، للعروة الصيفية والنيلي.
2. كميات ما قبل الزراعة (400 سوبر فوسفات، 100 سلفات نشادر، 50 سلفات بوتاسيوم، 20 متر عضوي) من تقرير وزارة الزراعة 2021 لري التنقيط. البرنامج فيه كمان 25 كجم سلفات ماغنسيوم و100 كجم كبريت زراعي، ومش مكتوبين في المقال.
3. معدلات التنقيط والرش اتشالت من المقال لأنها ما كانتش من مصدر.
4. ميعاد البورون: المقال بيقول مع بداية تكوين الدرنات. نشرة وزارة الزراعة 2023 بتقول قبل الحصاد بـ 20 يوم.
5. تحذير خلط الكالسيوم مع الفوسفات والسلفات معلومة عامة معروفة، راجعها على منتجنا.

المصادر:
- برنامج وزارة الزراعة، أكتوبر 2021: https://www.dostor.org/3598328
- توقيت الآزوت: جامعة فلوريدا: https://ask.ifas.ufl.edu/publication/HS1429
- زيادة الآزوت وتأخر الدرنات: كاليفورنيا: https://www.cdfa.ca.gov/is/ffldrs/frep/FertilizationGuidelines/Potato.html
- التحجيم والبورون: وزارة الزراعة، أبريل 2023: https://www.youm7.com/6129173`,
  },
  {
    slug: 'citrus-yellow-leaves',
    title: { ar: 'اصفرار أوراق الموالح: الأسباب وإزاي تعالجها', en: 'Yellow citrus leaves: causes and what to do' },
    excerpt: {
      ar: 'مكان الاصفرار في الشجرة بيقولك العنصر الناقص. اعرف الفرق بين نقص الحديد والزنك والماغنسيوم، وإمتى السبب يكون الري.',
      en: 'Where the yellowing starts tells you what is missing. Tell iron, zinc and magnesium deficiency apart, and know when irrigation is the cause.',
    },
    products: ['micro-chelate', 'zinc-15', 'an-335'],
    crops: ['citrus'],
    reviewNotes: `مطلوب من المهندس:
1. نوع الحديد في "ستيم ميكرو مخلبي" إيه (EDTA ولا EDDHA)؟ ده بيحدد لو ينفع في الأرض الجيرية. المقال سايبها مفتوحة.
2. المقال ما اقترحش علاج لنقص الماغنسيوم. لو المصنع بينتج سلفات ماغنسيوم فعلاً، ضيفها.
3. نترات النشادر من فبراير لحد يونيو منقولة من صفحة المحصول عندنا.
4. لو فيه أمراض منتشرة في مصر بتسبب اصفرار في فرع واحد، ضيف اسمها.
5. هل معاك صور حقيقية لكل نقص؟ المقال هيفيد أكتر بيها.

المصادر (جامعة فلوريدا):
- الأعراض والأرض الجيرية: https://ask.ifas.ufl.edu/publication/CH142
- https://ask.ifas.ufl.edu/publication/HS1292/pdf
- https://ask.ifas.ufl.edu/ss423`,
  },
  {
    slug: 'corn-zinc-deficiency',
    title: { ar: 'نقص الزنك في الذرة: الأعراض والعلاج', en: 'Zinc deficiency in corn: symptoms and treatment' },
    excerpt: {
      ar: 'خطوط بيضا في ورق الذرة الصغيرة؟ اعرف أعراض نقص الزنك، وإزاي تفرّقه عن نقص تاني، وتعالجه بدري.',
      en: 'White stripes on young corn? Learn the signs of zinc deficiency, how to tell it from other problems, and how to treat it early.',
    },
    products: ['zinc-15', 'micro-chelate'],
    crops: ['corn'],
    reviewNotes: `مطلوب من المهندس:
1. معدل الرش اتشال من المقال واتكتب "المعدل المكتوب على العبوة". بطاقة المنتج عندنا بتقول 0.5 - 1 جرام/لتر، ومع 200 - 400 لتر للفدان ده حوالي 15 - 60 جرام زنك بس، وتوصية جامعة بيردو حوالي 240 - 480 جرام زنك للفدان (من سلفات الزنك). أكّد المعدل المناسب للزنك المخلبي، وعدد الرشات.
2. كمية الزنك الأرضي مش مكتوبة في المقال. لو عندك رقم ضيفه.
3. الفرق بين النقص ده ونقص الحديد والماغنسيوم من معلومات عامة، راجعه.

المصادر:
- الأعراض والرش: جامعة بيردو: https://www.ag.purdue.edu/agry/agry-extension/_docs/soil-fertility/zinc-deficiency-in-corn.pdf
- شكل الخطوط: جامعة ولاية أيوا: https://crops.extension.iastate.edu/cropnews/2021/06/what-causes-striped-corn-leaves
- الجو البارد وحدود الرش: جامعة ولاية كولورادو: https://extension.colostate.edu/resource/zinc-and-iron-deficiencies
- الفوسفور الزيادة: جامعة مينيسوتا: https://extension.umn.edu/micro-and-secondary-macronutrients/zinc-crop-production`,
  },
  {
    slug: 'how-to-read-fertilizer-bag',
    title: { ar: 'إزاي تقرا شيكارة السماد وتحسب الوحدات', en: 'How to read a fertilizer bag and work out units' },
    excerpt: {
      ar: 'يعني إيه 20-20-20 أو 46-0-0؟ اعرف معنى أرقام السماد، واحسب الوحدات والكمية، وقارن الأسعار صح.',
      en: 'What do 20-20-20 and 46-0-0 mean? Learn the numbers on the bag, work out units and amounts, and compare prices fairly.',
    },
    products: ['urea-46', 'an-335', 'as-21', 'npk-20'],
    crops: [],
    reviewNotes: `مطلوب من المهندس:
1. الحسابات اتراجعت. الأسعار في المثال (920 و515 جنيه) افتراضية ومكتوب كده في المقال، مش أسعار المصنع.
2. بند "رقم التسجيل" على الشيكارة معلومة عامة. أكّد المكتوب فعلاً على شكاير استيم.

المصادر: معنى الأرقام والحسابات معلومات عامة ثابتة، مش منقولة من مصدر معين.`,
  },
  {
    slug: 'tomato-blossom-end-rot',
    title: { ar: 'عفن الطرف الزهري في الطماطم: السبب والعلاج', en: 'Blossom-end rot in tomatoes: cause and treatment' },
    excerpt: {
      ar: 'بقعة سودا في طرف ثمرة الطماطم؟ ده مش مرض. اعرف ليه الري هو السبب الأول، وتعمل إيه دلوقتي، وإزاي تمنعه.',
      en: 'A black patch on the end of your tomatoes? It is not an infection. See why irrigation is the first cause, what to do now, and how to prevent it.',
    },
    products: ['cab-liquid', 'calcium-nitrate'],
    crops: ['tomato'],
    reviewNotes: `مطلوب من المهندس:
1. المقال بيقول إن رش الكالسيوم حل سريع مش علاج كامل، زي المصادر. راجع الصياغة مع منتج الكالسيوم بورون.
2. مفيش معدلات رش مكتوبة في المقال، مكتوب "المعدل المكتوب على العبوة".

المصادر:
- الشكل والأسباب والوقاية: جامعة ولاية أوريجون: https://extension.oregonstate.edu/catalog/pub/fs-139-blossom-end-rot-tomatoes
- النشادر واليوريا: جامعة ميزوري: https://extension.missouri.edu/news/rotten-tomatoes-star-in-garden-horror-show`,
  },
  {
    slug: 'mixing-fertilizers-drip',
    title: { ar: 'خلط الأسمدة مع التنقيط: إيه اللي ما يتخلطش؟', en: 'Mixing fertilizers for drip: what must stay apart' },
    excerpt: {
      ar: 'خلطة غلط ممكن تسد شبكة التنقيط كلها. اعرف الأسمدة اللي ما تتخلطش، واختبار البرطمان، وترتيب الحقن الصح.',
      en: 'One wrong mix can block a whole drip network. Learn which fertilizers must stay apart, the jar test, and the right order for injection.',
    },
    products: ['calcium-nitrate', 'sop-50', 'map-12-61', 'magnesium-sulfate'],
    crops: [],
    reviewNotes: `مطلوب من المهندس:
1. قواعد السلامة (الحامض على المية، ومحبس عدم الرجوع) معلومات عامة معروفة. راجعها.
2. الاختبار في المصدر ليلة كاملة. جامعة فلوريدا بتقول ساعة لساعتين.

المصادر:
- الجبس واختبار البرطمان: جامعة كاليفورنيا: https://ucanr.edu/site/maintenance-microirrigation-systems/prevention-and-mitigation
- الكالسيوم مع الفوسفات، وغسيل الشبكة 30 دقيقة: جامعة فلوريدا: https://ask.ifas.ufl.edu/publication/HS1306
- المية العسرة والـ pH: جامعة كليمسون: https://lgpress.clemson.edu/publication/selecting-fertilizer-mixtures-for-fertigation`,
  },
  {
    slug: 'soil-sample-guide',
    title: { ar: 'إزاي تاخد عينة تربة صح قبل التسميد', en: 'How to take a good soil sample before fertilizing' },
    excerpt: {
      ar: 'التحليل مش هيبقى أدق من العينة. اعرف تاخدها إمتى، ومن كام مكان، وعمق كام، والأماكن اللي تبعد عنها.',
      en: 'A soil test is only as good as the sample. Learn when to take it, from how many spots, how deep, and which places to avoid.',
    },
    products: [],
    crops: [],
    reviewNotes: `مطلوب من المهندس:
1. العمق 15 سم من مصدر أمريكي للمحاصيل الحقلية. هل المعامل في مصر بتطلب 30 سم؟ وللأشجار؟
2. كمية العينة (نص كيلو) وقايمة التحاليل معلومات عامة. راجعها على طلبات المعمل اللي بنتعامل معاه.

المصادر:
- 15 - 20 مكان، والزجزاج، والأماكن الممنوعة، وكل 3 سنين: جامعة ولاية مسيسيبي: https://extension.msstate.edu/publications/soil-testing-for-the-farmer
- الخلط والتنشيف: جامعة ولاية أوهايو: https://ohioline.osu.edu/factsheet/AGF-513`,
  },
  {
    slug: 'saline-soil-fertilization',
    title: { ar: 'التسميد في الأرض المالحة: الصرف والغسيل الأول', en: 'Fertilizing saline land: drainage and leaching first' },
    excerpt: {
      ar: 'زيادة السماد في الأرض المالحة بتزود المشكلة. اعرف الفرق بين المالحة والصودية، وإمتى الجبس يفيد، وإزاي تسمّد صح.',
      en: 'Extra fertilizer makes saline land worse. Learn the difference between saline and sodic soil, when gypsum helps, and how to fertilize.',
    },
    products: ['sop-50'],
    crops: ['sugarbeet', 'cotton'],
    reviewNotes: `مطلوب من المهندس:
1. "كل 15 سم مية بتقلل الملوحة للنص" قاعدة تقريبية من المصدر، بشرط مية كويسة وصرف شغال.
2. نقط التسميد (دفعات صغيرة، والبعد عن البذرة، وبوتاسيوم من غير كلور) معلومات عامة معروفة. راجعها.
3. هل نضيف كميات الجبس المعتادة عندنا؟ المقال سايبها للتحليل.

المصدر: دليل PNW 601، جامعة ولاية أوريجون: https://extension.oregonstate.edu/catalog/pub/pnw-601-managing-salt-affected-soils-crop-production`,
  },
  {
    slug: 'fertilizer-storage',
    title: { ar: 'تخزين الأسمدة بأمان: من غير تكتّل ولا خطر', en: 'Storing fertilizer safely: no caking, no danger' },
    excerpt: {
      ar: 'شروط المخزن، ورص الشكاير، والحرص الزيادة مع نترات النشادر. خطوات بسيطة بتحافظ على السماد وعلى الناس.',
      en: 'What the store needs, how to stack bags, and the extra care ammonium nitrate calls for. Simple steps that protect the fertilizer and the people.',
    },
    products: ['an-335', 'urea-46'],
    crops: [],
    reviewNotes: `مطلوب من المهندس:
1. لو فيه اشتراطات مصرية رسمية أو تراخيص لتخزين نترات النشادر، لازم تتضاف.
2. مسافة 5 متر من المصدر البريطاني. ارتفاع الرصة مش مكتوب برقم، وبطاقات المنتجات عندنا بتقول 10 شكاير بالكتير.

المصادر:
- المخزن والرص والمسافات: Farmers Weekly: https://www.fwi.co.uk/business/business-management/health-and-safety/rule-reminder-how-to-store-fertiliser-safely
- البعد عن القش، وفصل اليوريا: https://www.fas.scot/news/ammonium-nitrate-storage/
- التلوث والحريق: إرشادات EPA: https://19january2021snapshot.epa.gov/sites/static/files/2013-11/documents/an_advisory.pdf`,
  },
]

/**
 * Inside Arabic text the browser would show 46-0-0 backwards, as 0-0-46. Invisible marks keep it in order.
 */
export const keepGradeOrder = (text: string) => text.replace(/(?:NPK )?\d+(?:-\d+){2}|\+TE/g, '\u2066$&\u2069')

/** Markdown to the panel's editor format. Links inside the site get the language in front. */
export async function articleContent(payload: Payload, slug: string, locale: Locale) {
  const file = new URL(`./articles/${slug}.${locale}.md`, import.meta.url)
  const text = (await readFile(file, 'utf8')).replaceAll('](/', `](/${locale}/`)
  const markdown = locale === 'ar' ? keepGradeOrder(text) : text
  return convertMarkdownToLexical({
    editorConfig: await editorConfigFactory.default({ config: payload.config }),
    markdown,
  })
}
