import type { Product } from './types'

export const products: Product[] = [
  { id: 1, name: 'مجموعة عطر Éclat Royal', category: 'عطور', price: 8900, oldPrice: 10500, image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85', description: 'مجموعة عطرية أنيقة بتفاصيل دافئة، مناسبة للإهداء.', tag: 'الأكثر طلباً' },
  { id: 2, name: 'صندوق العروس الملكي', category: 'هدايا الأعراس', price: 12500, image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=85', description: 'صندوق هدايا فاخر بتنسيق راقٍ للعروس.', tag: 'اختيارنا' },
  { id: 3, name: 'باقة عطور شرقية', category: 'عطور', price: 6400, image: 'https://images.unsplash.com/photo-1615634260167-c8cdadu?auto=format&fit=crop&w=900&q=85', description: 'تشكيلة عطرية بطابع شرقي أنيق.' },
  { id: 4, name: 'صندوق لحظتنا', category: 'هدايا شخصية', price: 7500, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=85', description: 'هدية شخصية قابلة للتنسيق حسب المناسبة.' },
  { id: 5, name: 'توزيعات ليلة العمر', category: 'هدايا الأعراس', price: 950, image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=85', description: 'توزيعات أنيقة للأفراح والاحتفالات.', tag: 'حسب الطلب' },
  { id: 6, name: 'علبة ذكرى أنيقة', category: 'هدايا شخصية', price: 5200, image: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=85', description: 'علبة هدية بتغليف فاخر ولمسة شخصية.' }
]