export type Language = 'ar' | 'fr'

export type ProductCategory =
  | 'perfumes'
  | 'weddings'
  | 'personal'
  | 'gift-boxes'
  | 'women'
  | 'men'
  | 'jewelry'
  | 'home-fragrance'
  | 'chocolate'
  | 'personalized'

export type Product = {
  id: number | string
  sku?: string
  name: Record<Language, string>
  category: ProductCategory
  description: Record<Language, string>
  price: number
  oldPrice?: number
  image: string
  tag?: Record<Language, string>
}

export type CatalogAvailability = 'preorder' | 'made_to_order'

export type CatalogProduct = {
  id: string
  sku: string
  slug: string
  name: string
  nameFr: string
  collection: string
  category: ProductCategory
  shortDescription: string
  shortDescriptionFr?: string
  description: string
  descriptionFr?: string
  priceDzd: number
  compareAtPriceDzd?: number
  currency: 'DZD'
  isPublished: boolean
  availability: CatalogAvailability
  stock: number
  supplierCostDzd: number | null
  imageUrl: string | null
  imageSearchPrompt: string
  tags: string[]
  occasion: string[]
  includes: string[]
  customizable: boolean
  featured: boolean
}
