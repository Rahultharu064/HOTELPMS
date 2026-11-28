import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/* -------------------------------------------------------------------------- *
 * Image helpers
 * Reuse Unsplash photos already referenced elsewhere in the app so that every
 * URL is known to resolve and the look stays consistent with the site.
 * -------------------------------------------------------------------------- */
const photo = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const PHOTO = {
  room1: 'photo-1618773928121-c32242e63f39',
  room2: 'photo-1566665797739-1674de7a421a',
  room3: 'photo-1582719478250-c89cae4dc85b',
  room4: 'photo-1590490360182-c33d57733427',
  room5: 'photo-1611892440504-42a792e24d32',
  dining: 'photo-1517248135467-4c7edcad34c4',
  garden: 'photo-1522673607200-164d1b6ce486',
  banquet: 'photo-1464366400600-7168b8af9bc3',
  conference: 'photo-1497366216548-37526070297c',
  lobby: 'photo-1551882547-ff40c63fe5fa',
  resort: 'photo-1542314831-068cd1dbfeeb',
  building: 'photo-1566073771259-6a8506099945',
  hotel: 'photo-1564501049412-61c2a308c1ba',
} as const;

/* -------------------------------------------------------------------------- *
 * Seed data
 * Prices are in NPR (Rs.) so they render correctly on the public site, which
 * shows "Rs. {price}" and filters rooms within 100 - 15000.
 * -------------------------------------------------------------------------- */

const AMENITIES = [
  { name: 'Free Wi-Fi', icon: 'Wifi', category: 'standard', description: 'High-speed internet throughout your stay.' },
  { name: 'Air Conditioning', icon: 'Wind', category: 'standard', description: 'Individually controlled climate control.' },
  { name: 'LED Television', icon: 'Tv', category: 'standard', description: 'Flat-screen TV with satellite channels.' },
  { name: 'Mini Bar', icon: 'Wine', category: 'standard', description: 'Stocked mini bar with soft drinks and snacks.' },
  { name: 'Room Service', icon: 'ConciergeBell', category: 'standard', description: '24-hour in-room dining.' },
  { name: 'Ensuite Bathroom', icon: 'ShowerHead', category: 'standard', description: 'Private bathroom with hot and cold water.' },
  { name: 'In-room Safe', icon: 'Lock', category: 'standard', description: 'Digital safe for your valuables.' },
  { name: 'Tea & Coffee Maker', icon: 'Coffee', category: 'standard', description: 'Complimentary tea and coffee facilities.' },
  { name: 'Work Desk', icon: 'Briefcase', category: 'standard', description: 'Dedicated workspace for business travellers.' },
  { name: 'Private Balcony', icon: 'Trees', category: 'premium', description: 'Balcony with outdoor seating.' },
  { name: 'Jacuzzi', icon: 'Bath', category: 'premium', description: 'Private jacuzzi for a relaxing soak.' },
  { name: 'Airport Pickup', icon: 'Car', category: 'premium', description: 'Complimentary airport transfer on request.' },
] as const;

const AMENITY_SET: Record<string, string[]> = {
  standard: ['Free Wi-Fi', 'Air Conditioning', 'LED Television', 'Ensuite Bathroom', 'In-room Safe', 'Tea & Coffee Maker'],
  deluxe: ['Free Wi-Fi', 'Air Conditioning', 'LED Television', 'Ensuite Bathroom', 'In-room Safe', 'Tea & Coffee Maker', 'Mini Bar', 'Room Service', 'Work Desk'],
  suite: ['Free Wi-Fi', 'Air Conditioning', 'LED Television', 'Ensuite Bathroom', 'In-room Safe', 'Tea & Coffee Maker', 'Mini Bar', 'Room Service', 'Work Desk', 'Private Balcony'],
  executive: ['Free Wi-Fi', 'Air Conditioning', 'LED Television', 'Ensuite Bathroom', 'In-room Safe', 'Tea & Coffee Maker', 'Mini Bar', 'Room Service', 'Work Desk', 'Private Balcony', 'Jacuzzi', 'Airport Pickup'],
};

const ROOM_TYPES = [
  { name: 'Standard Room', description: 'Comfortable and cosy room with all essential amenities - ideal for solo travellers and couples.', image: photo(PHOTO.room1), amenitySet: 'standard' },
  { name: 'Deluxe Room', description: 'Spacious room with premium bedding, a comfortable seating area and sweeping city views.', image: photo(PHOTO.room2), amenitySet: 'deluxe' },
  { name: 'Family Suite', description: 'Two-room suite with a separate living area - perfect for families travelling with children.', image: photo(PHOTO.room3), amenitySet: 'suite' },
  { name: 'Executive Suite', description: 'Our finest suite with a private jacuzzi, panoramic city views and executive lounge access.', image: photo(PHOTO.room4), amenitySet: 'executive' },
];

const ROOMS = [
  { roomNumber: '101', name: 'Standard 101', slug: 'standard-room-101', typeName: 'Standard Room', price: 2500, capacity: 2, floor: 1, bedType: 'double', status: 'available', size: 24, view: 'Garden View', description: 'A bright, welcoming standard room overlooking the garden, with a plush double bed and a private ensuite bathroom.', isFeatured: true, images: [photo(PHOTO.room1), photo(PHOTO.room2), photo(PHOTO.room3)] },
  { roomNumber: '102', name: 'Standard 102', slug: 'standard-room-102', typeName: 'Standard Room', price: 2500, capacity: 2, floor: 1, bedType: 'double', status: 'available', size: 24, view: 'City View', description: 'Comfortable standard room with city-facing windows, ideal for short business trips.', isFeatured: false, images: [photo(PHOTO.room2), photo(PHOTO.room3), photo(PHOTO.room4)] },
  { roomNumber: '103', name: 'Standard 103', slug: 'standard-room-103', typeName: 'Standard Room', price: 2700, capacity: 3, floor: 1, bedType: 'twin', status: 'cleaning', size: 26, view: 'Garden View', description: 'Twin-bed standard room that comfortably sleeps three - a great choice for friends travelling together.', isFeatured: false, images: [photo(PHOTO.room3), photo(PHOTO.room4), photo(PHOTO.room1)] },
  { roomNumber: '201', name: 'Deluxe 201', slug: 'deluxe-room-201', typeName: 'Deluxe Room', price: 4200, capacity: 2, floor: 2, bedType: 'queen', status: 'available', size: 34, view: 'City View', description: 'Generously sized deluxe room with a queen bed, lounge chair and large windows overlooking the city.', isFeatured: true, images: [photo(PHOTO.room4), photo(PHOTO.room1), photo(PHOTO.room5)] },
  { roomNumber: '202', name: 'Deluxe 202', slug: 'deluxe-room-202', typeName: 'Deluxe Room', price: 4200, capacity: 3, floor: 2, bedType: 'queen', status: 'occupied', size: 34, view: 'Mountain View', description: 'Deluxe room with mountain views, a queen bed and an extra sofa bed for a third guest.', isFeatured: false, images: [photo(PHOTO.room5), photo(PHOTO.room2), photo(PHOTO.room3)] },
  { roomNumber: '203', name: 'Deluxe 203', slug: 'deluxe-room-203', typeName: 'Deluxe Room', price: 4500, capacity: 2, floor: 2, bedType: 'king', status: 'available', size: 36, view: 'City View', description: 'Premium deluxe room featuring a king-size bed, work desk and a spacious ensuite bathroom.', isFeatured: false, images: [photo(PHOTO.room1), photo(PHOTO.room4), photo(PHOTO.room2)] },
  { roomNumber: '301', name: 'Family Suite 301', slug: 'family-suite-301', typeName: 'Family Suite', price: 6500, capacity: 5, floor: 3, bedType: 'king', status: 'available', size: 60, view: 'Mountain View', description: 'Spacious family suite with a king bed, separate living area and a private balcony facing the mountains.', isFeatured: true, images: [photo(PHOTO.room3), photo(PHOTO.room5), photo(PHOTO.room4)] },
  { roomNumber: '401', name: 'Executive Suite 401', slug: 'executive-suite-401', typeName: 'Executive Suite', price: 9500, capacity: 4, floor: 4, bedType: 'king', status: 'available', size: 78, view: 'Panoramic City View', description: 'Signature executive suite with a jacuzzi, panoramic city views, separate lounge and executive lounge access.', isFeatured: true, images: [photo(PHOTO.room4), photo(PHOTO.room2), photo(PHOTO.room5)] },
  { roomNumber: '402', name: 'Executive Suite 402', slug: 'executive-suite-402', typeName: 'Executive Suite', price: 9800, capacity: 4, floor: 4, bedType: 'king', status: 'reserved', size: 78, view: 'Panoramic City View', description: 'Top-floor executive suite offering the ultimate in space, comfort and panoramic views.', isFeatured: false, images: [photo(PHOTO.room2), photo(PHOTO.room4), photo(PHOTO.room1)] },
];

const GALLERY_VENUES = [
  { title: 'Royal Dining', slug: 'royal-dining', description: 'Multi-cuisine fine dining with expert chefs and an elegant ambience.', image: photo(PHOTO.dining), icon: 'UtensilsCrossed', layout: 'featured', sortOrder: 1, isActive: true },
  { title: 'Tropical Outdoor', slug: 'tropical-outdoor', description: 'Garden lounge and outdoor space for intimate gatherings.', image: photo(PHOTO.garden), icon: 'TreePalm', layout: 'compact', sortOrder: 2, isActive: true },
  { title: 'Royal Banquet', slug: 'royal-banquet', description: 'Grand hall for weddings, receptions and celebrations.', image: photo(PHOTO.banquet), icon: 'Crown', layout: 'compact', sortOrder: 3, isActive: true },
  { title: 'Annapurna Hall', slug: 'annapurna-hall', description: 'Professional conference and meeting room for up to 25 attendees.', image: photo(PHOTO.conference), icon: 'Presentation', layout: 'wide', sortOrder: 4, isActive: true },
  { title: 'Lobby Lounge', slug: 'lobby-lounge', description: 'A relaxed lounge for afternoon tea, coffee and informal meetings.', image: photo(PHOTO.lobby), icon: 'Armchair', layout: 'compact', sortOrder: 5, isActive: true },
  { title: 'Rooftop Terrace', slug: 'rooftop-terrace', description: 'Open-air rooftop terrace for evening cocktails and city views.', image: photo(PHOTO.resort), icon: 'Sun', layout: 'wide', sortOrder: 6, isActive: true },
];

const FACILITIES = [
  { name: 'Oasis Pool', slug: 'oasis-pool', description: 'Temperature-controlled outdoor swimming pool with a sun deck.', category: 'pool', openingHours: '06:00 - 22:00', location: 'Ground Floor', plannedUpgrade: 'Upgrading to solar heating and underwater acoustics by late 2026.', image: photo(PHOTO.resort) },
  { name: 'Namuna Grand Restaurant', slug: 'restaurant', description: 'Fine-dining restaurant serving Nepali, Indian and continental cuisine.', category: 'restaurant', openingHours: '07:00 - 23:00', location: 'Ground Floor', plannedUpgrade: 'Adding a private glass-enclosed dining area and a rooftop terrace.', image: photo(PHOTO.dining) },
  { name: 'Serenity Spa & Wellness', slug: 'serenity-spa', description: 'Full-service spa offering massages, aromatherapy and steam rooms.', category: 'spa', openingHours: '09:00 - 21:00', location: 'Second Floor', plannedUpgrade: 'Introducing a couples treatment suite in 2026.', image: photo(PHOTO.lobby) },
  { name: 'Fitness Center', slug: 'fitness-center', description: 'Modern gym with cardio equipment and free weights.', category: 'gym', openingHours: '05:30 - 22:30', location: 'Second Floor', plannedUpgrade: 'New functional-training zone planned.', image: photo(PHOTO.building) },
];

const SERVICE_CATEGORIES = [
  { name: 'Food & Beverage', slug: 'food-beverage', description: 'In-room dining and mini-bar services' },
  { name: 'Transportation', slug: 'transportation', description: 'Airport shuttle and local transport' },
  { name: 'Wellness & Spa', slug: 'wellness', description: 'Massages and wellness therapies' },
  { name: 'Housekeeping', slug: 'housekeeping', description: 'Laundry and cleaning services' },
];

const CATEGORY_NAME_BY_SLUG: Record<string, string> = {
  'food-beverage': 'Food & Beverage',
  transportation: 'Transportation',
  wellness: 'Wellness & Spa',
  housekeeping: 'Housekeeping',
};

const SERVICES = [
  { name: 'Continental Breakfast', slug: 'continental-breakfast', category: 'food-beverage', price: 750, description: 'Toast, eggs, fruit, juice and coffee served in your room.' },
  { name: 'Nepali Thali Set', slug: 'nepali-thali-set', category: 'food-beverage', price: 1200, description: 'Traditional Nepali thali with dal, bhat, seasonal vegetables and meat.' },
  { name: 'Club Sandwich', slug: 'club-sandwich', category: 'food-beverage', price: 650, description: 'Triple-decker club sandwich served with fries.' },
  { name: 'Fresh Fruit Juice', slug: 'fresh-fruit-juice', category: 'food-beverage', price: 350, description: 'Freshly squeezed seasonal fruit juice.' },
  { name: 'Airport Transfer', slug: 'airport-transfer', category: 'transportation', price: 1500, description: 'One-way private transfer to or from Biratnagar Airport.' },
  { name: 'City Sightseeing Tour', slug: 'city-sightseeing-tour', category: 'transportation', price: 3500, description: 'Half-day guided tour of Itahari and nearby attractions.' },
  { name: 'Car Rental (Full Day)', slug: 'car-rental-full-day', category: 'transportation', price: 6000, description: 'Chauffeur-driven car for a full day, up to 10 hours.' },
  { name: 'Swedish Massage (60 min)', slug: 'swedish-massage-60', category: 'wellness', price: 4500, description: 'Relaxing full-body Swedish massage.' },
  { name: 'Aroma Therapy (75 min)', slug: 'aroma-therapy-75', category: 'wellness', price: 5500, description: 'Therapeutic aromatherapy massage with essential oils.' },
  { name: 'Steam & Sauna', slug: 'steam-and-sauna', category: 'wellness', price: 2000, description: '45-minute steam room and sauna session.' },
  { name: 'Laundry Service (per bag)', slug: 'laundry-service-per-bag', category: 'housekeeping', price: 500, description: 'Wash-and-fold laundry service, returned the same day.' },
  { name: 'Dry Cleaning', slug: 'dry-cleaning', category: 'housekeeping', price: 700, description: 'Professional dry cleaning per garment.' },
];

const EXTRA_SERVICES = [
  { name: 'Airport Shuttle', description: 'One-way transfer to/from the airport', price: 1500, category: 'transportation', discountAllowed: false, discountPercentage: 0 },
  { name: 'Breakfast in Bed', description: 'Continental breakfast delivered to your room', price: 900, category: 'food-beverage', discountAllowed: false, discountPercentage: 0 },
  { name: 'Swedish Massage (60 min)', description: 'Relaxing full-body massage', price: 4500, category: 'wellness', discountAllowed: true, discountPercentage: 10 },
  { name: 'Extra Bed', description: 'Rollaway bed for an additional guest', price: 1500, category: 'food-beverage', discountAllowed: false, discountPercentage: 0 },
  { name: 'Laundry Service (Per Bag)', description: 'Wash-and-fold laundry service', price: 500, category: 'housekeeping', discountAllowed: false, discountPercentage: 0 },
];

const HOUSEKEEPING_STAFF = [
  { staffId: 'HK-001', name: 'Ram Prasad', role: 'Housekeeper', phone: '9800000001', status: 'on_duty' },
  { staffId: 'HK-002', name: 'Sita Kumari', role: 'Housekeeper', phone: '9800000002', status: 'on_duty' },
  { staffId: 'HK-003', name: 'Hari Bahadur', role: 'Supervisor', phone: '9800000003', status: 'on_duty' },
  { staffId: 'HK-004', name: 'Gita Devi', role: 'Housekeeper', phone: '9800000004', status: 'off_duty' },
];

const GUESTS = [
  { firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com', phone: '+1234567890', city: 'New York', country: 'USA' },
  { firstName: 'Alice', lastName: 'Smith', email: 'alice.smith@example.com', phone: '+0987654321', city: 'London', country: 'UK' },
  { firstName: 'Rajesh', lastName: 'Tharu', email: 'rajesh.tharu@example.com', phone: '+9779812345678', city: 'Itahari', country: 'Nepal' },
  { firstName: 'Maya', lastName: 'Gurung', email: 'maya.gurung@example.com', phone: '+9779807654321', city: 'Pokhara', country: 'Nepal' },
  { firstName: 'Bikash', lastName: 'Shrestha', email: 'bikash.shrestha@example.com', phone: '+9779841234567', city: 'Kathmandu', country: 'Nepal' },
];

const REVIEWS = [
  { email: 'rajesh.tharu@example.com', roomType: 'Family Suite', bookingNumber: 'BKG-1003', rating: 5, comment: 'Excellent stay! The family suite was spacious and spotless, and the kids loved the balcony view of the mountains.', staffReply: 'Thank you for staying with us, Rajesh! We look forward to welcoming your family again.' },
  { email: 'maya.gurung@example.com', roomType: 'Deluxe Room', bookingNumber: 'BKG-1004', rating: 5, comment: 'The deluxe room was beautifully furnished and the staff went out of their way to help. Great value for money.' },
  { email: 'john.doe@example.com', roomType: 'Deluxe Room', rating: 4, comment: 'Clean room, comfortable bed and a very convenient location. Breakfast was fresh and tasty.' },
  { email: 'alice.smith@example.com', roomType: 'Executive Suite', rating: 5, comment: 'The executive suite exceeded our expectations - the jacuzzi and panoramic views were unforgettable.', staffReply: 'It was a pleasure hosting you, Alice. See you next time!' },
  { email: 'bikash.shrestha@example.com', roomType: 'Executive Suite', rating: 5, comment: 'World-class service and a truly luxurious suite. The executive lounge access was a lovely touch.' },
  { email: 'rajesh.tharu@example.com', roomType: 'Standard Room', rating: 4, comment: 'Good, clean standard room. Perfect for a short trip and very reasonably priced.' },
  { email: 'maya.gurung@example.com', roomType: 'Family Suite', rating: 5, comment: 'Very spacious suite and the restaurant served delicious Nepali food. Highly recommended.' },
  { email: 'john.doe@example.com', roomType: 'Executive Suite', rating: 5, comment: 'Top-floor views, huge bathroom and attentive service. One of the best stays I have had in Nepal.' },
  { email: 'alice.smith@example.com', roomType: 'Deluxe Room', rating: 4, comment: 'Comfortable and quiet. Room service was quick and the food was good.' },
];

const daysFromNow = (d: number) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  return x;
};

const BOOKINGS = [
  { bookingNumber: 'BKG-1001', email: 'john.doe@example.com', roomSlug: 'deluxe-room-202', checkIn: daysFromNow(-1), checkOut: daysFromNow(2), adults: 2, children: 0, totalAmount: 12600, status: 'checked_in', source: 'direct', payment: { amount: 12600, method: 'cash', status: 'completed' } },
  { bookingNumber: 'BKG-1002', email: 'alice.smith@example.com', roomSlug: 'executive-suite-401', checkIn: daysFromNow(1), checkOut: daysFromNow(4), adults: 2, children: 1, totalAmount: 28500, status: 'confirmed', source: 'ota', payment: { amount: 28500, method: 'khalti', status: 'pending' } },
  { bookingNumber: 'BKG-1003', email: 'rajesh.tharu@example.com', roomSlug: 'family-suite-301', checkIn: daysFromNow(-12), checkOut: daysFromNow(-9), adults: 2, children: 2, totalAmount: 19500, status: 'checked_out', source: 'direct', payment: { amount: 19500, method: 'esewa', status: 'completed' } },
  { bookingNumber: 'BKG-1004', email: 'maya.gurung@example.com', roomSlug: 'deluxe-room-203', checkIn: daysFromNow(-20), checkOut: daysFromNow(-18), adults: 1, children: 0, totalAmount: 9000, status: 'checked_out', source: 'walk_in', payment: { amount: 9000, method: 'cash', status: 'completed' } },
  { bookingNumber: 'BKG-1005', email: 'bikash.shrestha@example.com', roomSlug: 'executive-suite-402', checkIn: daysFromNow(-5), checkOut: daysFromNow(-3), adults: 2, children: 0, totalAmount: 19600, status: 'cancelled', source: 'ota', payment: null },
];

async function main() {
  console.log('Seeding database...');

  /* ----- App settings ----- */
  for (const setting of [
    { key: 'service_charge_percentage', value: '10', description: 'The percentage of service charge applied to extra services.' },
    { key: 'hotel_name', value: 'Itahari Namuna Hotel', description: 'The name of the hotel.' },
  ]) {
    await prisma.appSetting.upsert({ where: { key: setting.key }, update: { value: setting.value, description: setting.description }, create: setting });
  }
  console.log('  - app settings');

  /* ----- Admin (never overwrite existing credentials) ----- */
  await prisma.admin.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL || 'admin@hotelpms.com' },
    update: {},
    create: {
      email: process.env.SEED_ADMIN_EMAIL || 'admin@hotelpms.com',
      password: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'admin123', 10),
      name: 'Super Admin',
      role: 'superadmin',
      isActive: true,
      mustChangePassword: true,
    },
  });
  console.log('  - admin account');

  /* ----- Service categories ----- */
  const categoryIdByName = new Map<string, number>();
  for (const c of SERVICE_CATEGORIES) {
    const category = await prisma.serviceCategory.upsert({ where: { slug: c.slug }, update: { name: c.name, description: c.description }, create: c });
    categoryIdByName.set(c.name, category.id);
  }

  /* ----- Services (individual items) ----- */
  for (const s of SERVICES) {
    const categoryId = categoryIdByName.get(CATEGORY_NAME_BY_SLUG[s.category])!;
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: { name: s.name, price: s.price, description: s.description, categoryId },
      create: { name: s.name, slug: s.slug, price: s.price, description: s.description, categoryId },
    });
  }
  console.log(`  - ${SERVICES.length} services`);

  /* ----- Extra services (no unique key -> match by name) ----- */
  for (const e of EXTRA_SERVICES) {
    const data = {
      name: e.name, description: e.description, price: e.price,
      categoryId: categoryIdByName.get(CATEGORY_NAME_BY_SLUG[e.category])!,
      discountAllowed: e.discountAllowed, discountPercentage: e.discountPercentage, active: true,
    };
    const existing = await prisma.extraService.findFirst({ where: { name: e.name } });
    if (existing) await prisma.extraService.update({ where: { id: existing.id }, data });
    else await prisma.extraService.create({ data });
  }
  console.log(`  - ${EXTRA_SERVICES.length} extra services`);

  /* ----- Amenities ----- */
  const amenityIdByName = new Map<string, number>();
  for (const a of AMENITIES) {
    const amenity = await prisma.amenity.upsert({ where: { name: a.name }, update: { icon: a.icon, category: a.category, description: a.description }, create: { name: a.name, icon: a.icon, category: a.category, description: a.description } });
    amenityIdByName.set(a.name, amenity.id);
  }
  console.log(`  - ${AMENITIES.length} amenities`);

  /* ----- Room types ----- */
  const roomTypeIdByName = new Map<string, number>();
  for (const rt of ROOM_TYPES) {
    const roomType = await prisma.roomType.upsert({ where: { name: rt.name }, update: { description: rt.description, image: rt.image }, create: { name: rt.name, description: rt.description, image: rt.image } });
    roomTypeIdByName.set(rt.name, roomType.id);
  }
  console.log(`  - ${ROOM_TYPES.length} room types`);

  /* ----- Rooms (+ images + amenities) ----- */
  const roomIdBySlug = new Map<string, number>();
  for (const r of ROOMS) {
    const type = ROOM_TYPES.find((t) => t.name === r.typeName)!;
    const data = {
      name: r.name, roomNumber: r.roomNumber, slug: r.slug, roomTypeId: roomTypeIdByName.get(r.typeName)!,
      capacity: r.capacity, basePrice: r.price, floor: r.floor, status: r.status,
      description: r.description, size: r.size, bedType: r.bedType, view: r.view, isFeatured: r.isFeatured,
    };
    const room = await prisma.room.upsert({ where: { slug: r.slug }, update: data, create: data });
    roomIdBySlug.set(r.slug, room.id);

    // Images are owned by the seed -> replace to stay idempotent.
    await prisma.image.deleteMany({ where: { roomId: room.id } });
    await prisma.image.createMany({
      data: r.images.map((url, i) => ({ url, alt: `${r.name} photo ${i + 1}`, roomId: room.id, isPrimary: i === 0, sortOrder: i })),
    });

    const amenityIds = AMENITY_SET[type.amenitySet].map((n) => amenityIdByName.get(n)!);
    await prisma.room.update({ where: { id: room.id }, data: { amenities: { set: amenityIds.map((id) => ({ id })) } } });
  }
  console.log(`  - ${ROOMS.length} rooms with images & amenities`);

  /* ----- Facilities ----- */
  for (const f of FACILITIES) {
    const facility = await prisma.facility.upsert({
      where: { slug: f.slug },
      update: { name: f.name, description: f.description, category: f.category, openingHours: f.openingHours, location: f.location, plannedUpgrade: f.plannedUpgrade },
      create: { name: f.name, slug: f.slug, description: f.description, category: f.category, openingHours: f.openingHours, location: f.location, plannedUpgrade: f.plannedUpgrade },
    });
    await prisma.facilityImage.deleteMany({ where: { facilityId: facility.id } });
    await prisma.facilityImage.createMany({ data: [{ url: f.image, alt: f.name, facilityId: facility.id, isPrimary: true, sortOrder: 0 }] });
  }
  console.log(`  - ${FACILITIES.length} facilities`);

  /* ----- Gallery venues ----- */
  for (const v of GALLERY_VENUES) {
    await prisma.galleryVenue.upsert({ where: { slug: v.slug }, update: { title: v.title, description: v.description, image: v.image, icon: v.icon, layout: v.layout, sortOrder: v.sortOrder, isActive: v.isActive }, create: v });
  }
  console.log(`  - ${GALLERY_VENUES.length} gallery venues`);

  /* ----- Housekeeping staff ----- */
  for (const s of HOUSEKEEPING_STAFF) {
    await prisma.housekeepingStaff.upsert({ where: { staffId: s.staffId }, update: { name: s.name, role: s.role, phone: s.phone, status: s.status }, create: s });
  }
  console.log(`  - ${HOUSEKEEPING_STAFF.length} housekeeping staff`);

  /* ----- Guests ----- */
  const guestIdByEmail = new Map<string, number>();
  for (const g of GUESTS) {
    const guest = await prisma.guest.upsert({
      where: { email: g.email },
      update: { firstName: g.firstName, lastName: g.lastName, phone: g.phone, city: g.city, country: g.country, isVerified: true },
      create: { ...g, isVerified: true },
    });
    guestIdByEmail.set(g.email, guest.id);
  }
  const guestId = (email: string) => guestIdByEmail.get(email)!;
  console.log(`  - ${GUESTS.length} guests`);

  /* ----- Bookings, payments & workflow logs ----- */
  const bookingIdByNumber = new Map<string, number>();
  for (const b of BOOKINGS) {
    const data = {
      guestId: guestId(b.email), roomId: roomIdBySlug.get(b.roomSlug)!,
      checkIn: b.checkIn, checkOut: b.checkOut, adults: b.adults, children: b.children,
      totalAmount: b.totalAmount, status: b.status, source: b.source,
    };
    const booking = await prisma.booking.upsert({ where: { bookingNumber: b.bookingNumber }, update: data, create: { bookingNumber: b.bookingNumber, ...data } });
    bookingIdByNumber.set(b.bookingNumber, booking.id);

    await prisma.payment.deleteMany({ where: { bookingId: booking.id } });
    await prisma.bookingWorkflowLog.deleteMany({ where: { bookingId: booking.id } });
    await prisma.bookingExtraService.deleteMany({ where: { bookingId: booking.id } });

    if (b.payment) {
      await prisma.payment.create({ data: { bookingId: booking.id, amount: b.payment.amount, method: b.payment.method, status: b.payment.status } });
    }
    await prisma.bookingWorkflowLog.create({ data: { bookingId: booking.id, action: 'created', description: `Booking ${b.bookingNumber} created via ${b.source}.`, performedBy: 'System' } });
    if (b.status === 'checked_in' || b.status === 'checked_out') {
      await prisma.bookingWorkflowLog.create({ data: { bookingId: booking.id, action: 'checked_in', description: 'Guest checked in.', performedBy: 'Front Office' } });
    }
  }
  console.log(`  - ${BOOKINGS.length} bookings & payments`);

  /* ----- One in-house service order ----- */
  const orderItems = [{ slug: 'club-sandwich', quantity: 2 }, { slug: 'fresh-fruit-juice', quantity: 1 }];
  const serviceBySlug = new Map<string, { id: number; price: number }>();
  for (const s of await prisma.service.findMany({ select: { id: true, slug: true, price: true } })) serviceBySlug.set(s.slug, { id: s.id, price: Number(s.price) });
  const orderTotal = orderItems.reduce((sum, i) => sum + serviceBySlug.get(i.slug)!.price * i.quantity, 0);
  const orderData = {
    bookingId: bookingIdByNumber.get('BKG-1001')!, roomId: roomIdBySlug.get('deluxe-room-202')!,
    guestId: guestId('john.doe@example.com'), totalAmount: orderTotal, status: 'completed', priority: 'normal', notes: 'In-room dining order.',
  };
  const order = await prisma.serviceOrder.upsert({ where: { orderNumber: 'ORD-2001' }, update: orderData, create: { orderNumber: 'ORD-2001', ...orderData } });
  await prisma.serviceOrderItem.deleteMany({ where: { orderId: order.id } });
  for (const i of orderItems) {
    const svc = serviceBySlug.get(i.slug)!;
    await prisma.serviceOrderItem.create({ data: { orderId: order.id, serviceId: svc.id, quantity: i.quantity, price: svc.price } });
  }
  console.log('  - 1 service order with items');

  /* ----- Housekeeping logs ----- */
  await prisma.housekeepingLog.deleteMany({ where: { roomId: { in: [...roomIdBySlug.values()] } } });
  await prisma.housekeepingLog.createMany({
    data: [
      { roomId: roomIdBySlug.get('standard-room-103')!, staffId: 'HK-001', type: 'general', status: 'cleaning', notes: 'Departure clean in progress.' },
      { roomId: roomIdBySlug.get('deluxe-room-202')!, staffId: 'HK-002', type: 'turn_down', status: 'completed', notes: 'Evening turndown completed.' },
      { roomId: roomIdBySlug.get('executive-suite-401')!, staffId: 'HK-003', type: 'inspection', status: 'inspected', notes: 'Pre-arrival inspection passed.' },
    ],
  });
  console.log('  - housekeeping logs');

  /* ----- Reviews (owned by seed guests -> replace) ----- */
  await prisma.review.deleteMany({ where: { guestId: { in: [...guestIdByEmail.values()] } } });
  const roomTypeIdByNameFinal = new Map<string, number>();
  for (const rt of await prisma.roomType.findMany({ select: { id: true, name: true } })) roomTypeIdByNameFinal.set(rt.name, rt.id);
  for (const rv of REVIEWS) {
    await prisma.review.create({
      data: {
        guestId: guestId(rv.email),
        bookingId: rv.bookingNumber ? bookingIdByNumber.get(rv.bookingNumber) : undefined,
        roomTypeId: roomTypeIdByNameFinal.get(rv.roomType),
        rating: rv.rating, comment: rv.comment, staffReply: rv.staffReply,
        status: 'approved', isVerified: true,
      },
    });
  }
  console.log(`  - ${REVIEWS.length} approved reviews`);

  console.log('Database seeded successfully.');
  console.log('Admin login -> email: admin@hotelpms.com | password: admin123 (change it after first login)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
