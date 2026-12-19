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
1. المقال بيقول 70 وحدة آزوت على 3 دفعات. صفحة محصول القمح عندنا بتقول 100 كجم يوريا + 50 كجم سلفات نشادر (حوالي 56 وحدة)، وصفحة اليوريا بتقول 75 - 100 كجم على دفعتين. لازم رقم واحد في التلات صفحات.
2. سلفات البوتاسيوم 25 كجم مع التجهيز موجودة في المصدر، ومش موجودة في صفحة المحصول.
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
2. كل الكميات (300 سوبر فوسفات، 100 سلفات نشادر، 100 - 150 سلفات بوتاسيوم، ومعدلات التنقيط) منقولة من صفحات النموذج عندنا، ومش متأكدين منها من مصدر.
3. "أول 40 يوم" من صفحة المحصول عندنا. هل مناسبة لكل الأصناف؟
4. ميعاد البورون: المقال بيقول مع بداية تكوين الدرنات. نشرة وزارة الزراعة 2023 بتقول قبل الحصاد بـ 20 يوم.
5. تحذير خلط الكالسيوم مع الفوسفات والسلفات معلومة عامة معروفة، راجعها على منتجنا.

المصادر:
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
2. مفيش عندنا منتج ماغنسيوم، فالمقال ما اقترحش علاج ليه. ترشّح إيه؟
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
1. معدل الرش 0.5 - 1 جرام/لتر من بطاقة المنتج عندنا. مع 200 - 400 لتر للفدان ده حوالي 15 - 60 جرام زنك بس، وتوصية جامعة بيردو حوالي 240 - 480 جرام زنك للفدان (من سلفات الزنك). أكّد المعدل المناسب للزنك المخلبي، وعدد الرشات.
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
