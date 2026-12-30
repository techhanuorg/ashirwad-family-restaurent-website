import { useEffect, useState } from 'react';
import { menu as fallbackMenu, restaurant as fallbackRestaurant } from '../restaurant-config';
import {
  fetchPublicMenu,
  type PublicCategory,
  type PublicDeliveryZone,
  type PublicMedia,
  type PublicOffer,
  type PublicMenuItem,
  type PublicSettings,
} from './ashirwadApi';

const FALLBACK_CATEGORIES: PublicCategory[] = fallbackMenu.map((c, idx) => ({
  id: `fallback-cat-${idx}`,
  name: c.name,
  items: c.dishes.map((dish, j) => ({
    id: `fallback-dish-${idx}-${j}`,
    name: dish,
    basePrice: 180 + j * 30,
    foodType: 'VEG',
    description: c.description,
  })),
}));

export function useLiveMenu() {
  const [categories, setCategories] = useState<PublicCategory[]>(FALLBACK_CATEGORIES);
  const [combos, setCombos] = useState<Array<PublicMenuItem & { categoryName?: string }>>([]);
  const [offers, setOffers] = useState<PublicOffer[]>([]);
  const [media, setMedia] = useState<PublicMedia[]>([]);
  const [deliveryZones, setDeliveryZones] = useState<PublicDeliveryZone[]>([]);
  const [settings, setSettings] = useState<PublicSettings>({
    restaurantName: fallbackRestaurant.name,
    address: fallbackRestaurant.address,
    whatsappNumber: fallbackRestaurant.whatsapp,
    timingsLabel: fallbackRestaurant.timings,
    isStoreOpen: true,
    deliveryEnabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchPublicMenu(controller.signal)
      .then((data) => {
        if (data.categories && data.categories.length > 0) {
          setCategories(data.categories);
        }
        setCombos(data.combos || []);
        setOffers(data.offers || []);
        setMedia(data.media || []);
        setDeliveryZones(data.deliveryZones || []);
        if (data.settings) setSettings(data.settings);
        setIsFallback(false);
      })
      .catch(() => {
        setIsFallback(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return {
    categories,
    combos,
    offers,
    media,
    deliveryZones,
    settings,
    loading,
    isFallback,
  };
}
