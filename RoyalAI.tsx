import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Check, RefreshCw, Send, Sparkles } from 'lucide-react'
import { recommendGifts, RoyalAIError, type GiftBrief } from './royalAi'
import type { Language, Product, ProductCategory } from './types'

type Step = 'occasion' | 'recipient' | 'budget' | 'preferences'
type ChatMessage = { id: number; role: 'assistant' | 'user'; text: string }

const text = {
  ar: {
    eyebrow: 'مساعد الإهداء الشخصي',
    title: 'ROYAL AI',
    intro: 'أخبرني عن المناسبة والشخص الذي تهديه، وسأقترح لك اختيارات من مجموعتنا الفعلية.',
    catalogNote: 'كل اقتراح من كتالوج ROYAL GIFT — الأسعار كما هي، بلا منتجات أو مخزون مُفترض.',
    occasionQuestion: 'ما المناسبة التي تحتفل بها؟',
    recipientQuestion: 'ولمن تبحث عن الهدية؟',
    budgetQuestion: 'ما الحد الأعلى لميزانيتك بالدينار الجزائري؟',
    preferenceQuestion: 'ما الفئة أو الطابع الذي تفضّله؟ اختر ما يناسبك.',
    occasionOptions: ['عيد ميلاد', 'زفاف', 'خطوبة', 'ذكرى', 'شكر وامتنان'],
    recipientOptions: ['الشريك', 'الأم', 'العروس', 'صديق أو صديقة', 'أحد أفراد العائلة'],
    occasionPlaceholder: 'اكتب المناسبة...',
    recipientPlaceholder: 'اكتب صلة القرابة أو لمن الهدية...',
    budgetPlaceholder: 'مثال: 8000',
    submit: 'متابعة',
    skipBudget: 'لا أحدد ميزانية',
    categories: {
      perfumes: 'عطور',
      weddings: 'هدايا الأعراس',
      personal: 'هدايا شخصية',
      'gift-boxes': 'صناديق الهدايا',
      women: 'هدايا نسائية',
      men: 'هدايا رجالية',
      jewelry: 'إكسسوارات ومجوهرات',
      'home-fragrance': 'العطور المنزلية',
      chocolate: 'الشوكولاتة',
      personalized: 'هدايا مخصصة',
    },
    noPreference: 'لا تفضيل محدد',
    generate: 'اقترح هداياي الثلاث',
    searching: 'أراجع الكتالوج وأرتّب الخيارات المناسبة لك...',
    complete: 'هذه ثلاثة اقتراحات من مجموعتنا، مرتبة وفق المناسبة وتفضيلاتك.',
    reason: 'اختيار من فئة',
    reasonRecipient: 'يناسب هدية لـ',
    reasonOccasion: 'في مناسبة',
    add: 'أضف إلى الحقيبة',
    added: 'أُضيفت إلى حقيبتك',
    reset: 'استشارة جديدة',
    number: 'الاقتراح',
    budgetError: 'أدخل ميزانية صحيحة أو اختر عدم تحديدها.',
    insufficient: (available: number) => `${available === 0 ? 'لا توجد منتجات' : available === 1 ? 'يوجد منتج واحد فقط' : 'يوجد منتجان فقط'} في الكتالوج ضمن هذه الميزانية؛ ارفع الحد لعرض ثلاثة اقتراحات.`,
    apiUnavailable: 'تعذّر الوصول إلى خدمة ROYAL AI. لم نستخدم اقتراحات بديلة؛ حاول مجدداً بعد قليل.',
    invalidEndpoint: 'إعداد نقطة اتصال ROYAL AI غير صالح. يجب أن يكون مسار API آمناً على النطاق نفسه.',
    invalidResponse: 'أعادت خدمة ROYAL AI بيانات غير متوقعة. لم نعرضها؛ يرجى المحاولة لاحقاً.',
    unexpected: 'حدث خطأ أثناء إعداد الاقتراحات. حاول مجدداً.',
    progress: ['المناسبة', 'المهدى إليه', 'الميزانية', 'التفضيلات'],
    count: (count: number) => `${count} منتجات متوفرة في الكتالوج`,
    priceNote: 'السعر من الكتالوج',
    editBudget: 'تعديل الميزانية',
  },
  fr: {
    eyebrow: 'Votre concierge cadeaux',
    title: 'ROYAL AI',
    intro: 'Parlez-moi de l’occasion et de la personne à gâter. Je vous guiderai parmi notre véritable collection.',
    catalogNote: 'Chaque suggestion vient du catalogue ROYAL GIFT — prix indiqués selon le catalogue, sans inventer produits ni stock.',
    occasionQuestion: 'Quelle occasion souhaitez-vous célébrer ?',
    recipientQuestion: 'À qui destinez-vous ce cadeau ?',
    budgetQuestion: 'Quel est votre budget maximum en dinars algériens ?',
    preferenceQuestion: 'Quel univers préférez-vous ? Choisissez une ou plusieurs options.',
    occasionOptions: ['Anniversaire', 'Mariage', 'Fiançailles', 'Souvenir', 'Remerciement'],
    recipientOptions: ['Mon ou ma partenaire', 'Ma mère', 'La mariée', 'Un ami ou une amie', 'Un proche'],
    occasionPlaceholder: 'Précisez l’occasion…',
    recipientPlaceholder: 'Votre lien avec la personne…',
    budgetPlaceholder: 'Ex. : 8 000',
    submit: 'Continuer',
    skipBudget: 'Sans budget défini',
    categories: {
      perfumes: 'Parfums',
      weddings: 'Cadeaux de mariage',
      personal: 'Cadeaux personnalisés',
      'gift-boxes': 'Coffrets cadeaux',
      women: 'Cadeaux femme',
      men: 'Cadeaux homme',
      jewelry: 'Bijoux et accessoires',
      'home-fragrance': 'Parfums d’intérieur',
      chocolate: 'Chocolats',
      personalized: 'Cadeaux personnalisés',
    },
    noPreference: 'Aucune préférence',
    generate: 'Voir mes trois idées',
    searching: 'Je parcours le catalogue et sélectionne les options adaptées…',
    complete: 'Voici trois idées issues de notre collection, classées selon vos envies.',
    reason: 'Une idée de la catégorie',
    reasonRecipient: 'pour',
    reasonOccasion: 'à l’occasion de',
    add: 'Ajouter au panier',
    added: 'Ajouté à votre panier',
    reset: 'Nouvelle recherche',
    number: 'Idée',
    budgetError: 'Saisissez un budget valide ou choisissez de ne pas le préciser.',
    insufficient: (available: number) => `Le catalogue ne contient que ${available} ${available === 1 ? 'article' : 'articles'} dans ce budget. Augmentez-le pour recevoir trois idées.`,
    apiUnavailable: 'Le service ROYAL AI est momentanément inaccessible. Aucune suggestion de remplacement n’a été affichée ; réessayez plus tard.',
    invalidEndpoint: 'La configuration de ROYAL AI est invalide. L’API doit être sécurisée et hébergée sur cette même origine.',
    invalidResponse: 'Le service ROYAL AI a renvoyé des données inattendues. Elles n’ont pas été affichées ; veuillez réessayer.',
    unexpected: 'Une erreur est survenue pendant la recherche. Veuillez réessayer.',
    progress: ['Occasion', 'Destinataire', 'Budget', 'Préférences'],
    count: (count: number) => `${count} articles dans le catalogue`,
    priceNote: 'Prix du catalogue',
    editBudget: 'Modifier le budget',
  },
} as const

function formatPrice(product: Product, language: Language) {
  const amount = new Intl.NumberFormat(language === 'ar' ? 'ar-DZ' : 'fr-DZ').format(product.price)
  return `${amount} ${language === 'ar' ? 'دج' : 'DZD'}`
}

function parseBudget(value: string) {
  const normalized = value.trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\s,٬]/g, '')
  if (!normalized) return null
  if (!/^\d+$/.test(normalized)) return Number.NaN
  return Number(normalized)
}

export default function RoyalAI({ language, products, onAddToCart }: { language: Language; products: Product[]; onAddToCart: (product: Product) => void }) {
  const t = text[language]
  const categoryOrder = [...new Set(products.map((product) => product.category))]
  const [step, setStep] = useState<Step>('occasion')
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', text: t.intro },
    { id: 1, role: 'assistant', text: t.occasionQuestion },
  ])
  const [occasion, setOccasion] = useState('')
  const [recipient, setRecipient] = useState('')
  const [occasionDraft, setOccasionDraft] = useState('')
  const [recipientDraft, setRecipientDraft] = useState('')
  const [budgetDraft, setBudgetDraft] = useState('')
  const [maxBudget, setMaxBudget] = useState<number | null>(null)
  const [preferences, setPreferences] = useState<ProductCategory[]>([])
  const [recommendations, setRecommendations] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [budgetIssue, setBudgetIssue] = useState(false)
  const [addedIds, setAddedIds] = useState<Product['id'][]>([])
  const nextId = useRef(2)
  const conversationEnd = useRef<HTMLDivElement>(null)
  const stepIndex = ['occasion', 'recipient', 'budget', 'preferences'].indexOf(step)

  useEffect(() => {
    conversationEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, recommendations, error])

  useEffect(() => {
    const productsById = new Map(products.map((product) => [product.id, product]))
    setRecommendations((current) => {
      const updated = current.map((product) => productsById.get(product.id))
      if (updated.some((product) => product === undefined || (maxBudget !== null && product.price > maxBudget))) return []
      return updated.filter((product): product is Product => product !== undefined)
    })
    setAddedIds((current) => current.filter((id) => productsById.has(id)))
  }, [maxBudget, products])

  const addMessages = (userText: string, assistantText: string) => {
    setMessages((current) => [
      ...current,
      { id: nextId.current++, role: 'user', text: userText },
      { id: nextId.current++, role: 'assistant', text: assistantText },
    ])
  }

  const submitOccasion = (value: string) => {
    const answer = value.trim()
    if (!answer) return
    setOccasion(answer)
    setOccasionDraft('')
    setStep('recipient')
    addMessages(answer, t.recipientQuestion)
  }

  const submitRecipient = (value: string) => {
    const answer = value.trim()
    if (!answer) return
    setRecipient(answer)
    setRecipientDraft('')
    setStep('budget')
    addMessages(answer, t.budgetQuestion)
  }

  const submitBudget = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = parseBudget(budgetDraft)
    if (value !== null && (!Number.isSafeInteger(value) || value <= 0)) {
      setError(t.budgetError)
      return
    }
    setError('')
    setBudgetIssue(false)
    setMaxBudget(value)
    setStep('preferences')
    addMessages(value === null ? t.skipBudget : `${new Intl.NumberFormat(language === 'ar' ? 'ar-DZ' : 'fr-DZ').format(value)} ${language === 'ar' ? 'دج' : 'DZD'}`, t.preferenceQuestion)
  }

  const togglePreference = (category: ProductCategory) => {
    setPreferences((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category])
  }

  const generateRecommendations = async () => {
    setLoading(true)
    setError('')
    setBudgetIssue(false)
    setRecommendations([])
    const selectedPreferences = preferences.length
      ? preferences.map((category) => t.categories[category]).join(language === 'ar' ? '، ' : ', ')
      : t.noPreference
    addMessages(selectedPreferences, t.searching)

    const brief: GiftBrief = { language, occasion, recipient, maxBudget, preferences }
    try {
      const results = await recommendGifts(brief, products)
      setRecommendations(results)
      setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', text: t.complete }])
    } catch (caught) {
      if (caught instanceof RoyalAIError) {
        switch (caught.code) {
          case 'insufficient-budget':
            setError(t.insufficient(caught.availableCount ?? 0))
            setBudgetIssue(true)
            break
          case 'invalid-endpoint':
            setError(t.invalidEndpoint)
            break
          case 'api-unavailable':
            setError(t.apiUnavailable)
            break
          case 'invalid-response':
            setError(t.invalidResponse)
            break
        }
      } else {
        console.error('ROYAL AI recommendation failed unexpectedly.', caught)
        setError(t.unexpected)
      }
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setStep('occasion')
    setMessages([
      { id: nextId.current++, role: 'assistant', text: t.intro },
      { id: nextId.current++, role: 'assistant', text: t.occasionQuestion },
    ])
    setOccasion('')
    setRecipient('')
    setBudgetDraft('')
    setMaxBudget(null)
    setPreferences([])
    setRecommendations([])
    setAddedIds([])
    setError('')
    setBudgetIssue(false)
  }

  return (
    <section className="royal-ai-section" id="royal-ai">
      <div className="section-heading royal-ai-heading">
        <span><Sparkles size={14} />{t.eyebrow}</span>
        <h2>{t.title}</h2>
        <p>{t.intro}</p>
      </div>

      <div className="royal-ai-shell">
        <aside className="royal-ai-aside">
          <div className="ai-emblem"><Bot size={27} strokeWidth={1.4} /><span>RG</span></div>
          <span className="ai-kicker">ROYAL GIFT · ALGERIA</span>
          <h3>{language === 'ar' ? 'هدية تحمل معنى.' : 'Un cadeau qui a du sens.'}</h3>
          <p>{t.catalogNote}</p>
          <div className="ai-assurance"><Sparkles size={15} /><span>{t.count(products.length)}</span></div>
          <div className="ai-progress" aria-label={language === 'ar' ? 'مراحل الاستشارة' : 'Étapes du conseil'}>
            {t.progress.map((label, index) => (
              <div className={index <= stepIndex || recommendations.length > 0 ? 'ai-progress-step active' : 'ai-progress-step'} key={label}>
                <span>{index < stepIndex || recommendations.length > 0 ? <Check size={12} /> : index + 1}</span>
                <small>{label}</small>
              </div>
            ))}
          </div>
        </aside>

        <div className="ai-chat">
          <div className="ai-chat-header">
            <div className="ai-status-dot" />
            <div><b>ROYAL AI</b><small>{language === 'ar' ? 'مستشارك الشخصي للهدايا' : 'Votre conseiller cadeaux'}</small></div>
            {recommendations.length > 0 && <button className="ai-reset" onClick={reset}><RefreshCw size={14} />{t.reset}</button>}
          </div>

          <div className="ai-conversation" aria-live="polite">
            {messages.map((message) => (
              <div className={`ai-message ${message.role}`} key={message.id}>
                {message.role === 'assistant' && <span className="ai-avatar"><Sparkles size={13} /></span>}
                <p>{message.text}</p>
              </div>
            ))}
            {recommendations.length > 0 && (
              <div className="ai-recommendations">
                {recommendations.map((product, index) => (
                  <article className="ai-product-card" key={product.id}>
                    <div className="ai-product-image">
                      <img src={product.image} alt={product.name[language]} loading="lazy" />
                      <span>{t.number} 0{index + 1}</span>
                    </div>
                    <div className="ai-product-details">
                      <span className="ai-product-category">{t.categories[product.category]}</span>
                      <h4>{product.name[language]}</h4>
                      <p>{t.reason} {t.categories[product.category]}, {t.reasonRecipient} {recipient} {t.reasonOccasion} «{occasion}».</p>
                      <div className="ai-product-footer">
                        <b>{formatPrice(product, language)}</b>
                        <small>{t.priceNote}</small>
                      </div>
                      <button className={addedIds.includes(product.id) ? 'ai-add added' : 'ai-add'} onClick={() => {
                        onAddToCart(product)
                        setAddedIds((current) => current.includes(product.id) ? current : [...current, product.id])
                      }}>
                        {addedIds.includes(product.id) ? <Check size={14} /> : null}
                        {addedIds.includes(product.id) ? t.added : t.add}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {error && (
              <div className="ai-error" role="alert">
                <span>{error}</span>
                {budgetIssue && <button className="ai-budget-edit" onClick={() => {
                  setStep('budget')
                  setError('')
                  setBudgetIssue(false)
                  setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', text: t.budgetQuestion }])
                }}>{t.editBudget}</button>}
              </div>
            )}
            <div ref={conversationEnd} />
          </div>

          {!recommendations.length && (
            <div className="ai-input-area">
              {step === 'occasion' && (
                <>
                  <div className="ai-quick-replies">
                    {t.occasionOptions.map((option) => <button key={option} onClick={() => submitOccasion(option)}>{option}</button>)}
                  </div>
                  <form className="ai-input-row" onSubmit={(event) => { event.preventDefault(); submitOccasion(occasionDraft) }}>
                    <input value={occasionDraft} onChange={(event) => setOccasionDraft(event.target.value)} placeholder={t.occasionPlaceholder} />
                    <button aria-label={t.submit} type="submit"><Send size={16} /></button>
                  </form>
                </>
              )}
              {step === 'recipient' && (
                <>
                  <div className="ai-quick-replies">
                    {t.recipientOptions.map((option) => <button key={option} onClick={() => submitRecipient(option)}>{option}</button>)}
                  </div>
                  <form className="ai-input-row" onSubmit={(event) => { event.preventDefault(); submitRecipient(recipientDraft) }}>
                    <input value={recipientDraft} onChange={(event) => setRecipientDraft(event.target.value)} placeholder={t.recipientPlaceholder} />
                    <button aria-label={t.submit} type="submit"><Send size={16} /></button>
                  </form>
                </>
              )}
              {step === 'budget' && (
                <form className="ai-budget-form" onSubmit={submitBudget}>
                  <label>
                    <span>{t.budgetQuestion}</span>
                    <div className="ai-budget-input"><input dir="ltr" inputMode="numeric" type="text" value={budgetDraft} onChange={(event) => setBudgetDraft(event.target.value)} placeholder={t.budgetPlaceholder} /><b>DZD</b></div>
                  </label>
                  <div className="ai-budget-actions">
                    <button className="ai-continue" type="submit">{t.submit}<Send size={14} /></button>
                    <button className="ai-skip" type="button" onClick={() => { setBudgetDraft(''); setMaxBudget(null); setError(''); setBudgetIssue(false); setStep('preferences'); addMessages(t.skipBudget, t.preferenceQuestion) }}>{t.skipBudget}</button>
                  </div>
                </form>
              )}
              {step === 'preferences' && (
                <div className="ai-preferences">
                  <div className="ai-preference-options">
                    {categoryOrder.map((category) => (
                      <button
                        aria-pressed={preferences.includes(category)}
                        className={preferences.includes(category) ? 'selected' : ''}
                        key={category}
                        onClick={() => togglePreference(category)}
                      >
                        {preferences.includes(category) ? <Check size={13} /> : null}{t.categories[category]}
                      </button>
                    ))}
                    <button className="ai-no-preference" onClick={() => setPreferences([])}>{t.noPreference}</button>
                  </div>
                  <button className="ai-generate" disabled={loading} onClick={generateRecommendations}>
                    {loading ? <span className="ai-spinner" /> : <Sparkles size={16} />}
                    {loading ? t.searching : t.generate}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
