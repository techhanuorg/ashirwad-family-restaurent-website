import { restaurant } from './restaurant-config';

export function restaurantSchema(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: restaurant.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: restaurant.postal.street,
      addressLocality: restaurant.postal.city,
      addressRegion: restaurant.postal.state,
      postalCode: restaurant.postal.postalCode,
      addressCountry: restaurant.postal.country,
    },
    servesCuisine: ['North Indian', 'Chinese'],
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: restaurant.opens,
      closes: restaurant.closes,
    }],
    ...(siteUrl ? { url: siteUrl + '/', hasMenu: siteUrl + '/menu' } : {}),
  };
}
