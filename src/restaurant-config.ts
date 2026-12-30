// Fallback details when POS backend is unreachable. Live settings come from GET /api/menu/public.
export const restaurant = {
  name: 'Aashirwad Family Restaurant',
  address: 'Opposite Kisan PG College, Brahmnipura, Kapoorthala, Bahraich - 271801, UP',
  postal: {
    street: 'Opposite Kisan PG College, Brahmnipura, Kapoorthala',
    city: 'Bahraich',
    state: 'Uttar Pradesh',
    postalCode: '271801',
    country: 'IN',
  },
  timings: '10:30 AM – 10:30 PM',
  opens: '10:30',
  closes: '22:30',
  whatsapp: '',
};

// Fallback sample menu when POS backend is offline.
export const menu = [
  { name: 'Starters', image: '/dishes/starters.webp', description: 'A delicious beginning', dishes: ['Paneer Tikka', 'Veg Manchurian', 'Crispy Corn'] },
  { name: 'Main Course', image: '/restaurant/hero.webp', description: 'Slow-cooked favourites', dishes: ['Kadai Paneer', 'Dal Makhani', 'Mixed Vegetable Curry'] },
  { name: 'Biryani', image: '/dishes/biryani.webp', description: 'Fragrant, layered flavours', dishes: ['Vegetable Biryani', 'Paneer Biryani'] },
  { name: 'Breads', image: '/dishes/breads.webp', description: 'Fresh from the tandoor', dishes: ['Butter Naan', 'Tandoori Roti', 'Garlic Naan'] },
  { name: 'Chinese', image: '/restaurant/curry.webp', description: 'Explore the kitchen menu', dishes: ['Hakka Noodles', 'Fried Rice', 'Veg Manchurian'] },
];
