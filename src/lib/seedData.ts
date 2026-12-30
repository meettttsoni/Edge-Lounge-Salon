import type { SalonService, Stylist, ReviewItem } from './types';

export const TIME_SLOTS = [
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM'
];

export const SERVICE_CATEGORIES: Array<'All' | SalonService['category']> = [
  'All',
  'Hair',
  'Men & Kids',
  'Skin & Facial',
  'Bridal & Makeup',
  'Nails',
  'Spa & Rituals'
];

export const SEED_SERVICES: SalonService[] = [
  {
    id: 'srv-hair-women-senior',
    name: "Women's Haircut, Wash & Blow Dry",
    category: 'Hair',
    durationMin: 60,
    price: 826,
    description:
      'Signature precision haircut with a senior EDGE stylist, purifying hair wash, personalised face-framing consultation, and smooth blow dry finish.',
    image: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80',
    featured: true
  },
  {
    id: 'srv-hair-balayage',
    name: 'Signature Balayage & Hair Colour',
    category: 'Hair',
    durationMin: 150,
    price: 4500,
    description:
      'One of EDGE’s most-loved Instagram rituals — custom hand-painted balayage, ombre, or dimensional global hair colour with glossy shine toning. Final quote by hair length.',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
    featured: true
  },
  {
    id: 'srv-hair-keratin',
    name: 'Keratin & Smoothening Therapy',
    category: 'Hair',
    durationMin: 120,
    price: 4200,
    description:
      'Deep frizz-control keratin or smoothening treatment tailored for Ahmedabad humidity, restoring sleek softness and luminous shine. Base rate varies by length.',
    image: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-men-haircut',
    name: "Men's Haircut, Wash & Styling",
    category: 'Men & Kids',
    durationMin: 45,
    price: 531,
    description:
      'Sharp modern fade, scissor cut, or classic lounge styling paired with a refreshing wash and blow-dry finish.',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-men-combo',
    name: "Men's Grooming Combo",
    category: 'Men & Kids',
    durationMin: 60,
    price: 767,
    description:
      'Complete grooming refresh: precision haircut, hair wash, tailored beard trim or clean shave, plus a relaxing mini head massage.',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-kids-haircut',
    name: "Kids' Haircut & Gentle Styling",
    category: 'Men & Kids',
    durationMin: 30,
    price: 400,
    description:
      'Comfortable, patient, and trendy haircuts for kids in a calm lounge environment across SBR Road, Nehrunagar & C.G. Road.',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-skin-hydraglow',
    name: 'Luxury Glow Facial & Clean-Up',
    category: 'Skin & Facial',
    durationMin: 75,
    price: 2200,
    description:
      'Targeted cleansing, gentle exfoliation, hydration mask, and soothing facial massage designed to brighten tired skin before events.',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    featured: true
  },
  {
    id: 'srv-skin-dtan',
    name: 'De-Tan & Radiance Skin Ritual',
    category: 'Skin & Facial',
    durationMin: 60,
    price: 1500,
    description:
      'Cooling sun-damage recovery ritual that evens skin tone, clears dullness, and revives natural brightness.',
    image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-bridal-hd',
    name: 'Bespoke Bridal Hair & Airbrush Makeup',
    category: 'Bridal & Makeup',
    durationMin: 180,
    price: 18000,
    description:
      'Signature bridal HD/airbrush makeup, custom floral bun or cascading curls, lash artistry, and saree/dupatta draping. Custom packages available on consultation.',
    image: 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?auto=format&fit=crop&w=900&q=80',
    featured: true
  },
  {
    id: 'srv-bridal-moms',
    name: 'Make Up for Moms & Family Glam',
    category: 'Bridal & Makeup',
    durationMin: 90,
    price: 4500,
    description:
      'Graceful, camera-ready soft glam and classic hair styling crafted especially for mothers, sisters, and wedding guests.',
    image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-groom-makeup',
    name: "Groom's Makeup & Wedding Styling",
    category: 'Bridal & Makeup',
    durationMin: 75,
    price: 3800,
    description:
      'Natural, undetectable skin prep, subtle corrective groom makeup, beard shaping, and red-carpet hair styling built for wedding lights.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-nails-manipedi',
    name: 'Classic Manicure & Spa Pedicure',
    category: 'Nails',
    durationMin: 75,
    price: 1600,
    description:
      'Warm soak, meticulous cuticle care, exfoliating scrub, relaxing foot & hand massage, and glossy polish finish.',
    image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-nails-waxing',
    name: 'Full Arms, Legs & Underarms Waxing',
    category: 'Nails',
    durationMin: 60,
    price: 1100,
    description:
      'Hygienic waxing package using gentle salon-grade formulations for silky smooth skin and post-wax soothing care.',
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-spa-hair',
    name: 'Restorative Hair Spa & Scalp Therapy',
    category: 'Spa & Rituals',
    durationMin: 60,
    price: 1800,
    description:
      'Nourishing steam mask, deep scalp massage, and repairing serum infusion tailored for dry, colour-treated, or stressed hair.',
    image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'srv-spa-growth',
    name: 'Advanced Hair Growth Serum Ritual',
    category: 'Spa & Rituals',
    durationMin: 75,
    price: 2900,
    description:
      'Scalp detox consultation paired with targeted hair-strengthening serum therapy and stimulating meridian massage.',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80'
  }
];

export const SEED_STYLISTS: Stylist[] = [
  {
    id: 'sty-rita',
    name: 'Rita',
    role: 'Co-Director & Bridal Specialist',
    specialties: ['Bridal & Makeup', 'Skin & Facial'],
    experienceYears: 17,
    rating: 4.9,
    bio: 'Co-Director of EDGE — The Lounge Salon, leading celebrity styling, bespoke bridal artistry, and signature family makeovers across Ahmedabad.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',
    workingDays: 'Daily · 10 AM – 8:30 PM'
  },
  {
    id: 'sty-chittal',
    name: 'Chittal',
    role: 'Co-Director & Hair Director',
    specialties: ['Hair', 'Spa & Rituals'],
    experienceYears: 17,
    rating: 4.9,
    bio: 'Co-Director of EDGE — known for precision cuts, dimensional balayage, global colour transformations, and restorative hair therapies.',
    image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=700&q=80',
    workingDays: 'Daily · 10 AM – 8:30 PM'
  },
  {
    id: 'sty-priyanka',
    name: 'Priyanka',
    role: 'Senior Hair & Colour Stylist',
    specialties: ['Hair', 'Skin & Facial', 'Nails'],
    experienceYears: 8,
    rating: 4.8,
    bio: 'Frequently praised in Bodakdev and Navrangpura reviews for attentive care, flawless blowouts, smooth keratin finishes, and modern colour.',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=80',
    workingDays: 'Tue – Sun'
  },
  {
    id: 'sty-rahul',
    name: 'Rahul',
    role: "Men's Grooming & Hair Expert",
    specialties: ['Men & Kids', 'Hair', 'Bridal & Makeup'],
    experienceYears: 7,
    rating: 4.8,
    bio: 'Trusted for sharp fades, modern men’s hairstyles, kids’ cuts, and natural camera-ready groom styling across wedding season.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80',
    workingDays: 'Mon – Sun'
  }
];

export const SEED_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Bodakdev Guest · Justdial 4.7★',
    service: "Women's Haircut & Balayage",
    rating: 5,
    comment:
      'Amazing ambience at Shilp Aaron on SBR Road. The senior stylists listen carefully before cutting, and the balayage blend came out super natural.',
    date: 'SBR Flagship'
  },
  {
    id: 'rev-2',
    author: 'Nehrunagar Guest · Justdial 4.8★',
    service: 'Bridal & Family Makeup',
    rating: 5,
    comment:
      'Clean, hygienic lounge with genuinely skilled experts. Got bridal and mom makeup done here — everyone loved how elegant and light it felt.',
    date: 'Nehrunagar Lounge'
  },
  {
    id: 'rev-3',
    author: 'C.G. Road Guest · Justdial 4.6★',
    service: "Men's Grooming & Hair Spa",
    rating: 5,
    comment:
      'One of Ahmedabad’s most reliable unisex lounges for haircuts, beard grooming, and relaxing hair spas. Definitely book a slot ahead on weekends!',
    date: 'Navrangpura Lounge'
  }
];

export const SALON_FAQS = [
  {
    q: 'Where are EDGE — The Lounge Salon branches located?',
    a: 'We have three Ahmedabad lounges: Bodakdev / SBR Road (Shilp Aaron, A/6 · +91 76008 18768), Nehrunagar / Ambawadi (Saptkiran Society · +91 95586 11184), and Navrangpura / C.G. Road (Princess Lane Complex · +91 74330 21482).'
  },
  {
    q: 'Should I book an appointment ahead of weekends?',
    a: 'Yes! Weekends and wedding season fill quickly across all three branches. Use our live booking flow to lock your preferred stylist and time slot in advance.'
  },
  {
    q: 'Are listed prices final for colour, keratin & bridal services?',
    a: 'Haircuts and grooming combos follow standard base rates (18% GST calculated clearly at confirmation). Colour, balayage, keratin, and bridal packages vary by hair length, product line, and custom consultation.'
  },
  {
    q: 'Can I check your latest hair & makeup work before visiting?',
    a: 'Absolutely — follow @edge_theloungesalon on Instagram (10K+ followers · 1,650+ posts) for real balayage, bridal, groom makeup, moms’ glam, and men’s hairstyle transformations.'
  }
];
