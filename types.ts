export type Product = {
  id: number; name: string; category: 'عطور' | 'هدايا الأعراس' | 'هدايا شخصية';
  price: number; oldPrice?: number; image: string; description: string; tag?: string;
}