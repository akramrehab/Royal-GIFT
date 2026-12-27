import { useMemo, useState, type ChangeEvent } from 'react'
import { ImagePlus, Plus, Save, Search, X } from 'lucide-react'
import { ROYAL_GIFT_CATEGORIES } from './catalog'
import {
  createManagedProduct,
  isReadyToPublish,
  type ManagedProduct,
} from './productStore'
import type { Language } from './types'

type OwnerPanelProps = {
  language: Language
  products: ManagedProduct[]
  onSave: (products: ManagedProduct[]) => boolean
  onClose: () => void
}

const labels = {
  ar: {
    title: 'إدارة المنتجات',
    subtitle: 'مساحة إدارة محلية للكتالوج',
    warning: 'تنبيه: التغييرات والصور تحفظ في هذا المتصفح فقط. هذه الواجهة بلا تسجيل دخول أو حماية حقيقية، ولا تزامن الموقع المنشور أو الأجهزة الأخرى.',
    search: 'ابحث بالاسم أو SKU',
    add: 'منتج جديد',
    empty: 'لا توجد منتجات مطابقة.',
    nameAr: 'اسم المنتج بالعربية',
    nameFr: 'اسم المنتج بالفرنسية',
    sku: 'رمز المنتج SKU',
    category: 'الفئة',
    descriptionAr: 'الوصف بالعربية',
    descriptionFr: 'الوصف بالفرنسية',
    price: 'السعر بالدينار الجزائري',
    oldPrice: 'السعر السابق (اختياري)',
    supplierCost: 'تكلفة المورد (مطلوبة لنشر المسودات)',
    imageUrl: 'رابط الصورة (اختياري)',
    uploadImage: 'اختر صورة من جهازك',
    removeImage: 'إزالة الصورة',
    imageHelp: 'تُضغط الصورة وتحفظ محلياً في هذا المتصفح.',
    imageError: 'تعذرت قراءة الصورة أو ضغطها. اختر ملف صورة صالحاً أصغر حجماً.',
    publish: 'عرض المنتج في المتجر وROYAL AI',
    save: 'حفظ التعديلات',
    close: 'إغلاق لوحة الإدارة',
    published: 'منشور',
    draft: 'مسودة / معاينة',
    saved: 'حُفظت التغييرات على هذا المتصفح.',
    saveError: 'تعذر حفظ البيانات محلياً. قد تكون مساحة التخزين ممتلئة.',
    required: 'أدخل SKU والاسم بالعربية والفرنسية.',
    duplicateSku: 'هذا الرمز مستخدم لمنتج آخر؛ اختر SKU مختلفاً.',
    invalidPrice: 'أدخل سعراً صحيحاً بالدينار، وسعراً سابقاً أعلى من السعر الحالي إن وجد.',
    publishRequirements: 'للنشر، أضف صورة واسمًا ووصفًا بالعربية والفرنسية وسعراً صالحاً. تتطلب المسودات الجديدة تكلفة مورد أقل من سعر البيع.',
    priceEstimate: 'السعر الحالي مقترح حتى تعديله واعتماده.',
    numberProducts: (count: number) => `${count} منتجاً`,
  },
  fr: {
    title: 'Gestion des produits',
    subtitle: 'Espace local de gestion du catalogue',
    warning: 'Important : les modifications et images sont enregistrées dans ce navigateur uniquement. Cette interface n’a ni authentification ni protection réelle et ne synchronise pas le site publié ou les autres appareils.',
    search: 'Rechercher par nom ou SKU',
    add: 'Nouveau produit',
    empty: 'Aucun produit correspondant.',
    nameAr: 'Nom du produit en arabe',
    nameFr: 'Nom du produit en français',
    sku: 'Référence SKU',
    category: 'Catégorie',
    descriptionAr: 'Description en arabe',
    descriptionFr: 'Description en français',
    price: 'Prix en dinars algériens',
    oldPrice: 'Ancien prix (facultatif)',
    supplierCost: 'Coût fournisseur (requis pour publier un brouillon)',
    imageUrl: 'URL de l’image (facultatif)',
    uploadImage: 'Choisir une image',
    removeImage: 'Retirer l’image',
    imageHelp: 'L’image est compressée puis stockée dans ce navigateur.',
    imageError: 'Impossible de lire ou compresser cette image. Choisissez un fichier valide et moins volumineux.',
    publish: 'Afficher dans la boutique et ROYAL AI',
    save: 'Enregistrer',
    close: 'Fermer le panneau de gestion',
    published: 'Publié',
    draft: 'Brouillon / aperçu',
    saved: 'Modifications enregistrées dans ce navigateur.',
    saveError: 'Échec de l’enregistrement local. L’espace de stockage est peut-être plein.',
    required: 'Saisissez le SKU et le nom en arabe et en français.',
    duplicateSku: 'Cette référence est déjà utilisée. Choisissez un autre SKU.',
    invalidPrice: 'Saisissez un prix valide et un ancien prix supérieur au prix actuel.',
    publishRequirements: 'Pour publier : ajoutez une image, les noms et descriptions dans les deux langues, et un prix valide. Un brouillon doit aussi avoir un coût fournisseur inférieur au prix.',
    priceEstimate: 'Le prix actuel est une proposition à confirmer.',
    numberProducts: (count: number) => `${count} produits`,
  },
}

function compressImage(file: File) {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('Selected file is not an image.'))
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read the selected image.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Failed to decode the selected image.'))
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Image compression is unavailable in this browser.'))
          return
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const compressedImage = canvas.toDataURL('image/jpeg', 0.8)
        if (compressedImage.length > 1_800_000) {
          reject(new Error('Compressed image exceeds the local storage limit.'))
          return
        }
        resolve(compressedImage)
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export default function OwnerPanel({ language, products, onSave, onClose }: OwnerPanelProps) {
  const t = labels[language]
  const [selectedId, setSelectedId] = useState(products[0]?.id ?? '')
  const [draft, setDraft] = useState<ManagedProduct | null>(products[0] ?? null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [imageError, setImageError] = useState(false)

  const visibleProducts = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase(language)
    if (!normalized) return products
    return products.filter((product) =>
      `${product.name[language]} ${product.sku}`.toLocaleLowerCase(language).includes(normalized),
    )
  }, [language, products, search])

  const updateDraft = <K extends keyof ManagedProduct>(field: K, value: ManagedProduct[K]) => {
    setDraft((current) => current ? { ...current, [field]: value } : current)
    setMessage('')
  }

  const updateLocalized = (field: 'name' | 'description', locale: Language, value: string) => {
    setDraft((current) => current
      ? { ...current, [field]: { ...current[field], [locale]: value } }
      : current)
    setMessage('')
  }

  const selectProduct = (product: ManagedProduct) => {
    setSelectedId(product.id)
    setDraft(product)
    setMessage('')
    setImageError(false)
  }

  const addProduct = () => {
    const product = createManagedProduct()
    setSelectedId(product.id)
    setDraft(product)
    setMessage('')
    setImageError(false)
  }

  const saveDraft = () => {
    const productDraft = draft
    if (!productDraft) return
    if (!productDraft.sku.trim() || !productDraft.name.ar.trim() || !productDraft.name.fr.trim()) {
      setMessage(t.required)
      return
    }
    if (products.some((product) => product.id !== selectedId && product.sku.trim().toLocaleLowerCase() === productDraft.sku.trim().toLocaleLowerCase())) {
      setMessage(t.duplicateSku)
      return
    }
    if (
      !Number.isSafeInteger(productDraft.price)
      || productDraft.price < 0
      || (productDraft.oldPrice !== undefined && (!Number.isSafeInteger(productDraft.oldPrice) || productDraft.oldPrice <= productDraft.price))
      || (productDraft.supplierCostDzd !== null && (!Number.isSafeInteger(productDraft.supplierCostDzd) || productDraft.supplierCostDzd < 0))
    ) {
      setMessage(t.invalidPrice)
      return
    }
    if (productDraft.isPublished && !isReadyToPublish(productDraft)) {
      setMessage(t.publishRequirements)
      return
    }

    const existingIndex = products.findIndex((product) => product.id === selectedId)
    const nextProducts = existingIndex < 0
      ? [productDraft, ...products]
      : products.map((product) => product.id === selectedId ? productDraft : product)
    if (!onSave(nextProducts)) {
      setMessage(t.saveError)
      return
    }
    setSelectedId(productDraft.id)
    setMessage(t.saved)
  }

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setImageError(false)
    const targetId = draft?.id
    try {
      const image = await compressImage(file)
      setDraft((current) => {
        if (!current || current.id !== targetId) return current
        return { ...current, image }
      })
      setMessage('')
    } catch (error) {
      console.error('Unable to prepare product image for local storage.', error)
      setImageError(true)
    }
    input.value = ''
  }

  return (
    <div className="owner-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="owner-panel" role="dialog" aria-modal="true" aria-labelledby="owner-title" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <header className="owner-header">
          <div>
            <span>{t.subtitle}</span>
            <h2 id="owner-title">{t.title}</h2>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label={t.close}><X /></button>
        </header>

        <p className="owner-warning">{t.warning}</p>

        <div className="owner-workspace">
          <aside className="owner-list">
            <button className="owner-add" type="button" onClick={addProduct}><Plus size={16} />{t.add}</button>
            <label className="owner-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} />
            </label>
            <span className="owner-count">{t.numberProducts(products.length)}</span>
            <div className="owner-product-list">
              {visibleProducts.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  className={selectedId === product.id ? 'owner-product active' : 'owner-product'}
                  onClick={() => selectProduct(product)}
                >
                  <span>{product.name[language] || product.sku}</span>
                  <small>{product.sku} · {product.isPublished ? t.published : t.draft}</small>
                </button>
              ))}
              {visibleProducts.length === 0 && <p className="owner-empty">{t.empty}</p>}
            </div>
          </aside>

          {draft && (
            <div className="owner-editor">
              <div className="owner-form-grid">
                <label>{t.nameAr}<input value={draft.name.ar} onChange={(event) => updateLocalized('name', 'ar', event.target.value)} /></label>
                <label>{t.nameFr}<input value={draft.name.fr} onChange={(event) => updateLocalized('name', 'fr', event.target.value)} /></label>
                <label>{t.sku}<input value={draft.sku} onChange={(event) => updateDraft('sku', event.target.value)} /></label>
                <label>{t.category}
                  <select value={draft.category} onChange={(event) => {
                    const category = ROYAL_GIFT_CATEGORIES.find((item) => item.id === event.target.value)
                    if (category) updateDraft('category', category.id)
                  }}>
                    {ROYAL_GIFT_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}
                  </select>
                </label>
                <label>{t.price}
                  <input type="number" min="0" step="1" value={draft.price || ''} onChange={(event) => updateDraft('price', event.target.value === '' ? 0 : Number(event.target.value))} />
                </label>
                <label>{t.oldPrice}
                  <input type="number" min="0" step="1" value={draft.oldPrice ?? ''} onChange={(event) => updateDraft('oldPrice', event.target.value === '' ? undefined : Number(event.target.value))} />
                </label>
                {draft.requiresSupplierCost && (
                  <label>{t.supplierCost}
                    <input type="number" min="0" step="1" value={draft.supplierCostDzd ?? ''} onChange={(event) => updateDraft('supplierCostDzd', event.target.value === '' ? null : Number(event.target.value))} />
                  </label>
                )}
                <label className="owner-image-url">{t.imageUrl}
                  <input value={draft.image?.startsWith('data:') ? '' : draft.image ?? ''} onChange={(event) => updateDraft('image', event.target.value.trim() || null)} />
                </label>
                <label className="owner-description">{t.descriptionAr}<textarea rows={3} value={draft.description.ar} onChange={(event) => updateLocalized('description', 'ar', event.target.value)} /></label>
                <label className="owner-description">{t.descriptionFr}<textarea rows={3} value={draft.description.fr} onChange={(event) => updateLocalized('description', 'fr', event.target.value)} /></label>
              </div>

              <div className="owner-image-controls">
                <label className="owner-upload"><ImagePlus size={16} />{t.uploadImage}
                  <input type="file" accept="image/*" onChange={handleImageChange} />
                </label>
                {draft.image && <img src={draft.image} alt={language === 'ar' ? 'معاينة صورة المنتج' : 'Aperçu de l’image du produit'} />}
                <small>{t.imageHelp}</small>
                {draft.image && <button className="owner-remove-image" type="button" onClick={() => updateDraft('image', null)}>{t.removeImage}</button>}
                {imageError && <strong role="alert">{t.imageError}</strong>}
              </div>

              <label className="owner-publish">
                <input type="checkbox" checked={draft.isPublished} onChange={(event) => updateDraft('isPublished', event.target.checked)} />
                <span>{t.publish}</span>
              </label>
              {!draft.requiresSupplierCost && <p className="owner-estimate">{t.priceEstimate}</p>}
              {message && <p className="owner-message" role="status">{message}</p>}
              <div className="owner-actions">
                <button className="owner-save" type="button" onClick={saveDraft}><Save size={16} />{t.save}</button>
                <button className="owner-cancel" type="button" onClick={onClose}>{t.close}</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
