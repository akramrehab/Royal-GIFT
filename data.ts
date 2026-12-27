import type { Product } from './types'
import { ROYAL_GIFT_PRODUCTS } from './catalog'

const legacyProducts: Product[] = [
  {
    id: 1,
    name: { ar: 'مجموعة عطر Éclat Royal', fr: 'Coffret parfum Éclat Royal' },
    category: 'perfumes',
    description: {
      ar: 'مجموعة عطرية أنيقة بتفاصيل دافئة، مناسبة للإهداء.',
      fr: 'Un élégant rituel parfumé aux notes chaleureuses, idéal à offrir.',
    },
    price: 8900,
    oldPrice: 10500,
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85',
    tag: { ar: 'الأكثر طلباً', fr: 'Best-seller' },
  },
  {
    id: 2,
    name: { ar: 'صندوق العروس الملكي', fr: 'Le coffret de la mariée' },
    category: 'weddings',
    description: {
      ar: 'صندوق هدايا فاخر بتنسيق راقٍ للعروس.',
      fr: 'Un coffret précieux, composé avec soin pour la mariée.',
    },
    price: 12500,
    image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=85',
    tag: { ar: 'اختيارنا', fr: 'Notre sélection' },
  },
  {
    id: 3,
    name: { ar: 'باقة عطور شرقية', fr: 'Duo de parfums orientaux' },
    category: 'perfumes',
    description: {
      ar: 'تشكيلة عطرية بطابع شرقي أنيق.',
      fr: 'Une sélection de fragrances à l’élégance orientale.',
    },
    price: 6400,
    image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 4,
    name: { ar: 'صندوق لحظتنا', fr: 'Le coffret de nos instants' },
    category: 'personal',
    description: {
      ar: 'هدية شخصية قابلة للتنسيق حسب المناسبة.',
      fr: 'Un cadeau personnalisé, pensé pour chaque occasion.',
    },
    price: 7500,
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 5,
    name: { ar: 'توزيعات ليلة العمر', fr: 'Écrins de célébration' },
    category: 'weddings',
    description: {
      ar: 'توزيعات أنيقة للأفراح والاحتفالات.',
      fr: 'De délicates attentions pour vos fêtes et célébrations.',
    },
    price: 950,
    image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=85',
    tag: { ar: 'حسب الطلب', fr: 'Sur commande' },
  },
  {
    id: 6,
    name: { ar: 'علبة ذكرى أنيقة', fr: 'Écrin souvenir' },
    category: 'personal',
    description: {
      ar: 'علبة هدية بتغليف فاخر ولمسة شخصية.',
      fr: 'Un écrin raffiné, sublimé par une attention personnelle.',
    },
    price: 5200,
    image: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=85',
  },
]

const publishableCatalogProducts = ROYAL_GIFT_PRODUCTS.flatMap((entry): Product[] => {
  const image = entry.imageUrl?.trim()
  const frenchDescription = entry.shortDescriptionFr?.trim()
  const supplierCost = entry.supplierCostDzd
  const priceIsValid = Number.isSafeInteger(entry.priceDzd)
    && entry.priceDzd > 0
    && (entry.compareAtPriceDzd === undefined
      || (Number.isSafeInteger(entry.compareAtPriceDzd) && entry.compareAtPriceDzd > entry.priceDzd))
  const stockIsValid = Number.isSafeInteger(entry.stock) && entry.stock >= 0
  const canBeOrdered = entry.stock > 0
    || entry.availability === 'preorder'
    || entry.availability === 'made_to_order'

  if (
    !entry.isPublished
    || !priceIsValid
    || !stockIsValid
    || supplierCost === null
    || !Number.isSafeInteger(supplierCost)
    || supplierCost < 0
    || entry.priceDzd <= supplierCost
    || !image
    || !entry.name.trim()
    || !entry.nameFr.trim()
    || !entry.shortDescription.trim()
    || !frenchDescription
    || !entry.description.trim()
    || !entry.descriptionFr?.trim()
    || !canBeOrdered
  ) {
    return []
  }

  return [{
    id: entry.id,
    sku: entry.sku,
    name: { ar: entry.name, fr: entry.nameFr },
    category: entry.category,
    description: { ar: entry.shortDescription, fr: frenchDescription },
    price: entry.priceDzd,
    oldPrice: entry.compareAtPriceDzd,
    image,
    tag: entry.featured
      ? { ar: 'اختيار ROYAL GIFT', fr: 'Sélection ROYAL GIFT' }
      : undefined,
  }]
})

export const products: Product[] = [...legacyProducts, ...publishableCatalogProducts]

export { ROYAL_GIFT_CATEGORIES, ROYAL_GIFT_PRICE_RANGES, ROYAL_GIFT_SITE_CONTENT } from './catalog'
