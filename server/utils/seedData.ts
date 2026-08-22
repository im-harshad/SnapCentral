import bcrypt from 'bcryptjs';
import {
  loadDbFromFile,
  saveDbToFile,
  getDb,
  setDb,
  SnapDbData,
} from '../services/dbStore.js';

export const seedInitialData = async () => {
  const db = loadDbFromFile();

  let modified = false;

  // 1. Seed Admin User
  if (!db.adminUsers || db.adminUsers.length === 0) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@12345', salt);
    db.adminUsers = [
      {
        id: 'admin_1',
        _id: 'admin_1',
        name: 'P Harsh Girkar',
        email: process.env.ADMIN_EMAIL || 'admin@snapcentral.com',
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    modified = true;
    console.log('[Seed] Default Admin User seeded (admin@snapcentral.com / Admin@12345)');
  } else if (db.adminUsers[0] && (db.adminUsers[0].name === 'Master Photographer' || !db.adminUsers[0].name)) {
    db.adminUsers[0].name = 'P Harsh Girkar';
    modified = true;
  }

  // 2. Seed Site Content
  if (!db.siteContent || Object.keys(db.siteContent).length === 0) {
    db.siteContent = {
      hero: {
        title: 'Where Light Meets Emotion',
        subtitle:
          'Cinematic visual storytelling, timeless editorial portraits, and high-impact photography crafted with meticulous artistic direction.',
        bgImage:
          'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=2000&q=85',
        videoUrl: '',
        overlayOpacity: 0.7,
        primaryCta: 'Explore Portfolio',
        primaryCtaUrl: '/gallery',
        secondaryCta: 'Book A Session',
        secondaryCtaUrl: '/booking',
        isVisible: true,
      },
      about: {
        heading: 'Behind The Lens',
        subtitle: 'Crafting Visually Compelling Narratives',
        intro:
          'Founded on the principle that every photograph should tell an unforgettable story, SnapCentral brings together cinematic lighting, artistic composition, and an intuitive eye for genuine human emotion.',
        description:
          'With over a decade of capturing high-profile weddings, runway fashion, architectural grandeur, and corporate leadership portraits, our studio delivers images that resonate deeply and endure through generations.',
        image:
          'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1200&q=85',
        stats: [
          { label: 'Years of Experience', value: '12+' },
          { label: 'Completed Shoots', value: '850+' },
          { label: 'Magazine Features', value: '45+' },
          { label: 'Client Satisfaction', value: '99.8%' },
        ],
        ctaText: 'Inquire For A Shoot',
        ctaUrl: '/booking',
      },
      custom_quote: {
        heading: 'Every Story Is Unique. So Is Your Quote.',
        description:
          "Tell us about your shoot requirements, location, and artistic vision. We will collaborate closely to curate a tailored experience and personalized proposal.",
        ctaText: 'Request Custom Quote',
        ctaUrl: '/booking',
      },
      why_choose: {
        heading: 'The SnapCentral Distinction',
        subtitle: 'Uncompromising standard of creative and technical excellence',
        items: [
          {
            icon: 'bi-camera-reels',
            title: 'Cinematic Direction',
            description:
              'Every session is treated like a master film production with intentional lighting, mood boards, and creative staging.',
          },
          {
            icon: 'bi-gem',
            title: 'Master Retouching',
            description:
              'Editorial-grade color grading and high-end non-destructive retouching that enhances natural beauty without looking artificial.',
          },
          {
            icon: 'bi-lightning-charge',
            title: 'Seamless Experience',
            description:
              'From seamless booking and transparent communication to punctual on-time delivery of ultra high-resolution master galleries.',
          },
          {
            icon: 'bi-award',
            title: 'Award-Winning Vision',
            description:
              'Recognized by leading international photography associations and featured across editorial publications worldwide.',
          },
        ],
      },
      how_it_works: {
        heading: 'How Booking Works',
        subtitle: 'A seamless, four-step journey from concept to final gallery',
        steps: [
          {
            number: '01',
            title: 'Submit Request',
            description:
              'Select your preferred service, number of continuous shoot days, daily duration, and share your vision.',
          },
          {
            number: '02',
            title: 'Creative Consultation',
            description:
              'We review your booking request and schedule a direct consultation to discuss mood boards and logistics.',
          },
          {
            number: '03',
            title: 'The Shoot Day',
            description:
              'A relaxed, guided session utilizing cinema-grade optics, tailored lighting setups, and creative artistry.',
          },
          {
            number: '04',
            title: 'Curated Gallery',
            description:
              'Receive your private digital showcase with high-res edited master photographs and print-ready files.',
          },
        ],
      },
      navigation: {
        logoText: 'SNAPCENTRAL',
        links: [
          { label: 'Home', url: '/' },
          { label: 'Portfolio', url: '/gallery' },
          { label: 'Services', url: '/#services' },
          { label: 'About', url: '/#about' },
          { label: 'How It Works', url: '/#how-it-works' },
          { label: 'Contact', url: '/contact' },
          { label: 'Track Booking', url: '/booking-status' },
        ],
      },
      footer: {
        copyright: '© 2026 SnapCentral Photography Studio. All Rights Reserved.',
        bio: 'A premier cinematic photography and visual storytelling studio dedicated to immortalizing extraordinary moments with timeless editorial elegance.',
        quickLinks: [
          { label: 'Home', url: '/' },
          { label: 'Portfolio Gallery', url: '/gallery' },
          { label: 'Book A Shoot', url: '/booking' },
          { label: 'Track Booking Status', url: '/booking-status' },
          { label: 'Contact Us', url: '/contact' },
        ],
        legalLinks: [
          { label: 'Terms of Service', url: '/terms' },
          { label: 'Privacy Policy', url: '/privacy' },
        ],
      },
    };
    modified = true;
  }

  // 3. Seed Services (Strictly NO price)
  if (!db.services || db.services.length === 0) {
    db.services = [
      {
        id: 'srv_1',
        _id: 'srv_1',
        title: 'Wedding & Elopement Photography',
        slug: 'wedding-photography',
        description:
          'Bespoke cinematic documentation of your love story. We capture authentic emotions, intimate rituals, and majestic celebratory moments with editorial flair.',
        shortDescription: 'Cinematic, timeless documentation of weddings and intimate elopements.',
        image:
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-heart-fill',
        category: 'Weddings',
        features: [
          'Pre-wedding creative consultation & timeline design',
          'Multi-camera coverage with cinema prime lenses',
          'Color-graded high-resolution digital master collection',
          'Private online showcase gallery with instant download',
        ],
        sortOrder: 1,
        isActive: true,
      },
      {
        id: 'srv_2',
        _id: 'srv_2',
        title: 'Editorial & Fashion Photography',
        slug: 'fashion-editorial',
        description:
          'High-concept imagery for fashion labels, designers, magazine editorials, and modeling portfolios with sophisticated lighting and contemporary art direction.',
        shortDescription: 'High-concept fashion spreads, lookbooks, and modeling portfolios.',
        image:
          'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-stars',
        category: 'Editorial',
        features: [
          'Moodboard creation & wardrobe aesthetic styling alignment',
          'Studio strobe or dramatic on-location ambient lighting',
          'High-end magazine standard skin & fabric retouching',
          'Commercial release licensing for print and web marketing',
        ],
        sortOrder: 2,
        isActive: true,
      },
      {
        id: 'srv_3',
        _id: 'srv_3',
        title: 'Executive & Creative Portraits',
        slug: 'portraits',
        description:
          'Distinguished individual and executive portraits that project confidence, character, and authentic personality for leaders, artists, and innovators.',
        shortDescription: 'Commanding executive headshots and artistic portraits.',
        image:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-person-bounding-box',
        category: 'Portraits',
        features: [
          'Personalized expression coaching and posture direction',
          'Custom backdrop selection or environmental corporate setting',
          'Detailed non-destructive skin retouching',
          'Web and print-optimized high-resolution exports',
        ],
        sortOrder: 3,
        isActive: true,
      },
      {
        id: 'srv_4',
        _id: 'srv_4',
        title: 'Commercial & Brand Storytelling',
        slug: 'commercial-brand',
        description:
          'Compelling brand campaign visuals, product photography, and architectural storytelling engineered to elevate market presence and customer engagement.',
        shortDescription: 'Dynamic commercial imagery for modern forward-thinking brands.',
        image:
          'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-briefcase-fill',
        category: 'Commercial',
        features: [
          'Comprehensive brand visual strategy alignment',
          'Product hero shots & lifestyle context staging',
          'Multi-platform aspect ratios for digital advertising',
          'Full commercial distribution rights and raw asset archiving',
        ],
        sortOrder: 4,
        isActive: true,
      },
      {
        id: 'srv_5',
        _id: 'srv_5',
        title: 'Exclusive Galas & Private Events',
        slug: 'events-galas',
        description:
          'Discrete, non-intrusive documentary coverage of premier galas, international conferences, luxury product launches, and private VIP gatherings.',
        shortDescription: 'Sophisticated visual coverage for high-profile gatherings and galas.',
        image:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-camera-video',
        category: 'Events',
        features: [
          'Fast-turnaround press highlights within 24 hours',
          'Complete candid and red-carpet guest arrival documentation',
          'Keynote speaker dynamic action and audience reactions',
          'High-throughput secure cloud gallery distribution',
        ],
        sortOrder: 5,
        isActive: true,
      },
      {
        id: 'srv_6',
        _id: 'srv_6',
        title: 'Architectural & Luxury Spaces',
        slug: 'architecture-interiors',
        description:
          'Precise perspective control, balanced HDR ambient lighting, and dramatic interior photography for architects, interior designers, and luxury estates.',
        shortDescription: 'Striking architectural and interior design visual archives.',
        image:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
        icon: 'bi-building',
        category: 'Architecture',
        features: [
          'Twilight and Golden Hour exterior capture',
          'Ultra-wide tilt-shift distortion-free perspective correction',
          'Staged interior vignettes highlighting texture and materials',
          'Editorial-ready for design monographs and portfolio showcases',
        ],
        sortOrder: 6,
        isActive: true,
      },
    ];
    modified = true;
  }

  // 4. Seed Portfolio Categories
  if (!db.portfolioCategories || db.portfolioCategories.length === 0) {
    db.portfolioCategories = [
      { id: 'cat_1', _id: 'cat_1', name: 'All Work', slug: 'all', sortOrder: 0, isActive: true },
      { id: 'cat_2', _id: 'cat_2', name: 'Weddings', slug: 'weddings', sortOrder: 1, isActive: true },
      { id: 'cat_3', _id: 'cat_3', name: 'Editorial', slug: 'editorial', sortOrder: 2, isActive: true },
      { id: 'cat_4', _id: 'cat_4', name: 'Portraits', slug: 'portraits', sortOrder: 3, isActive: true },
      { id: 'cat_5', _id: 'cat_5', name: 'Commercial', slug: 'commercial', sortOrder: 4, isActive: true },
      { id: 'cat_6', _id: 'cat_6', name: 'Events', slug: 'events', sortOrder: 5, isActive: true },
      { id: 'cat_7', _id: 'cat_7', name: 'Architecture', slug: 'architecture', sortOrder: 6, isActive: true },
    ];
    modified = true;
  }

  // 5. Seed Portfolio Items
  if (!db.portfolioItems || db.portfolioItems.length === 0) {
    db.portfolioItems = [
      {
        id: 'port_1',
        _id: 'port_1',
        title: 'Golden Horizon Vows',
        description: 'Intimate cliffside sunset ceremony in Amalfi Coast',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
        category: 'weddings',
        tags: ['Wedding', 'Editorial', 'Sunset', 'Amalfi'],
        client: 'Elena & Matteo',
        location: 'Positano, Italy',
        shootDate: '2026-05-18',
        isFeatured: true,
        isVisible: true,
        sortOrder: 1,
      },
      {
        id: 'port_2',
        _id: 'port_2',
        title: 'Lumière Haute Couture',
        description: 'Autumn runway and haute couture editorial campaign',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=80',
        category: 'editorial',
        tags: ['Fashion', 'Runway', 'High Fashion', 'Studio'],
        client: 'Maison Noir',
        location: 'Paris, France',
        shootDate: '2026-04-12',
        isFeatured: true,
        isVisible: true,
        sortOrder: 2,
      },
      {
        id: 'port_3',
        _id: 'port_3',
        title: 'The Maestro — Maestro Vignette',
        description: 'Character study of symphony director and conductor',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        category: 'portraits',
        tags: ['Portrait', 'Black & White', 'Editorial', 'Leadership'],
        client: 'Julian Vance',
        location: 'New York City',
        shootDate: '2026-06-02',
        isFeatured: true,
        isVisible: true,
        sortOrder: 3,
      },
      {
        id: 'port_4',
        _id: 'port_4',
        title: 'Minimalist Monoliths',
        description: 'Nordic museum architecture and natural geometric shadows',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
        category: 'architecture',
        tags: ['Architecture', 'Concrete', 'Geometry', 'Interior'],
        client: 'Aethel Design Group',
        location: 'Copenhagen, Denmark',
        shootDate: '2026-03-24',
        isFeatured: true,
        isVisible: true,
        sortOrder: 4,
      },
      {
        id: 'port_5',
        _id: 'port_5',
        title: 'Chronos Horology Campaign',
        description: 'Macro precision lighting on titanium timepiece masterworks',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        category: 'commercial',
        tags: ['Product', 'Luxury Watch', 'Macro', 'Advertising'],
        client: 'Vanguard Horology',
        location: 'Geneva, Switzerland',
        shootDate: '2026-02-14',
        isFeatured: false,
        isVisible: true,
        sortOrder: 5,
      },
      {
        id: 'port_6',
        _id: 'port_6',
        title: 'Opera Garnier Grand Gala',
        description: 'Evening documentary at the international heritage gala',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80',
        category: 'events',
        tags: ['Gala', 'Night', 'Chandelier', 'Documentary'],
        client: 'Alliance Royale',
        location: 'Paris, France',
        shootDate: '2026-01-30',
        isFeatured: false,
        isVisible: true,
        sortOrder: 6,
      },
      {
        id: 'port_7',
        _id: 'port_7',
        title: 'Serenissima Palace Nuptials',
        description: 'Venetian grand canal twilight nuptials and gondola portraits',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=600&q=80',
        category: 'weddings',
        tags: ['Weddings', 'Venice', 'Twilight', 'Romantic'],
        client: 'Clara & Sebastian',
        location: 'Venice, Italy',
        shootDate: '2026-05-02',
        isFeatured: false,
        isVisible: true,
        sortOrder: 7,
      },
      {
        id: 'port_8',
        _id: 'port_8',
        title: 'Velvet Noir Lookbook',
        description: 'Monochromatic moody studio lookbook and textured fabrics',
        mediaType: 'image',
        mediaUrl:
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1400&q=85',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=600&q=80',
        category: 'editorial',
        tags: ['Fashion', 'Minimal', 'Monochrome'],
        client: 'Studio Svelte',
        location: 'London, UK',
        shootDate: '2026-04-20',
        isFeatured: false,
        isVisible: true,
        sortOrder: 8,
      },
    ];
    modified = true;
  }

  // 6. Seed Testimonials
  if (!db.testimonials || db.testimonials.length === 0) {
    db.testimonials = [
      {
        id: 'test_1',
        _id: 'test_1',
        name: 'Genevieve Dupond',
        photo:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        designation: 'Creative Director',
        company: 'Vogue Atelier',
        service: 'Editorial & Fashion',
        testimonial:
          'Working with SnapCentral redefined our creative benchmark. The cinematic lighting, intuitive direction, and master-level color grading delivered an editorial campaign that exceeded all our expectations.',
        rating: 5,
        isVisible: true,
        sortOrder: 1,
      },
      {
        id: 'test_2',
        _id: 'test_2',
        name: 'Alexander & Sophia Sterling',
        photo:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        designation: 'Private Clients',
        company: '',
        service: 'Wedding Photography',
        testimonial:
          'Our wedding album looks like stills extracted from a classic European art film. Every emotional glance, intimate tear, and joyous burst was captured with such grace and poetic brilliance.',
        rating: 5,
        isVisible: true,
        sortOrder: 2,
      },
      {
        id: 'test_3',
        _id: 'test_3',
        name: 'Marcus Vance',
        photo:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        designation: 'Managing Partner',
        company: 'Aether Capital',
        service: 'Executive Portraits',
        testimonial:
          'SnapCentral manages to capture authority and approachable warmth in equal measure. The entire shoot was efficient, polished, and delivered commanding portraits our leadership team is proud to share.',
        rating: 5,
        isVisible: true,
        sortOrder: 3,
      },
    ];
    modified = true;
  }

  // 7. Seed Client Brands
  if (!db.clientBrands || db.clientBrands.length === 0) {
    db.clientBrands = [
      {
        id: 'brand_1',
        _id: 'brand_1',
        name: 'Vogue Studio',
        logo: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=300&q=80',
        website: 'https://vogue.com',
        sortOrder: 1,
        isActive: true,
      },
      {
        id: 'brand_2',
        _id: 'brand_2',
        name: "Harper's Bazaar",
        logo: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=300&q=80',
        website: 'https://harpersbazaar.com',
        sortOrder: 2,
        isActive: true,
      },
      {
        id: 'brand_3',
        _id: 'brand_3',
        name: 'Architectural Digest',
        logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
        website: 'https://architecturaldigest.com',
        sortOrder: 3,
        isActive: true,
      },
      {
        id: 'brand_4',
        _id: 'brand_4',
        name: 'Forbes Media',
        logo: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80',
        website: 'https://forbes.com',
        sortOrder: 4,
        isActive: true,
      },
      {
        id: 'brand_5',
        _id: 'brand_5',
        name: 'GQ Style',
        logo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?auto=format&fit=crop&w=300&q=80',
        website: 'https://gq.com',
        sortOrder: 5,
        isActive: true,
      },
    ];
    modified = true;
  }

  // 8. Seed Active Offer
  if (!db.offers || db.offers.length === 0) {
    db.offers = [
      {
        id: 'offer_1',
        _id: 'offer_1',
        title: 'Spring / Summer 2026 Editorial Booking Window',
        description:
          'Reserve your bespoke multi-day destination wedding or seasonal brand campaign early to secure priority scheduling and complimentary twilight coverage session.',
        badge: 'Seasonal Priority',
        image:
          'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
        ctaText: 'Check Session Availability',
        ctaUrl: '/booking',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        priority: 1,
        popupEnabled: true,
        isActive: true,
      },
    ];
    modified = true;
  }

  // 9. Seed Site Settings
  if (!db.siteSettings || !db.siteSettings.businessName) {
    db.siteSettings = {
      businessName: 'SnapCentral',
      tagline: 'Cinematic Visual Storytelling & Luxury Photography',
      logo: '/images/logo.png',
      favicon: '/favicon.ico',
      email: 'contact@snapcentral.com',
      phone: '+1 (555) 234-5678',
      whatsapp: '+15552345678',
      address: '450 Studio Lane, Creative District, NY 10001',
      businessHours: 'Mon - Sat: 09:00 AM - 07:00 PM (EST)',
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      googleMapEmbed:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.215707164965!2d-73.9878484!3d40.7484405!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1600000000000',
      socialLinks: {
        instagram: 'https://instagram.com/snapcentral',
        facebook: 'https://facebook.com/snapcentral',
        twitter: 'https://twitter.com/snapcentral',
        youtube: 'https://youtube.com/snapcentral',
        behance: 'https://behance.net/snapcentral',
        linkedin: 'https://linkedin.com/company/snapcentral',
      },
      socialLinksList: [
        { id: 'soc_1', platform: 'Instagram', icon: 'bi-instagram', url: 'https://instagram.com/snapcentral' },
        { id: 'soc_2', platform: 'Facebook', icon: 'bi-facebook', url: 'https://facebook.com/snapcentral' },
        { id: 'soc_3', platform: 'X / Twitter', icon: 'bi-twitter-x', url: 'https://twitter.com/snapcentral' },
        { id: 'soc_4', platform: 'YouTube', icon: 'bi-youtube', url: 'https://youtube.com/snapcentral' },
        { id: 'soc_5', platform: 'LinkedIn', icon: 'bi-linkedin', url: 'https://linkedin.com/company/snapcentral' },
      ],
      bookingNoticeDays: 2,
      maxAdvanceBookingMonths: 12,
      bookingDurations: ['2 Hours', '5 Hours', '8 Hours', 'Full Day'],
    };
    modified = true;
  }

  // 10. Seed SEO Settings
  if (!db.seoSettings || !db.seoSettings.metaTitle) {
    db.seoSettings = {
      metaTitle: 'SnapCentral — Cinematic Photography Studio & Visual Storytelling',
      metaDescription:
        'SnapCentral delivers editorial luxury photography for weddings, fashion, corporate, portraits, and events. Book your bespoke shoot today.',
      metaKeywords:
        'photography, wedding photographer, luxury portraits, event photography, editorial, SnapCentral',
      ogTitle: 'SnapCentral — Cinematic Photography Studio',
      ogDescription:
        'Crafting timeless, cinematic photographic narratives with uncompromising artistic direction.',
      ogImage:
        'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=80',
      canonicalUrl: 'https://snapcentral.com',
      robotsTxt:
        'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://snapcentral.com/sitemap.xml',
    };
    modified = true;
  }

  // Initialize empty arrays if undefined
  if (!db.bookings) db.bookings = [];
  if (!db.bookingActivities) db.bookingActivities = [];
  if (!db.contactMessages) db.contactMessages = [];
  if (!db.blockedDates) db.blockedDates = [];

  if (modified) {
    setDb(db);
    console.log('[Seed] Database initialized and saved successfully.');
  }
};
