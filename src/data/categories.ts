import type { Category } from '../types';

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-lighting',
    slug: 'lighting',
    name: { en: 'Lighting', ar: 'الإضاءة' },
    description: {
      en: 'Architectural ceramic lamps and brushed brass pendants designed for calm evening glow.',
      ar: 'مصابيح سيراميك معمارية وثريات نحاسية تمنح المساحة إضاءة دافئة وهادئة.',
    },
    image: '/images/lamp.jpg',
    featured: true,
  },
  {
    id: 'cat-audio',
    slug: 'audio',
    name: { en: 'Audio', ar: 'الصوتيات' },
    description: {
      en: 'Tactile acoustic speakers and studio headphones engineered with warm natural finishes.',
      ar: 'مكبرات صوت وسماعات لاسلكية مصممة بخامات فاخرة وصوت نقي متوازن.',
    },
    image: '/images/headphones.jpg',
    featured: true,
  },
  {
    id: 'cat-home',
    slug: 'home-objects',
    name: { en: 'Home Objects', ar: 'مستلزمات المنزل' },
    description: {
      en: 'Sculptural matte vases and handwoven Belgian linen throws crafted to layer softly.',
      ar: 'مزهريات خزفية منحوتة ومنسوجات كتان طبيعية تضفي عمقاً ودفئاً للمكان.',
    },
    image: '/images/vase.jpg',
    featured: true,
  },
  {
    id: 'cat-coffee',
    slug: 'coffee-dining',
    name: { en: 'Coffee & Dining', ar: 'القهوة والضيافة' },
    description: {
      en: 'Ritual pour-over brewers and speckled stoneware cups made for slow mornings.',
      ar: 'أدوات تقطير قهوة وأكواب خزفية مصممة لطقوس الصباح الهادئة.',
    },
    image:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'cat-carry',
    slug: 'carry-time',
    name: { en: 'Carry & Time', ar: 'الحقائب والساعات' },
    description: {
      en: 'Full-grain vegetable-tanned leather goods and understated minimalist timepieces.',
      ar: 'حقائب جلد طبيعي فاخرة وساعات كلاسيكية بسيطة بتفاصيل دقيقة.',
    },
    image:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'cat-fragrance',
    slug: 'fragrance',
    name: { en: 'Fragrance', ar: 'العطور والشموع' },
    description: {
      en: 'Smoked amber soy candles and botanical eaux de parfum blended with cedar and cardamom.',
      ar: 'شموع صويا فاخرة وعطور نيش مستوحاة من العود والعنبر والأرز والهيل.',
    },
    image: '/images/perfume.jpg',
    featured: true,
  },
];
