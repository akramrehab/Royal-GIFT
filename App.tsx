import { useMemo, useState } from 'react'
import { ShoppingBag, Search, Menu, X, Plus, Minus, Trash2, ArrowLeft, Sparkles, Instagram, MessageCircle, ChevronDown } from 'lucide-react'
import World3D from './components/World3D'
import { products } from './data'
import type { Product } from './types'

type CartItem = { product: Product; quantity: number }
const money = (n: number) => `${n.toLocaleString('fr-DZ')} دج`

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [category, setCategory] = useState('الكل')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [customer, setCustomer] = useState({ name: '', phone: '', wilaya: '', address: '', note: '' })
  const [sent, setSent] = useState(false)

  const filtered = useMemo(() => products.filter(p => (category === 'الكل' || p.category === category) && `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase())), [category, query])
  const count = cart.reduce((s, x) => s + x.quantity, 0)
  const total = cart.reduce((s, x) => s + x.product.price * x.quantity, 0)
  const add = (product: Product) => setCart(old => {
    const found = old.find(x => x.product.id === product.id)
    return found ? old.map(x => x.product.id === product.id ? { ...x, quantity: x.quantity + 1 } : x) : [...old, { product, quantity: 1 }]
  })
  const change = (id: number, amount: number) => setCart(old => old.map(x => x.product.id === id ? { ...x, quantity: x.quantity + amount } : x).filter(x => x.quantity > 0))
  const submitOrder = (e: React.FormEvent) => {
    e.preventDefault()
    const text = `طلب جديد من ROYAL GIFT%0Aالاسم: ${customer.name}%0Aالهاتف: ${customer.phone}%0Aالولاية: ${customer.wilaya}%0Aالعنوان: ${customer.address}%0A${cart.map(x => `${x.product.name} × ${x.quantity}`).join('%0A')}%0Aالإجمالي: ${money(total)}%0Aملاحظات: ${customer.note}`
    window.open(`https://wa.me/?text=${text}`, '_blank')
    setSent(true)
  }

  return <main>
    <div className="announcement">تفاصيل صغيرة تصنع لحظات لا تُنسى <span>✦</span> توصيل إلى 58 ولاية — يُؤكد حسب التغطية</div>
    <header className="header">
      <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="القائمة">{mobileOpen ? <X/> : <Menu/>}</button>
      <a className="brand" href="#home"><span className="brand-mark">RG</span><span><b>ROYAL GIFT</b><small>GIFT WITH ELEGANCE</small></span></a>
      <nav className={mobileOpen ? 'nav open' : 'nav'}>
        <a href="#home" onClick={() => setMobileOpen(false)}>الرئيسية</a><a href="#shop" onClick={() => setMobileOpen(false)}>المتجر</a><a href="#world" onClick={() => setMobileOpen(false)}>العالم الافتراضي</a><a href="#story" onClick={() => setMobileOpen(false)}>قصتنا</a>
      </nav>
      <div className="header-actions"><button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="السلة"><ShoppingBag/><span className="cart-count">{count}</span></button></div>
    </header>

    <section className="hero" id="home">
      <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> THE ART OF GIVING</div><h1>لأن بعض الهدايا<br/>تستحق <em>الخلود.</em></h1><p>اكتشف عالماً من العطور المختارة والهدايا المصممة لترافق أجمل لحظات حياتك.</p><div className="hero-actions"><a className="primary-btn" href="#shop">اكتشف المجموعة <ArrowLeft size={17}/></a><a className="text-link" href="#world">جولة افتراضية 3D <span>↗</span></a></div><div className="hero-note"><span>✦</span> اختيارات أنيقة، وتفاصيل بعناية</div></div>
      <div className="hero-art"><div className="hero-glow"/><img src="https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1100&q=90" alt="عطر فاخر" /><div className="hero-stamp">THE<br/>ROYAL<br/>TOUCH</div><div className="hero-caption"><small>COLLECTION Nº 01</small><b>Essence of Elegance</b></div></div>
      <div className="hero-side">ROYAL GIFT — ALGERIA</div>
    </section>

    <section className="trust-strip"><div><b>✧</b><span>اختيارات منتقاة</span></div><div><b>◇</b><span>تغليف أنيق</span></div><div><b>⌁</b><span>طلب سهل وسريع</span></div><div><b>✦</b><span>خدمة داخل الجزائر</span></div></section>

    <section className="shop-section" id="shop"><div className="section-heading"><span>THE COLLECTION</span><h2>اختيارات <i>تليق بك</i></h2><p>قطع مختارة لتقول الكثير دون كلمات.</p></div>
      <div className="shop-toolbar"><div className="filters">{['الكل','عطور','هدايا الأعراس','هدايا شخصية'].map(c => <button key={c} className={category === c ? 'filter active' : 'filter'} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="search"><Search size={17}/><input placeholder="ابحث عن هدية..." value={query} onChange={e => setQuery(e.target.value)}/></label></div>
      <div className="product-grid">{filtered.map(p => <article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name} loading="lazy"/>{p.tag && <span className="product-tag">{p.tag}</span>}<button className="quick-add" onClick={() => add(p)} aria-label="أضف للسلة"><Plus/></button></div><div className="product-meta"><span>{p.category}</span><span>RG — {String(p.id).padStart(3,'0')}</span></div><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><b>{money(p.price)}</b>{p.oldPrice && <del>{money(p.oldPrice)}</del>}<button onClick={() => add(p)}>أضف للسلة</button></div></article>)}</div>
      {filtered.length === 0 && <p className="empty">لم نعثر على منتجات مطابقة.</p>}
    </section>

    <World3D/>

    <section className="story-section" id="story"><div className="story-image"><img src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1100&q=85" alt="تغليف هدايا"/></div><div className="story-copy"><span>OUR PHILOSOPHY</span><h2>ليست مجرد هدية،<br/><i>بل ذكرى تُروى.</i></h2><p>في ROYAL GIFT نؤمن أن قيمة الهدية في الشعور الذي تحمله. لذلك نختار تفاصيلنا بعناية، من المنتج إلى التغليف، لتصل لحظتك كما تخيلتها.</p><a href="#shop" className="text-link">تصفّح المجموعة <ArrowLeft size={16}/></a></div></section>

    <section className="newsletter"><span>STAY IN THE ROYAL CIRCLE</span><h2>لحظات أجمل تبدأ <i>بتفصيل.</i></h2><p>تابع جديد المجموعات والهدايا الموسمية.</p><a className="primary-btn" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={17}/> تابعنا على إنستغرام</a></section>

    <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark">RG</span><span><b>ROYAL GIFT</b><small>GIFT WITH ELEGANCE</small></span></a><p>هدايا مختارة بعناية، لتفاصيل لا تُنسى.</p><div><a href="#shop">المتجر</a><a href="#world">العالم الافتراضي</a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a></div><small>© {new Date().getFullYear()} ROYAL GIFT. All rights reserved.</small></footer>

    {cartOpen && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false) }}><aside className="cart-drawer"><div className="drawer-head"><h2>{checkout ? 'إتمام الطلب' : 'حقيبة التسوق'}</h2><button className="icon-btn" onClick={() => { setCartOpen(false); setCheckout(false); setSent(false) }}><X/></button></div>
      {sent ? <div className="success"><div>✓</div><h3>تم تجهيز طلبك</h3><p>أكمل إرسال الرسالة عبر واتساب لتأكيد الطلب مع المتجر.</p><button className="primary-btn" onClick={() => { setCartOpen(false); setCheckout(false); setSent(false); setCart([]) }}>متابعة التسوق</button></div> : checkout ? <form className="checkout-form" onSubmit={submitOrder}><p className="form-note">أدخل معلوماتك، وسيتم تجهيز رسالة الطلب عبر واتساب.</p><input required placeholder="الاسم الكامل" value={customer.name} onChange={e => setCustomer({...customer, name:e.target.value})}/><input required type="tel" placeholder="رقم الهاتف" value={customer.phone} onChange={e => setCustomer({...customer, phone:e.target.value})}/><input required placeholder="الولاية" value={customer.wilaya} onChange={e => setCustomer({...customer, wilaya:e.target.value})}/><textarea required placeholder="العنوان بالتفصيل" value={customer.address} onChange={e => setCustomer({...customer, address:e.target.value})}/><textarea placeholder="ملاحظات (اختياري)" value={customer.note} onChange={e => setCustomer({...customer, note:e.target.value})}/><div className="total-line"><span>الإجمالي التقديري</span><b>{money(total)}</b></div><button className="primary-btn full" type="submit">إرسال الطلب عبر واتساب <ArrowLeft size={16}/></button><button type="button" className="back-btn" onClick={() => setCheckout(false)}>العودة إلى السلة</button></form> : <><div className="cart-items">{cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={38}/><p>حقيبتك فارغة حالياً</p><button onClick={() => setCartOpen(false)}>اكتشف المجموعة</button></div> : cart.map(x => <div className="cart-item" key={x.product.id}><img src={x.product.image} alt={x.product.name}/><div className="cart-item-info"><b>{x.product.name}</b><span>{money(x.product.price)}</span><div className="quantity"><button onClick={() => change(x.product.id,-1)}><Minus size={13}/></button><span>{x.quantity}</span><button onClick={() => change(x.product.id,1)}><Plus size={13}/></button><button className="remove" onClick={() => setCart(old => old.filter(y => y.product.id !== x.product.id))}><Trash2 size={14}/></button></div></div></div>)}</div>{cart.length > 0 && <div className="cart-footer"><div className="total-line"><span>المجموع</span><b>{money(total)}</b></div><small>تكلفة التوصيل تُحدد عند تأكيد الطلب.</small><button className="primary-btn full" onClick={() => setCheckout(true)}>متابعة الطلب <ArrowLeft size={16}/></button></div>}</>}</aside></div>}
  </main>
}