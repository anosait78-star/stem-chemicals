import { l } from './labels'

const option = (value: string, ar: string, en: string) => ({ value, label: l(ar, en) })

export const roles = [
  option('admin', 'مدير', 'Admin'),
  option('sales', 'مبيعات', 'Sales'),
  option('agronomist', 'مهندس زراعي', 'Agronomist'),
]

export const elements = [
  option('N', 'نيتروجين (N)', 'Nitrogen (N)'),
  option('P', 'فوسفور (P₂O₅)', 'Phosphorus (P₂O₅)'),
  option('K', 'بوتاسيوم (K₂O)', 'Potassium (K₂O)'),
  option('S', 'كبريت (S)', 'Sulfur (S)'),
  option('Ca', 'كالسيوم (Ca)', 'Calcium (Ca)'),
  option('Mg', 'ماغنسيوم (Mg)', 'Magnesium (Mg)'),
  option('Zn', 'زنك (Zn)', 'Zinc (Zn)'),
  option('Fe', 'حديد (Fe)', 'Iron (Fe)'),
  option('Mn', 'منجنيز (Mn)', 'Manganese (Mn)'),
  option('B', 'بورون (B)', 'Boron (B)'),
]

/** Groups used by the product finder */
export const elementGroups = [
  option('N', 'نيتروجين', 'Nitrogen'),
  option('P', 'فوسفور', 'Phosphorus'),
  option('K', 'بوتاسيوم', 'Potassium'),
  option('micro', 'عناصر صغرى', 'Micronutrients'),
]

export const forms = [
  option('granular', 'محبب', 'Granular'),
  option('powder', 'بودرة', 'Powder'),
  option('liquid', 'سائل', 'Liquid'),
]

export const methods = [
  option('soil', 'أرضي', 'Soil'),
  option('foliar', 'رش ورقي', 'Foliar spray'),
  option('drip', 'مع الري بالتنقيط', 'Drip irrigation'),
]

export const stages = [
  option('planting', 'زراعة', 'Planting'),
  option('growth', 'نمو', 'Growth'),
  option('flowering', 'تزهير', 'Flowering'),
  option('fruiting', 'ثمار', 'Fruiting'),
]

export const storageWarnings = [
  option('dry', 'يتخزن في مكان جاف وجيد التهوية', 'Store in a dry, ventilated place'),
  option('sun', 'بعيد عن الشمس والحرارة', 'Keep away from sun and heat'),
  option('stack', 'ما يترصّش أكتر من 10 شكاير', 'Do not stack over 10 bags'),
  option('away', 'بعيد عن المبيدات والأكل والعلف', 'Away from pesticides, food and feed'),
  option('kids', 'بعيد عن متناول الأطفال', 'Keep out of reach of children'),
  option('oxid', 'مادة مؤكسدة: بعيد عن النار', 'Oxidizer: keep away from fire'),
  option('freeze', 'ما يتخزنش تحت 5 درجات', 'Do not store below 5°C'),
]

export const needLevels = [
  option('1', 'قليل', 'Low'),
  option('2', 'متوسط', 'Medium'),
  option('3', 'عالي', 'High'),
]

export const distributorTypes = [
  option('distributor', 'موزع', 'Distributor'),
  option('agent', 'وكيل معتمد', 'Authorized agent'),
]

export const applicationStatuses = [
  option('new', 'جديد', 'New'),
  option('review', 'تحت المراجعة', 'Under review'),
  option('accepted', 'مقبول', 'Accepted'),
  option('rejected', 'مرفوض', 'Rejected'),
]

export const cropIcons = ['wheat', 'corn', 'rice', 'cotton', 'potato', 'tomato', 'citrus', 'grape', 'beet']

export const governorates = [
  option('cairo', 'القاهرة', 'Cairo'),
  option('giza', 'الجيزة', 'Giza'),
  option('alex', 'الإسكندرية', 'Alexandria'),
  option('qalyubia', 'القليوبية', 'Qalyubia'),
  option('sharqia', 'الشرقية', 'Sharqia'),
  option('dakahlia', 'الدقهلية', 'Dakahlia'),
  option('gharbia', 'الغربية', 'Gharbia'),
  option('monufia', 'المنوفية', 'Monufia'),
  option('kafr', 'كفر الشيخ', 'Kafr El Sheikh'),
  option('beheira', 'البحيرة', 'Beheira'),
  option('damietta', 'دمياط', 'Damietta'),
  option('portsaid', 'بورسعيد', 'Port Said'),
  option('ismailia', 'الإسماعيلية', 'Ismailia'),
  option('suez', 'السويس', 'Suez'),
  option('faiyum', 'الفيوم', 'Faiyum'),
  option('benisuef', 'بني سويف', 'Beni Suef'),
  option('minya', 'المنيا', 'Minya'),
  option('asyut', 'أسيوط', 'Asyut'),
  option('sohag', 'سوهاج', 'Sohag'),
  option('qena', 'قنا', 'Qena'),
  option('luxor', 'الأقصر', 'Luxor'),
  option('aswan', 'أسوان', 'Aswan'),
  option('redsea', 'البحر الأحمر', 'Red Sea'),
  option('newvalley', 'الوادي الجديد', 'New Valley'),
  option('matrouh', 'مطروح', 'Matrouh'),
  option('northsinai', 'شمال سيناء', 'North Sinai'),
  option('southsinai', 'جنوب سيناء', 'South Sinai'),
]

/** The label of one option, in one language */
export const optionLabel = (
  options: { value: string; label: { ar: string; en: string } }[],
  value: string,
  locale: 'ar' | 'en',
) => options.find((o) => o.value === value)?.label[locale] ?? value
