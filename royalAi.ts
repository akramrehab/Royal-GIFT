import { products } from './data'
import type { Language, Product, ProductCategory } from './types'

export type GiftBrief = {
  language: Language
  occasion: string
  recipient: string
  maxBudget: number | null
  preferences: ProductCategory[]
}

export type RoyalAIErrorCode = 'insufficient-budget' | 'invalid-endpoint' | 'api-unavailable' | 'invalid-response'

export class RoyalAIError extends Error {
  constructor(
    readonly code: RoyalAIErrorCode,
    readonly availableCount?: number,
  ) {
    super(code)
    this.name = 'RoyalAIError'
  }
}

function normalizeText(value: string) {
  return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function categoryScore(category: ProductCategory, brief: GiftBrief) {
  let score = brief.preferences.includes(category) ? 8 : 0
  const context = normalizeText(`${brief.occasion} ${brief.recipient}`)
  const recipient = normalizeText(brief.recipient)

  const isWedding = ['mariage', 'mariee', 'fiancailles', 'زفاف', 'عرس', 'عروس', 'خطوبة', 'زواج']
    .some((word) => context.includes(word))
  const isCelebration = ['anniversaire', 'birthday', 'fete', 'ميلاد', 'عيد', 'ذكرى']
    .some((word) => context.includes(word))
  const isBride = ['mariee', 'bride', 'عروس']
    .some((word) => context.includes(word))
  const isMother = ['mere', 'mother', 'mom', 'ام', 'والدة']
    .some((word) => recipient.includes(word))
  const isPartner = ['partenaire', 'partner', 'شريك', 'زوج', 'حبيب']
    .some((word) => recipient.includes(word))
  const isFriend = ['ami', 'amie', 'friend', 'صديق', 'صديقة']
    .some((word) => recipient.includes(word))
  const isMan = ['pere', 'father', 'dad', 'homme', 'اب', 'والد']
    .some((word) => recipient.includes(word))

  if (isWedding) {
    score += ['weddings', 'gift-boxes', 'personalized'].includes(category)
      ? 7
      : ['personal', 'jewelry', 'chocolate'].includes(category) ? 2 : 1
  }
  if (isCelebration) {
    score += ['personal', 'personalized', 'gift-boxes'].includes(category)
      ? 4
      : ['perfumes', 'chocolate', 'jewelry'].includes(category) ? 3 : 1
  }
  if (isBride) score += ['weddings', 'gift-boxes', 'women', 'jewelry'].includes(category) ? 3 : 0
  if (isMother) score += ['personal', 'women', 'jewelry', 'home-fragrance', 'chocolate', 'gift-boxes'].includes(category) ? 4 : 1
  if (isPartner) score += ['perfumes', 'jewelry', 'chocolate', 'gift-boxes'].includes(category) ? 4 : 1
  if (isFriend) score += ['personal', 'personalized', 'gift-boxes', 'chocolate'].includes(category) ? 3 : 0
  if (isMan) score += ['men', 'gift-boxes'].includes(category) ? 4 : 0
  return score
}

function eligibleProducts(brief: GiftBrief, catalog: Product[]) {
  const eligible = catalog.filter((product) => brief.maxBudget === null || product.price <= brief.maxBudget)
  if (eligible.length < 3) throw new RoyalAIError('insufficient-budget', eligible.length)
  return eligible
}

function rankCatalog(brief: GiftBrief, eligible: Product[]) {
  return [...eligible]
    .sort((a, b) => categoryScore(b.category, brief) - categoryScore(a.category, brief) || a.price - b.price)
    .slice(0, 3)
}

function apiEndpoint() {
  const configuredEndpoint = import.meta.env.VITE_ROYAL_AI_API_URL?.trim()
  if (!configuredEndpoint) return null

  let endpoint: URL
  try {
    endpoint = new URL(configuredEndpoint, window.location.origin)
  } catch {
    throw new RoyalAIError('invalid-endpoint')
  }

  if (endpoint.origin !== window.location.origin || !endpoint.pathname.startsWith('/api/')) {
    throw new RoyalAIError('invalid-endpoint')
  }
  return endpoint.pathname + endpoint.search
}

async function rankWithApi(brief: GiftBrief, eligible: Product[], endpoint: string): Promise<Product[]> {
  let response: Response
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 15_000)
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        language: brief.language,
        occasion: brief.occasion,
        recipient: brief.recipient,
        maxBudget: brief.maxBudget,
        preferences: brief.preferences,
        catalog: eligible.map((product) => ({
          id: product.id,
          name: product.name[brief.language],
          category: product.category,
          description: product.description[brief.language],
          price: product.price,
        })),
      }),
    })
  } catch {
    throw new RoyalAIError('api-unavailable')
  } finally {
    window.clearTimeout(timeout)
  }

  if (!response.ok) throw new RoyalAIError('api-unavailable')

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new RoyalAIError('invalid-response')
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('productIds' in payload) ||
    !Array.isArray(payload.productIds) ||
    payload.productIds.length !== 3 ||
    !payload.productIds.every((id): id is Product['id'] =>
      typeof id === 'string' ? id.trim().length > 0 : Number.isSafeInteger(id))
  ) {
    throw new RoyalAIError('invalid-response')
  }

  const eligibleById = new Map(eligible.map((product) => [product.id, product]))
  const recommendations = payload.productIds.map((id) => eligibleById.get(id))
  if (new Set(payload.productIds).size !== 3 || !recommendations.every((product): product is Product => product !== undefined)) {
    throw new RoyalAIError('invalid-response')
  }

  return recommendations
}

export async function recommendGifts(brief: GiftBrief, catalog: Product[] = products): Promise<Product[]> {
  const eligible = eligibleProducts(brief, catalog)
  const endpoint = apiEndpoint()
  return endpoint ? rankWithApi(brief, eligible, endpoint) : rankCatalog(brief, eligible)
}
