/* ==========================================================================
   PAPA ACID — Authentic Band Data & Prototype Merchandise Catalog
   ========================================================================== */

window.PAPA_ACID_DATA = {
  band: {
    name: 'Papa Acid',
    tagline: "NICE BOYS WHO PLAY ROCK N' ROLL",
    bio: "Papa Acid is a rock and blues unit, came from a little town called Jember, East Java, Indonesia — currently based in Jakarta.",
    hero: {
      title: "NICE BOYS WHO PLAY ROCK N' ROLL",
      subtitle: 'DEBUT STUDIO ALBUM — OUT NOW',
      ctaLabel: 'LISTEN',
      ctaUrl: 'https://open.spotify.com/album/4Mrtuy9eM6CYLuAecby6qD',
      image: 'assets/images/hero-bg.jpg'
    },
    contacts: [
      { role: 'Booking / Management', name: 'Putra', value: '+62 811-1550-1913', href: 'https://wa.me/6281115501913' },
      { role: 'Booking / Inquiries', name: 'Petrus', value: '+62 878-4824-3733', href: 'https://wa.me/6287848243733' },
      { role: 'Official WhatsApp', name: 'Papa Acid HQ', value: '+62 851-2393-6899', href: 'https://api.whatsapp.com/send?phone=6285123936899' }
    ]
  },

  /* 8 Prototype Merchandise Designs */
  products: [
    {
      id: 'nice-boys-heavyweight-tee',
      name: 'Nice Boys Heavyweight Black T-Shirt',
      category: 'T-Shirts',
      price: 215000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-tee-niceboys.jpg',
      sizes: [
        { label: 'S', inStock: true },
        { label: 'M', inStock: true },
        { label: 'L', inStock: true },
        { label: 'XL', inStock: true },
        { label: '2XL', inStock: false }
      ],
      viewers: 14,
      description:
        "Desain prototipe edisi perdana yang mengangkat emblem sirkular 70-an khas Papa Acid — 'Nice Boys Who Play Rock N' Roll'. Sablon plastisol crimson & cream di atas bahan heavyweight vintage black 24s combed cotton berpotongan oversized boxy.",
      specs: [
        'Material: 100% Cotton Combed 24s Heavyweight (210 gsm)',
        'Cutting: Unisex Oversized / Boxy Fit',
        'Print: High-density distressed Plastisol (Crimson Red & Cream)',
        'Pre-shrunk & enzyme washed untuk tekstur vintage'
      ]
    },
    {
      id: 'weeducation-vintage-cream-tee',
      name: 'Weeducation Vintage Off-White T-Shirt',
      category: 'T-Shirts',
      price: 215000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-tee-weeducation.jpg',
      sizes: [
        { label: 'S', inStock: true },
        { label: 'M', inStock: true },
        { label: 'L', inStock: true },
        { label: 'XL', inStock: true },
        { label: '2XL', inStock: true }
      ],
      viewers: 11,
      description:
        "Terinspirasi dari single hit 'Weeducation (feat. Giacinta)'. Menghadirkan ilustrasi poster gig rock 1970-an dengan palet crimson, burnt orange, dan hitam di atas kaus warna warm cream / off-white.",
      specs: [
        'Material: 100% Cotton Combed 24s Warm Off-White',
        'Cutting: Unisex Relaxed Boxy Fit',
        'Print: 3-color retro screenprint (Waterbased soft-hand)',
        'Woven hem tag Papa Acid di bagian bawah'
      ]
    },
    {
      id: 'sarayyy-acid-graphic-tee',
      name: 'Sarayyy Acid Pop-Art Black T-Shirt',
      category: 'T-Shirts',
      price: 225000,
      badge: 'New Concept',
      badgeType: 'limited',
      soldOut: false,
      image: 'assets/images/merch-tee-sarayyy.jpg',
      sizes: [
        { label: 'S', inStock: false },
        { label: 'M', inStock: true },
        { label: 'L', inStock: true },
        { label: 'XL', inStock: true },
        { label: '2XL', inStock: false }
      ],
      viewers: 19,
      description:
        "Konsep grafis pop-art / komik rock mentah yang terinspirasi dari energi liar lagu 'Sarayyy'. Kontras warna merah darah, tan hangat, dan garis hitam tajam di atas bahan charcoal washed black.",
      specs: [
        'Material: 100% Cotton Combed 20s Charcoal Washed',
        'Cutting: Oversized Distro Fit',
        'Print: Full-chest vintage halftone screenprint',
        'Cocok untuk moshpit maupun daily wear'
      ]
    },
    {
      id: 'jurnal-acid-pullover-hoodie',
      name: 'Jurnal Acid Heavyweight Pullover Hoodie',
      category: 'Outerwear',
      price: 425000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-hoodie-jurnal.jpg',
      sizes: [
        { label: 'S', inStock: true },
        { label: 'M', inStock: true },
        { label: 'L', inStock: true },
        { label: 'XL', inStock: true },
        { label: '2XL', inStock: false }
      ],
      viewers: 9,
      description:
        "Hoodie boxy berbahan cotton fleece tebal terinspirasi dari seri dokumentasi tur 'Jurnal Acid'. Dihiasi wordmark burnt-orange distres di dada kiri dan tipografi Jurnal Acid di saku kangguru.",
      specs: [
        'Material: 330 gsm Heavyweight Cotton Fleece (Black)',
        'Cutting: Drop-shoulder Boxy Fit dengan double-lined hood',
        'Print: Distressed Burnt Orange & Cream Plastisol',
        'Rib elastis tebal di pergelangan dan pinggang'
      ]
    },
    {
      id: 'demon-live-longsleeve-tee',
      name: 'Demon Live Washed Long Sleeve Tee',
      category: 'Outerwear',
      price: 265000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-longsleeve-demon.jpg',
      sizes: [
        { label: 'S', inStock: true },
        { label: 'M', inStock: true },
        { label: 'L', inStock: true },
        { label: 'XL', inStock: false },
        { label: '2XL', inStock: false }
      ],
      viewers: 12,
      description:
        "Kaus lengan panjang berpotongan oversized untuk merayakan track epik berdurasi 7 menit 'Demon'. Dilengkapi sablon sleeve print dua sisi bernuansa rock klasik 70-an.",
      specs: [
        'Material: 100% Cotton Combed 24s Faded Charcoal',
        'Cutting: Oversized Long Sleeve dengan ribbed cuffs',
        'Print: Chest print + Dual-sleeve burnt orange rock typography',
        'Prototype Edition — Batch #01'
      ]
    },
    {
      id: 'rock-n-roll-canvas-totebag',
      name: "Rock N' Roll Heavy Canvas Tote Bag",
      category: 'Accessories',
      price: 145000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-totebag-acid.jpg',
      sizes: [{ label: 'ONE SIZE', inStock: true }],
      viewers: 7,
      description:
        'Tote bag kanvas hitam tebal 14oz dengan cetak emblem sirkular Papa Acid merah-krem. Muat vinyl 12 inci, laptop 15 inci, hingga perlengkapan gig harian.',
      specs: [
        'Material: Heavy Marsoto / Canvas 14oz Hitam',
        'Dimensi: 38 cm × 42 cm × 10 cm (Gusset bawah)',
        'Print: High-opacity crimson & cream circular emblem',
        'Dilengkapi kancing snap magnetik & kantong dalam'
      ]
    },
    {
      id: 'anak-papa-washed-dad-cap',
      name: 'Anak Papa Washed 6-Panel Dad Cap',
      category: 'Accessories',
      price: 165000,
      badge: 'Prototype',
      badgeType: 'prototype',
      soldOut: false,
      image: 'assets/images/merch-cap-niceboys.jpg',
      sizes: [{ label: 'ONE SIZE', inStock: true }],
      viewers: 8,
      description:
        "Topi 6-panel vintage washed charcoal untuk komunitas #anakpapa dengan bordir timbul retro 'PAPA ACID' berwarna crimson red dan pengait metal antik di belakang.",
      specs: [
        'Material: 100% Brushed Cotton Twill (Washed Charcoal)',
        'Detail: 3D Retro Embroidery (Crimson Red)',
        'Closure: Adjustable brass metal buckle strap',
        'Unstructured low-profile classic rock fit'
      ]
    },
    {
      id: 'nice-boys-vinyl-lp-edition',
      name: "Nice Boys Who Play Rock N' Roll — 12\" Vinyl LP",
      category: 'Music',
      price: 485000,
      badge: 'Sold Out',
      badgeType: 'soldout',
      soldOut: true,
      image: 'assets/images/merch-vinyl-niceboys.jpg',
      sizes: [{ label: '12" LP', inStock: false }],
      viewers: 23,
      description:
        "Edisi kolektor prototipe piringan hitam 12 inci (180g Crimson & Amber Marble) berisi 9 trek penuh dari album debut 'Nice Boys Who Play Rock N' Roll' (2023). Status contoh Sold Out untuk demonstrasi fitur back-in-stock.",
      specs: [
        'Format: 12-inch 180g Heavyweight Vinyl (33⅓ RPM)',
        'Colorway: Translucent Marbled Crimson & Burnt Orange',
        'Packaging: Matte gatefold sleeve + lyric sheet insert',
        'Side A: Hey Girl, Condescending Man, Sarayyy, Weeducation, Junk — Side B: The Girl Next Door, Master Of Your Mind, The Unforgotten, Demon'
      ]
    }
  ],

  /* Real Papa Acid Discography & Spotify Embeds */
  releases: [
    {
      title: "Nice Boys Who Play Rock N' Roll (2023)",
      type: '1st Studio Album · 9 Tracks · 43 min',
      description:
        "Album studio perdana Papa Acid yang dirilis pada 1 Maret 2023. Merangkum energi rock 'n' roll klasik era 70-an, blues yang kotor, dan balada rock yang jujur — mulai dari nomor pembuka 'Hey Girl', 'Condescending Man', 'Sarayyy', 'Weeducation', hingga penutup epik 'Demon'.",
      tracks: 'Hey Girl · Condescending Man · Sarayyy · Weeducation · Junk · The Girl Next Door · Master Of Your Mind · The Unforgotten · Demon',
      spotifyUrl: 'https://open.spotify.com/album/4Mrtuy9eM6CYLuAecby6qD',
      embedUrl: 'https://open.spotify.com/embed/album/4Mrtuy9eM6CYLuAecby6qD?utm_source=generator&theme=0',
      height: 352
    },
    {
      title: 'Weeducation (feat. Giacinta) (2022)',
      type: 'Single',
      description:
        "Single kolaborasi bersama Giacinta yang menjadi salah satu lagu paling banyak diputar dari Papa Acid di Spotify. Memadukan riff gitar blues-rock yang groovy dengan dinamika vokal penuh karakter.",
      tracks: 'Weeducation (feat. Giacinta) — 5:00',
      spotifyUrl: 'https://open.spotify.com/album/5tz8UNeSsgxr03Gbi3bIY2',
      embedUrl: 'https://open.spotify.com/embed/album/5tz8UNeSsgxr03Gbi3bIY2?utm_source=generator&theme=0',
      height: 152
    },
    {
      title: 'Hey Girl (2021)',
      type: 'Single',
      description:
        "Nomor rock 'n' roll bertempo cepat dengan aura panggung garage-rock yang liar — salah satu anthem wajib saat Papa Acid tampil live di depan #anakpapa.",
      tracks: 'Hey Girl (Single Version) — 3:50',
      spotifyUrl: 'https://open.spotify.com/album/6yTS3AYi4BJQDUwNxaJr6l',
      embedUrl: 'https://open.spotify.com/embed/album/6yTS3AYi4BJQDUwNxaJr6l?utm_source=generator&theme=0',
      height: 152
    },
    {
      title: 'Sarayyy (2021)',
      type: 'Single',
      description:
        "Single penuh sikap tajam dan ironi yang kental dengan distorsi blues-rock. Lirik lugas dan riff gitar yang lengket menjadikannya salah satu favorit di berbagai panggung indie Jakarta hingga Jawa Timur.",
      tracks: 'Sarayyy — 4:03',
      spotifyUrl: 'https://open.spotify.com/album/2n42jb26nVO7ELbX8b7NEw',
      embedUrl: 'https://open.spotify.com/embed/album/2n42jb26nVO7ELbX8b7NEw?utm_source=generator&theme=0',
      height: 152
    },
    {
      title: 'Condescending Man (2021)',
      type: 'Single',
      description:
        "Trek blues-rock berdurasi hampir 6 menit dengan solo gitar ekspresif dan dinamika ritme yang naik-turun penuh tensi — memperkenalkan ciri khas sound Papa Acid sejak awal.",
      tracks: 'Condescending Man — 5:55',
      spotifyUrl: 'https://open.spotify.com/album/16MfwHYaIFSw1Z92YIXfJE',
      embedUrl: 'https://open.spotify.com/embed/album/16MfwHYaIFSw1Z92YIXfJE?utm_source=generator&theme=0',
      height: 152
    }
  ],

  videos: [
    {
      tag: 'Official Music Video',
      title: 'PAPA ACID — THE UNFORGOTTEN',
      desc: 'Video musik resmi dari album Nice Boys Who Play Rock N’ Roll.',
      url: 'https://youtu.be/NmqHU5svGq8'
    },
    {
      tag: 'Live Session',
      title: 'Condescending Man (Live at Album Released Party)',
      desc: 'Rekaman panggung penuh energi dari pesta rilis album perdana Papa Acid.',
      url: 'https://youtu.be/epC4e6ko3kk'
    },
    {
      tag: 'Tour Vlog Series',
      title: 'JURNAL ACID — East Java Tour Playlist',
      desc: '6 episode perjalanan tur Sidoarjo, Jember, Malang, Jombang, hingga Banyuwangi.',
      url: 'https://youtube.com/playlist?list=PL_nUSvCQIO4scuVRyP4No8dDga_R7bY-r'
    }
  ],

  /* Real Papa Acid Tour & Gig Schedule */
  tours: [
    {
      date: '13 DECEMBER 2026',
      status: 'Upcoming',
      isUpcoming: true,
      event: 'A Decade of Rock – 10th Years Anniversary of White Swan',
      venue: 'Bali United Studio, Kebon Jeruk || Jakarta Barat (15:00 WIB)',
      ctaLabel: 'TICKETS',
      ctaUrl: 'https://kolektik.com'
    },
    {
      date: '27 NOVEMBER 2026',
      status: 'Jurnal Acid',
      isUpcoming: false,
      event: 'Insurgent Party Vol. 3',
      venue: 'Hortus Coffee || Tangerang',
      ctaLabel: 'RECAP',
      ctaUrl: 'https://www.instagram.com/_papaacid/'
    },
    {
      date: '07 NOVEMBER 2026',
      status: 'Jurnal Acid',
      isUpcoming: false,
      event: 'Indie Underground Alive',
      venue: 'Dungeon Pool Lounge, Kemang || Jakarta',
      ctaLabel: 'RECAP',
      ctaUrl: 'https://www.instagram.com/_papaacid/'
    },
    {
      date: '04 NOVEMBER 2026',
      status: 'Live Set',
      isUpcoming: false,
      event: 'Dadakan by HighGain x Peers',
      venue: 'Peers / M Bloc Space || Jakarta',
      ctaLabel: 'RECAP',
      ctaUrl: 'https://www.instagram.com/_papaacid/'
    },
    {
      date: 'EAST JAVA TOUR',
      status: 'Tour Archive',
      isUpcoming: false,
      event: 'Nice Boys East Java Tour (Jurnal Acid Series)',
      venue: 'Sidoarjo · Jember · Malang · Jombang · Banyuwangi',
      ctaLabel: 'WATCH VLOG',
      ctaUrl: 'https://youtube.com/playlist?list=PL_nUSvCQIO4scuVRyP4No8dDga_R7bY-r'
    }
  ],

  shippingOptions: [
    { id: 'jne-reg', label: 'JNE Regular (2–4 hari kerja)', cost: 18000 },
    { id: 'jnt-exp', label: 'J&T Express (1–3 hari kerja)', cost: 22000 },
    { id: 'instant-jkt', label: 'Same-Day / Instant Courier (Jakarta)', cost: 35000 }
  ]
};
