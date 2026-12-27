import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Gift,
  Instagram,
  Languages,
  Menu,
  Minus,
  Plus,
  Search,
  Settings2,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import RoyalAI from './RoyalAI'
import OwnerPanel from './OwnerPanel'
import World3D from './World3D'
import { ROYAL_GIFT_PRICE_RANGES } from './catalog'
import {
  createInitialManagedProducts,
  readManagedProducts,
  saveManagedProducts,
  toStorefrontProducts,
  type ManagedProduct,
} from './productStore'
import type { Language, Product, ProductCategory } from './types'

type CartItem = { product: Product; quantity: number }
type CustomerDetails = { name: string; phone: string; wilaya: string; address: string; note: string }

const copy = {
  ar: {
    announcement: 'الهدايا التي تُصاغ لتبقى في الذاكرة',
    delivery: 'توصيل إلى 58 ولاية — يُؤكد حسب التغطية',
    home: 'الرئيسية',
    shop: 'المجموعة',
    royalAi: 'مساعد الهدايا',
    world: 'عالمنا',
    storyLink: 'حكايتنا',
    bag: 'حقيبة التسوق',
    eyebrow: 'فنّ الإهداء، على طريقتنا',
    heroTitle: 'لأن بعض الهدايا',
    heroAccent: 'تستحق الخلود.',
    heroDescription: 'اكتشف عالماً من العطور المختارة والهدايا المصممة لترافق أجمل لحظات حياتك.',
    discover: 'اكتشف المجموعة',
    virtualTour: 'جولة افتراضية 3D',
    heroNote: 'اختيارات أنيقة، وتفاصيل بعناية',
    madeFor: 'صُنعت لتُهدى',
    collection: 'المجموعة المختارة',
    shopTitle: 'اختيارات تليق بك',
    shopDescription: 'قطع منتقاة بعناية، لتقول الكثير دون كلمات.',
    all: 'كل القطع',
    allPrices: 'كل الأسعار',
    ariaPriceFilter: 'تصفية حسب السعر',
    previewOnly: 'معاينة فقط — غير متاح للبيع',
    previewImage: 'الصورة الفعلية قيد الإعداد',
    previewDetails: 'تفاصيل المنتج قيد الاعتماد. لا يمكن طلب هذه المعاينة حالياً.',
    perfumes: 'عطور',
    weddings: 'هدايا الأعراس',
    personal: 'هدايا شخصية',
    giftBoxes: 'صناديق الهدايا',
    women: 'هدايا نسائية',
    men: 'هدايا رجالية',
    jewelry: 'إكسسوارات ومجوهرات',
    homeFragrance: 'العطور المنزلية',
    chocolate: 'الشوكولاتة',
    personalized: 'هدايا مخصصة',
    search: 'ابحث عن هدية...',
    add: 'أضف إلى الحقيبة',
    noResults: 'لم نعثر على قطع مطابقة. جرّب عبارة أخرى.',
    storyEyebrow: 'فلسفتنا',
    storyTitle: 'ليست مجرد هدية،',
    storyAccent: 'بل ذكرى تُروى.',
    storyDescription: 'في ROYAL GIFT نؤمن أن قيمة الهدية في الشعور الذي تحمله. لذلك نختار تفاصيلنا بعناية، من المنتج إلى التغليف، لتصل لحظتك كما تخيلتها.',
    browse: 'تصفّح المجموعة',
    newsletterEyebrow: 'ابقَ في دائرتنا الملكية',
    newsletterTitle: 'لحظات أجمل تبدأ بتفصيل.',
    newsletterDescription: 'تابع جديد المجموعات والهدايا الموسمية.',
    followInstagram: 'تابعنا على إنستغرام',
    footerDescription: 'هدايا مختارة بعناية، لتفاصيل لا تُنسى.',
    bagTitle: 'حقيبة التسوق',
    checkout: 'إتمام الطلب',
    emptyBag: 'حقيبتك فارغة حالياً',
    explore: 'اكتشف المجموعة',
    subtotal: 'المجموع',
    deliveryNote: 'تكلفة التوصيل تُحدد عند تأكيد الطلب.',
    continue: 'متابعة الطلب',
    checkoutNote: 'أدخل معلوماتك، وسنجهّز رسالة طلبك عبر واتساب.',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    wilaya: 'الولاية',
    address: 'العنوان بالتفصيل',
    note: 'ملاحظات (اختياري)',
    estimatedTotal: 'الإجمالي التقديري',
    sendWhatsApp: 'إرسال الطلب عبر واتساب',
    backToBag: 'العودة إلى الحقيبة',
    orderTitle: 'طلب جديد من ROYAL GIFT',
    nameLabel: 'الاسم',
    phoneLabel: 'الهاتف',
    wilayaLabel: 'الولاية',
    addressLabel: 'العنوان',
    totalLabel: 'الإجمالي',
    noteLabel: 'ملاحظات',
    sentTitle: 'طلبك جاهز',
    sentDescription: 'أكمل إرسال الرسالة عبر واتساب لتأكيد طلبك مع المتجر.',
    continueShopping: 'متابعة التسوق',
    ariaMenu: 'القائمة',
    ariaBag: 'حقيبة التسوق',
    ariaSearch: 'ابحث في المجموعة',
    ariaAdd: 'أضف إلى الحقيبة',
    manageProducts: 'إدارة المنتجات',
    catalogStorageError: 'تعذر تحميل كتالوج هذا المتصفح. لم نكتب فوق بياناته؛ راجع التخزين قبل إجراء تغييرات.',
    footerShop: 'المجموعة',
    footerWorld: 'عالمنا الافتراضي',
    allWishes: 'لكل حكاية هدية',
  },
  fr: {
    announcement: 'Des cadeaux précieux, faits pour rester en mémoire',
    delivery: 'Livraison dans les 58 wilayas — selon la couverture',
    home: 'Accueil',
    shop: 'Collection',
    royalAi: 'ROYAL AI',
    world: 'Notre univers',
    storyLink: 'Notre histoire',
    bag: 'Mon panier',
    eyebrow: 'L’art d’offrir, autrement',
    heroTitle: 'Certains cadeaux',
    heroAccent: 'sont éternels.',
    heroDescription: 'Découvrez des parfums choisis et des cadeaux imaginés pour accompagner vos plus beaux instants.',
    discover: 'Découvrir la collection',
    virtualTour: 'Visite virtuelle 3D',
    heroNote: 'Des pièces choisies avec soin',
    madeFor: 'Pensé pour offrir',
    collection: 'La collection signature',
    shopTitle: 'Des attentions à votre image',
    shopDescription: 'Des pièces choisies avec soin, pour dire l’essentiel sans un mot.',
    all: 'Tout découvrir',
    allPrices: 'Tous les prix',
    ariaPriceFilter: 'Filtrer par prix',
    previewOnly: 'Aperçu — pas encore disponible à la vente',
    previewImage: 'Visuel réel en préparation',
    previewDetails: 'La fiche produit est en cours de validation. Cet aperçu ne peut pas être commandé.',
    perfumes: 'Parfums',
    weddings: 'Cadeaux de mariage',
    personal: 'Cadeaux personnalisés',
    giftBoxes: 'Coffrets cadeaux',
    women: 'Cadeaux femme',
    men: 'Cadeaux homme',
    jewelry: 'Bijoux et accessoires',
    homeFragrance: 'Parfums d’intérieur',
    chocolate: 'Chocolats',
    personalized: 'Cadeaux personnalisés',
    search: 'Rechercher un cadeau…',
    add: 'Ajouter au panier',
    noResults: 'Aucun cadeau ne correspond. Essayez une autre recherche.',
    storyEyebrow: 'Notre philosophie',
    storyTitle: 'Bien plus qu’un cadeau,',
    storyAccent: 'une histoire à raconter.',
    storyDescription: 'Chez ROYAL GIFT, la valeur d’un cadeau se révèle dans l’émotion qu’il transmet. Chaque détail est choisi avec soin, du présent à son écrin, pour que l’instant soit exactement comme vous l’aviez imaginé.',
    browse: 'Parcourir la collection',
    newsletterEyebrow: 'Entrez dans le cercle royal',
    newsletterTitle: 'Les beaux instants naissent d’un détail.',
    newsletterDescription: 'Découvrez nos nouveautés et nos idées cadeaux de saison.',
    followInstagram: 'Suivez-nous sur Instagram',
    footerDescription: 'Des cadeaux choisis avec soin, pour des instants inoubliables.',
    bagTitle: 'Votre panier',
    checkout: 'Finaliser la commande',
    emptyBag: 'Votre panier est encore vide',
    explore: 'Découvrir la collection',
    subtotal: 'Sous-total',
    deliveryNote: 'Les frais de livraison seront confirmés avec votre commande.',
    continue: 'Continuer la commande',
    checkoutNote: 'Vos coordonnées nous permettront de préparer votre message WhatsApp.',
    fullName: 'Nom et prénom',
    phone: 'Numéro de téléphone',
    wilaya: 'Wilaya',
    address: 'Adresse complète',
    note: 'Un petit mot (facultatif)',
    estimatedTotal: 'Total estimé',
    sendWhatsApp: 'Envoyer la commande sur WhatsApp',
    backToBag: 'Retour au panier',
    orderTitle: 'Nouvelle commande ROYAL GIFT',
    nameLabel: 'Nom',
    phoneLabel: 'Téléphone',
    wilayaLabel: 'Wilaya',
    addressLabel: 'Adresse',
    totalLabel: 'Total',
    noteLabel: 'Note',
    sentTitle: 'Votre commande est prête',
    sentDescription: 'Envoyez le message WhatsApp pour confirmer votre commande avec la boutique.',
    continueShopping: 'Continuer mes achats',
    ariaMenu: 'Ouvrir le menu',
    ariaBag: 'Ouvrir le panier',
    ariaSearch: 'Rechercher dans la collection',
    ariaAdd: 'Ajouter au panier',
    manageProducts: 'Gérer les produits',
    catalogStorageError: 'Impossible de charger le catalogue de ce navigateur. Aucune donnée n’a été remplacée ; vérifiez le stockage avant toute modification.',
    footerShop: 'Collection',
    footerWorld: 'Univers virtuel',
    allWishes: 'Un cadeau pour chaque histoire',
  },
} as const

const categoryLabels: Record<ProductCategory, keyof typeof copy.ar> = {
  perfumes: 'perfumes',
  weddings: 'weddings',
  personal: 'personal',
  'gift-boxes': 'giftBoxes',
  women: 'women',
  men: 'men',
  jewelry: 'jewelry',
  'home-fragrance': 'homeFragrance',
  chocolate: 'chocolate',
  personalized: 'personalized',
}

const money = (amount: number, language: Language) =>
  `${new Intl.NumberFormat(language === 'ar' ? 'ar-DZ' : 'fr-DZ').format(amount)} ${language === 'ar' ? 'دج' : 'DZD'}`

export default function App() {
  const [language, setLanguage] = useState<Language>('ar')
  const [managedProducts, setManagedProducts] = useState<ManagedProduct[]>(createInitialManagedProducts)
  const [catalogStorageError, setCatalogStorageError] = useState(false)
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [category, setCategory] = useState<ProductCategory | 'all'>('all')
  const [priceRange, setPriceRange] = useState('all')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [customer, setCustomer] = useState<CustomerDetails>({ name: '', phone: '', wilaya: '', address: '', note: '' })
  const [sent, setSent] = useState(false)
  const t = copy[language]
  const DirectionArrow = language === 'ar' ? ArrowLeft : ArrowRight

  useEffect(() => {
    try {
      setManagedProducts(readManagedProducts())
    } catch (error) {
      console.error('Unable to load the local ROYAL GIFT catalog.', error)
      setCatalogStorageError(true)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  const storefrontProducts = useMemo(() => toStorefrontProducts(managedProducts), [managedProducts])
  const activeManagedIds = useMemo(
    () => new Set(storefrontProducts.map((product) => String(product.id))),
    [storefrontProducts],
  )

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(language)
    const selectedRange = ROYAL_GIFT_PRICE_RANGES.find((range) => range.id === priceRange)
    return storefrontProducts.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesPrice = !selectedRange
        || (product.price >= selectedRange.min && (selectedRange.max === null || product.price <= selectedRange.max))
      const searchableText = `${product.name[language]} ${product.description[language]}`.toLocaleLowerCase(language)
      return matchesCategory && matchesPrice && searchableText.includes(normalizedQuery)
    })
  }, [category, language, priceRange, query, storefrontProducts])

  const catalogPreviews = useMemo(() => {
    if (priceRange !== 'all') return []
    const normalizedQuery = query.trim().toLocaleLowerCase(language)
    return managedProducts.filter((entry) => {
      if (activeManagedIds.has(entry.id)) return false
      if (category !== 'all' && entry.category !== category) return false
      const searchableText = `${entry.name.ar} ${entry.name.fr} ${entry.description.ar} ${entry.sku}`
        .toLocaleLowerCase(language)
      return searchableText.includes(normalizedQuery)
    })
  }, [activeManagedIds, category, language, managedProducts, priceRange, query])

  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const persistManagedProducts = (nextProducts: ManagedProduct[]) => {
    if (catalogStorageError) return false
    try {
      saveManagedProducts(nextProducts)
      const currentProducts = new Map(
        toStorefrontProducts(nextProducts).map((product) => [String(product.id), product]),
      )
      setManagedProducts(nextProducts)
      setCart((items) => items.flatMap((item) => {
        const currentProduct = currentProducts.get(String(item.product.id))
        return currentProduct ? [{ ...item, product: currentProduct }] : []
      }))
      return true
    } catch (error) {
      console.error('Unable to save the local ROYAL GIFT catalog.', error)
      setCatalogStorageError(true)
      return false
    }
  }

  const add = (product: Product) => setCart((items) => {
    const existing = items.find((item) => item.product.id === product.id)
    return existing
      ? items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { product, quantity: 1 }]
  })

  const change = (id: Product['id'], amount: number) => setCart((items) =>
    items.map((item) => item.product.id === id ? { ...item, quantity: item.quantity + amount } : item)
      .filter((item) => item.quantity > 0),
  )

  const updateCustomer = (field: keyof CustomerDetails, value: string) =>
    setCustomer((details) => ({ ...details, [field]: value }))

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = [
      t.orderTitle,
      `${t.nameLabel}: ${customer.name}`,
      `${t.phoneLabel}: ${customer.phone}`,
      `${t.wilayaLabel}: ${customer.wilaya}`,
      `${t.addressLabel}: ${customer.address}`,
      ...cart.map(({ product, quantity }) => `${product.name[language]} × ${quantity}`),
      `${t.totalLabel}: ${money(total, language)}`,
      `${t.noteLabel}: ${customer.note}`,
    ].join('\n')
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  const categories: Array<{ id: ProductCategory | 'all'; label: string }> = [
    { id: 'all', label: t.all },
    ...Array.from(new Set(managedProducts.map((product) => product.category)))
      .map((id) => ({ id, label: t[categoryLabels[id]] })),
  ]
  const priceRanges = ROYAL_GIFT_PRICE_RANGES.filter((range) =>
    storefrontProducts.some((product) =>
      (category === 'all' || product.category === category)
      && product.price >= range.min
      && (range.max === null || product.price <= range.max),
    ),
  )

  return (
    <main className="storefront">
      <div className="announcement">
        <span>{t.announcement}</span>
        <span className="announcement-divider" aria-hidden="true">✦</span>
        <span>{t.delivery}</span>
      </div>
      {catalogStorageError && <p className="catalog-storage-alert" role="alert">{t.catalogStorageError}</p>}

      <header className="header">
        <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t.ariaMenu}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
        <a className="brand" href="#home" aria-label="ROYAL GIFT — Home">
          <span className="brand-mark">RG</span>
          <span className="brand-wording"><b>ROYAL GIFT</b><small>GIFT WITH ELEGANCE</small></span>
        </a>
        <nav className={mobileOpen ? 'nav open' : 'nav'} aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Navigation principale'}>
          <a href="#home" onClick={() => setMobileOpen(false)}>{t.home}</a>
          <a href="#shop" onClick={() => setMobileOpen(false)}>{t.shop}</a>
          <a href="#royal-ai" onClick={() => setMobileOpen(false)}>{t.royalAi}</a>
          <a href="#world" onClick={() => setMobileOpen(false)}>{t.world}</a>
          <a href="#story" onClick={() => setMobileOpen(false)}>{t.storyLink}</a>
        </nav>
        <div className="header-actions">
          <button
            className="language-toggle"
            type="button"
            onClick={() => { setLanguage(language === 'ar' ? 'fr' : 'ar'); setMobileOpen(false) }}
            aria-label={language === 'ar' ? 'Passer en français' : 'التبديل إلى العربية'}
          >
            <Languages size={16} /><span>{language === 'ar' ? 'FR' : 'عربي'}</span>
          </button>
          <button className="icon-btn bag-button" onClick={() => setCartOpen(true)} aria-label={t.ariaBag}>
            <ShoppingBag /><span className="cart-count">{count}</span>
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /><Sparkles size={15} />{t.eyebrow}</div>
          <h1>{t.heroTitle}<br /><em>{t.heroAccent}</em></h1>
          <p>{t.heroDescription}</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#shop">{t.discover}<DirectionArrow size={17} /></a>
            <a className="text-link" href="#world">{t.virtualTour}<ArrowUpRight size={15} /></a>
          </div>
          <div className="hero-note"><span>✦</span>{t.heroNote}</div>
        </div>
        <div className="hero-art">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-image-frame">
            <img src="https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1100&q=90" alt={language === 'ar' ? 'عطر فاخر من ROYAL GIFT' : 'Un parfum précieux signé ROYAL GIFT'} />
          </div>
          <div className="hero-stamp"><span>THE</span><b>ROYAL</b><span>TOUCH</span></div>
          <div className="hero-caption"><small>COLLECTION Nº 01</small><b>Essence of Elegance</b></div>
          <span className="hero-side">ROYAL GIFT — ALGERIA</span>
        </div>
        <div className="hero-bottom-note"><Gift size={16} /><span>{t.madeFor}</span></div>
      </section>

      <section className="trust-strip" aria-label={language === 'ar' ? 'مميزاتنا' : 'Nos engagements'}>
        <div><b>✧</b><span>{language === 'ar' ? 'اختيارات منتقاة' : 'Sélection choisie'}</span></div>
        <div><b>◇</b><span>{language === 'ar' ? 'تغليف يليق باللحظة' : 'Écrins raffinés'}</span></div>
        <div><b>⌁</b><span>{language === 'ar' ? 'طلب سهل وسريع' : 'Commande simplifiée'}</span></div>
        <div><b>✦</b><span>{language === 'ar' ? 'خدمة في كل الجزائر' : 'Partout en Algérie'}</span></div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading">
          <span>{t.collection}</span>
          <h2>{t.shopTitle}</h2>
          <p>{t.shopDescription}</p>
        </div>
        <div className="shop-toolbar">
          <div className="filters" role="group" aria-label={language === 'ar' ? 'تصفية حسب الفئة' : 'Filtrer par catégorie'}>
            {categories.map(({ id, label }) => (
              <button key={id} className={category === id ? 'filter active' : 'filter'} onClick={() => { setCategory(id); setPriceRange('all') }}>{label}</button>
            ))}
          </div>
          <label className="price-filter">
            <span>{t.ariaPriceFilter}</span>
            <select aria-label={t.ariaPriceFilter} value={priceRange} onChange={(event) => setPriceRange(event.target.value)}>
              <option value="all">{t.allPrices}</option>
              {priceRanges.map((range) => <option key={range.id} value={range.id}>{range.label[language]}</option>)}
            </select>
          </label>
          <label className="search" aria-label={t.ariaSearch}>
            <Search size={17} />
            <input placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>
        <div className="product-grid">
          {filtered.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name[language]} loading="lazy" />
                {product.tag && <span className="product-tag">{product.tag[language]}</span>}
                <button className="quick-add" onClick={() => add(product)} aria-label={t.ariaAdd}><Plus size={19} /></button>
              </div>
              <div className="product-meta">
                <span>{t[categoryLabels[product.category]]}</span>
                <span>{product.sku ?? `RG — ${String(product.id).padStart(3, '0')}`}</span>
              </div>
              <h3>{product.name[language]}</h3>
              <p>{product.description[language]}</p>
              <div className="product-bottom">
                <b>{money(product.price, language)}</b>
                {product.oldPrice && <del>{money(product.oldPrice, language)}</del>}
                <button onClick={() => add(product)}>{t.add}</button>
              </div>
            </article>
          ))}
          {catalogPreviews.map((product) => (
            <article className="product-card product-card-preview" key={`preview-${product.id}`}>
              <div className="product-image product-image-placeholder">
                <span className="product-tag">{t.previewOnly}</span>
                {product.image
                  ? <img src={product.image} alt={product.name[language]} loading="lazy" />
                  : (
                    <div className="preview-image-copy">
                      <Gift size={34} strokeWidth={1.2} />
                      <b>ROYAL GIFT</b>
                      <span>{t.previewImage}</span>
                    </div>
                  )}
              </div>
              <div className="product-meta">
                <span>{t[categoryLabels[product.category]]}</span>
                <span>{product.sku}</span>
              </div>
              <h3>{product.name[language]}</h3>
              <p>{t.previewDetails}</p>
            </article>
          ))}
        </div>
        {filtered.length === 0 && catalogPreviews.length === 0 && <p className="empty">{t.noResults}</p>}
      </section>

      <RoyalAI key={language} language={language} products={storefrontProducts} onAddToCart={add} />

      <World3D language={language} />

      <section className="story-section" id="story">
        <div className="story-image">
          <img src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1100&q=85" alt={language === 'ar' ? 'هدية مغلفة بعناية' : 'Un cadeau soigneusement emballé'} loading="lazy" />
          <span className="story-image-caption">A GIFT FOR EVERY STORY</span>
        </div>
        <div className="story-copy">
          <span>{t.storyEyebrow}</span>
          <h2>{t.storyTitle}<br /><i>{t.storyAccent}</i></h2>
          <p>{t.storyDescription}</p>
          <a href="#shop" className="text-link">{t.browse}<DirectionArrow size={16} /></a>
        </div>
      </section>

      <section className="newsletter">
        <span>{t.newsletterEyebrow}</span>
        <h2>{t.newsletterTitle}</h2>
        <p>{t.newsletterDescription}</p>
        <a className="primary-btn" href="https://www.instagram.com/qafrux/" target="_blank" rel="noreferrer"><Instagram size={17} />{t.followInstagram}</a>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">RG</span>
          <span className="brand-wording"><b>ROYAL GIFT</b><small>GIFT WITH ELEGANCE</small></span>
        </a>
        <p>{t.footerDescription}</p>
        <div className="footer-links">
          <a href="#shop">{t.footerShop}</a>
          <a href="#world">{t.footerWorld}</a>
          <a href="https://www.instagram.com/qafrux/" target="_blank" rel="noreferrer">@qafrux</a>
          <button type="button" className="footer-admin-link" onClick={() => setOwnerPanelOpen(true)}><Settings2 size={13} />{t.manageProducts}</button>
        </div>
        <small>© {new Date().getFullYear()} ROYAL GIFT. {t.allWishes}.</small>
      </footer>

      {ownerPanelOpen && (
        <OwnerPanel
          language={language}
          products={managedProducts}
          onSave={persistManagedProducts}
          onClose={() => setOwnerPanelOpen(false)}
        />
      )}

      {cartOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}>
          <aside className="cart-drawer" aria-label={checkout ? t.checkout : t.bagTitle}>
            <div className="drawer-head">
              <h2>{checkout ? t.checkout : t.bagTitle}</h2>
              <button className="icon-btn" onClick={() => { setCartOpen(false); setCheckout(false); setSent(false) }} aria-label={language === 'ar' ? 'إغلاق' : 'Fermer'}><X /></button>
            </div>
            {sent ? (
              <div className="success">
                <div>✓</div><h3>{t.sentTitle}</h3><p>{t.sentDescription}</p>
                <button className="primary-btn" onClick={() => { setCartOpen(false); setCheckout(false); setSent(false); setCart([]) }}>{t.continueShopping}</button>
              </div>
            ) : checkout ? (
              <form className="checkout-form" onSubmit={submitOrder}>
                <p className="form-note">{t.checkoutNote}</p>
                <input required autoComplete="name" placeholder={t.fullName} value={customer.name} onChange={(event) => updateCustomer('name', event.target.value)} />
                <input required type="tel" autoComplete="tel" placeholder={t.phone} value={customer.phone} onChange={(event) => updateCustomer('phone', event.target.value)} />
                <input required autoComplete="address-level1" placeholder={t.wilaya} value={customer.wilaya} onChange={(event) => updateCustomer('wilaya', event.target.value)} />
                <textarea required autoComplete="street-address" placeholder={t.address} value={customer.address} onChange={(event) => updateCustomer('address', event.target.value)} />
                <textarea placeholder={t.note} value={customer.note} onChange={(event) => updateCustomer('note', event.target.value)} />
                <div className="total-line"><span>{t.estimatedTotal}</span><b>{money(total, language)}</b></div>
                <button className="primary-btn full" type="submit">{t.sendWhatsApp}<DirectionArrow size={16} /></button>
                <button type="button" className="back-btn" onClick={() => setCheckout(false)}>{t.backToBag}</button>
              </form>
            ) : (
              <>
                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div className="empty-cart"><ShoppingBag size={38} /><p>{t.emptyBag}</p><button onClick={() => setCartOpen(false)}>{t.explore}</button></div>
                  ) : cart.map(({ product, quantity }) => (
                    <div className="cart-item" key={product.id}>
                      <img src={product.image} alt={product.name[language]} />
                      <div className="cart-item-info">
                        <b>{product.name[language]}</b>
                        <span>{money(product.price, language)}</span>
                        <div className="quantity">
                          <button aria-label={language === 'ar' ? 'تقليل الكمية' : 'Diminuer la quantité'} onClick={() => change(product.id, -1)}><Minus size={13} /></button>
                          <span>{quantity}</span>
                          <button aria-label={language === 'ar' ? 'زيادة الكمية' : 'Augmenter la quantité'} onClick={() => change(product.id, 1)}><Plus size={13} /></button>
                          <button className="remove" aria-label={language === 'ar' ? 'حذف المنتج' : 'Supprimer le cadeau'} onClick={() => setCart((items) => items.filter((item) => item.product.id !== product.id))}><Trash2 size={14} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {cart.length > 0 && (
                  <div className="cart-footer">
                    <div className="total-line"><span>{t.subtotal}</span><b>{money(total, language)}</b></div>
                    <small>{t.deliveryNote}</small>
                    <button className="primary-btn full" onClick={() => setCheckout(true)}>{t.continue}<DirectionArrow size={16} /></button>
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  )
}
