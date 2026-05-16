// ========== Entry Storage Layer ==========
// All entries are stored in localStorage as JSON arrays.
// Keys: 'diary-entries', 'food-entries', 'travel-entries', 'custom-fonts'

const Storage = {
  // ---- Generic helpers ----
  _get(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  },

  _set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  _genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  // ---- CRUD for any entry type ----
  getAll(key) {
    return this._get(key);
  },

  getById(key, id) {
    return this._get(key).find(e => e.id === id) || null;
  },

  save(key, entry) {
    const entries = this._get(key);
    if (entry.id) {
      const idx = entries.findIndex(e => e.id === entry.id);
      if (idx !== -1) {
        entries[idx] = { ...entries[idx], ...entry, updatedAt: new Date().toISOString() };
      } else {
        entries.unshift(entry);
      }
    } else {
      entry.id = this._genId();
      entry.createdAt = new Date().toISOString();
      entries.unshift(entry);
    }
    this._set(key, entries);
    return entry;
  },

  delete(key, id) {
    const entries = this._get(key).filter(e => e.id !== id);
    this._set(key, entries);
  },

  // ---- Seed defaults (run once on first visit) ----
  seedIfEmpty(key, defaults) {
    if (this._get(key).length === 0) {
      const seeded = defaults.map(d => ({
        ...d,
        id: this._genId(),
        createdAt: d.createdAt || new Date().toISOString()
      }));
      this._set(key, seeded);
    }
  },

  // ---- Custom Fonts ----
  getFonts() {
    return this._get('custom-fonts');
  },

  saveFont(fontData) {
    const fonts = this._get('custom-fonts');
    fontData.id = fontData.id || this._genId();
    fonts.push(fontData);
    this._set('custom-fonts', fonts);

    // Register the font in the browser
    this._registerFont(fontData);
    return fontData;
  },

  deleteFont(id) {
    const fonts = this._get('custom-fonts').filter(f => f.id !== id);
    this._set('custom-fonts', fonts);
  },

  _registerFont(fontData) {
    const font = new FontFace(fontData.name, `url(${fontData.dataUrl})`);
    font.load().then(loaded => {
      document.fonts.add(loaded);
    }).catch(err => console.warn('Font load failed:', err));
  },

  loadAllFonts() {
    this.getFonts().forEach(f => this._registerFont(f));
  }
};

// ---- Default seed data ----
const DIARY_DEFAULTS = [
  {
    date: 'May 16, 2026',
    title: 'Welcome to my diary!',
    body: '<p>This is where I\'ll be keeping all my thoughts, feelings, and everything in between. Think of this as my little corner of the internet — a cozy spot to document the everyday moments that make life special. Excited to start this journey!</p>',
    tags: ['beginnings', 'excited'],
    createdAt: '2026-05-16T12:00:00.000Z'
  },
  {
    date: 'May 15, 2026',
    title: 'A rainy afternoon',
    body: '<p>There\'s something so peaceful about the sound of rain on the window. Made myself a cup of tea, put on my favorite playlist, and just sat there for a while. Sometimes doing nothing is the best kind of something.</p>',
    tags: ['rainy day', 'cozy', 'peaceful'],
    createdAt: '2026-05-15T12:00:00.000Z'
  },
  {
    date: 'May 14, 2026',
    title: 'Tried something new today',
    body: '<p>Went to a pottery class with a friend on a whim. Let\'s just say my "vase" looked more like a lopsided bowl. But honestly? I haven\'t laughed that hard in a while. 10/10 would fail at pottery again.</p>',
    tags: ['pottery', 'friends', 'laughter'],
    createdAt: '2026-05-14T12:00:00.000Z'
  }
];

const FOOD_DEFAULTS = [
  {
    title: 'That Corner Pizza Place',
    emoji: '🍕',
    location: 'downtown',
    body: '<p>Found this tiny pizza spot tucked in an alley. The margherita was absolutely perfect — crispy thin crust, fresh basil, and the cheese pull was unreal. Already planning my next visit.</p>',
    rating: 5,
    tags: ['pizza', 'hidden gem'],
    createdAt: '2026-05-16T12:00:00.000Z'
  },
  {
    title: 'The Boba Spot',
    emoji: '🧋',
    location: 'midtown',
    body: '<p>Their brown sugar boba is life-changing. Not exaggerating. The tapioca pearls were perfectly chewy and it wasn\'t overly sweet. Got the oat milk version and it was creamy perfection.</p>',
    rating: 4,
    tags: ['boba', 'drinks', 'must try'],
    createdAt: '2026-05-15T12:00:00.000Z'
  },
  {
    title: 'Sunday Morning Bakery',
    emoji: '🥐',
    location: 'west side',
    body: '<p>The flakiest croissants I\'ve ever had. Went on a Sunday morning (obviously) and the whole place smelled like butter and happiness. Got an almond croissant and a cappuccino. Pure bliss.</p>',
    rating: 5,
    tags: ['bakery', 'brunch', 'pastries'],
    createdAt: '2026-05-14T12:00:00.000Z'
  }
];

const TRAVEL_DEFAULTS = [
  {
    title: 'Paris, France',
    emoji: '🗼',
    location: 'europe',
    body: '<p>Walked along the Seine at sunset and it hit different. The city has this energy that makes you want to slow down and just notice things — the light, the buildings, the way everyone sits at cafés like they have nowhere else to be. I get it now.</p>',
    tags: ['europe', 'city', 'romantic'],
    createdAt: '2026-05-16T12:00:00.000Z'
  },
  {
    title: 'Tulum, Mexico',
    emoji: '🏖️',
    location: 'north america',
    body: '<p>Turquoise water, ancient ruins, and the best tacos of my life. Rented a bike and rode along the beach road. There\'s something about the mix of jungle and ocean that just resets your brain. Left feeling like a whole new person.</p>',
    tags: ['beach', 'adventure', 'culture'],
    createdAt: '2026-05-15T12:00:00.000Z'
  },
  {
    title: 'Kyoto, Japan',
    emoji: '🏔️',
    location: 'asia',
    body: '<p>Visited during cherry blossom season and it was absolutely magical. The temples, the gardens, the little side streets with no one around. Had matcha in a 200-year-old tea house. Some places just feel like they exist outside of time.</p>',
    tags: ['asia', 'nature', 'peaceful'],
    createdAt: '2026-05-14T12:00:00.000Z'
  }
];
