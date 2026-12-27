import { ROYAL_GIFT_CATEGORIES, ROYAL_GIFT_PRODUCTS } from './catalog'
import { products } from './data'
import type { Language, Product } from './types'

const STORAGE_KEY = 'royal-gift-owner-products-v1'
const categoryIds = new Set<string>(ROYAL_GIFT_CATEGORIES.map(({ id }) => id))
const catalogById = new Map(ROYAL_GIFT_PRODUCTS.map((product) => [product.id, product]))
const activeCatalogIds = new Set(products.map((product) => String(product.id)))

export type ManagedProduct = Omit<Product, 'id' | 'image'> & {
  id: string
  sku: string
  image: string | null
  isPublished: boolean
  supplierCostDzd: number | null
  requiresSupplierCost: boolean
}

function isLanguageRecord(value: unknown): value is Record<Language, string> {
  return typeof value === 'object'
    && value !== null
    && 'ar' in value
    && typeof value.ar === 'string'
    && 'fr' in value
    && typeof value.fr === 'string'
}

function isManagedProduct(value: unknown): value is ManagedProduct {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || typeof value.id !== 'string') return false
  if (!('sku' in value) || typeof value.sku !== 'string') return false
  if (!('name' in value) || !isLanguageRecord(value.name)) return false
  if (!('description' in value) || !isLanguageRecord(value.description)) return false
  if (!('category' in value) || typeof value.category !== 'string' || !categoryIds.has(value.category)) return false
  if (!('price' in value) || typeof value.price !== 'number' || !Number.isSafeInteger(value.price) || value.price < 0) return false
  if (!('image' in value) || (value.image !== null && typeof value.image !== 'string')) return false
  if (!('isPublished' in value) || typeof value.isPublished !== 'boolean') return false
  if (!('supplierCostDzd' in value) || (value.supplierCostDzd !== null && (typeof value.supplierCostDzd !== 'number' || !Number.isSafeInteger(value.supplierCostDzd) || value.supplierCostDzd < 0))) return false
  if (!('requiresSupplierCost' in value) || typeof value.requiresSupplierCost !== 'boolean') return false
  if ('oldPrice' in value && value.oldPrice !== undefined && (typeof value.oldPrice !== 'number' || !Number.isSafeInteger(value.oldPrice) || value.oldPrice < 0)) return false
  if ('tag' in value && value.tag !== undefined && !isLanguageRecord(value.tag)) return false
  return true
}

export function createInitialManagedProducts(): ManagedProduct[] {
  const existingProducts: ManagedProduct[] = products.map((product) => {
    const catalogProduct = catalogById.get(String(product.id))
    return {
      ...product,
      id: String(product.id),
      sku: product.sku ?? `RG-${String(product.id).padStart(3, '0')}`,
      isPublished: true,
      supplierCostDzd: catalogProduct?.supplierCostDzd ?? null,
      requiresSupplierCost: catalogProduct !== undefined,
    }
  })

  const catalogDrafts: ManagedProduct[] = ROYAL_GIFT_PRODUCTS
    .filter((product) => !activeCatalogIds.has(product.id))
    .map((product) => ({
      id: product.id,
      sku: product.sku,
      name: { ar: product.name, fr: product.nameFr },
      category: product.category,
      description: { ar: product.shortDescription, fr: product.shortDescriptionFr ?? '' },
      price: product.priceDzd,
      oldPrice: product.compareAtPriceDzd,
      image: product.imageUrl,
      tag: product.featured
        ? { ar: 'اختيار ROYAL GIFT', fr: 'Sélection ROYAL GIFT' }
        : undefined,
      isPublished: product.isPublished,
      supplierCostDzd: product.supplierCostDzd,
      requiresSupplierCost: true,
    }))

  return [...existingProducts, ...catalogDrafts]
}

export function readManagedProducts(): ManagedProduct[] {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === null) return createInitialManagedProducts()

  const parsed: unknown = JSON.parse(stored)
  if (!Array.isArray(parsed) || !parsed.every(isManagedProduct)) {
    throw new Error('Stored owner catalog has an invalid format.')
  }
  return parsed
}

export function saveManagedProducts(productsToSave: ManagedProduct[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(productsToSave))
}

export function createManagedProduct(): ManagedProduct {
  return {
    id: `custom-${crypto.randomUUID()}`,
    sku: `RG-CUSTOM-${Date.now()}`,
    name: { ar: '', fr: '' },
    category: 'gift-boxes',
    description: { ar: '', fr: '' },
    price: 0,
    image: null,
    isPublished: false,
    supplierCostDzd: null,
    requiresSupplierCost: true,
  }
}

export function isReadyToPublish(product: ManagedProduct): product is ManagedProduct & { image: string } {
  return product.name.ar.trim().length > 0
    && product.name.fr.trim().length > 0
    && product.description.ar.trim().length > 0
    && product.description.fr.trim().length > 0
    && Boolean(product.image?.trim())
    && Number.isSafeInteger(product.price)
    && product.price > 0
    && (!product.requiresSupplierCost
      || (product.supplierCostDzd !== null
        && Number.isSafeInteger(product.supplierCostDzd)
        && product.supplierCostDzd >= 0
        && product.price > product.supplierCostDzd))
    && (product.oldPrice === undefined || product.oldPrice > product.price)
}

export function toStorefrontProducts(managedProducts: ManagedProduct[]): Product[] {
  return managedProducts
    .filter((product): product is ManagedProduct & { image: string } => product.isPublished && isReadyToPublish(product))
    .map(({ id, sku, name, category, description, price, oldPrice, image, tag }) => ({
      id,
      sku,
      name,
      category,
      description,
      price,
      oldPrice,
      image,
      tag,
    }))
}
