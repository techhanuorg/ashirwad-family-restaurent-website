import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pages } from './page-meta';
import { restaurantSchema } from './restaurant-schema';

export function PageHead() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pages.find(([path]) => path === pathname);
    if (!page) return;
    const [, title, description] = page;
    document.title = title;
    const update = (selector: string, attribute: string, value: string) => {
      document.querySelector(selector)?.setAttribute(attribute, value);
    };
    update('meta[name="description"]', 'content', description);
    update('meta[property="og:title"]', 'content', title);
    update('meta[property="og:description"]', 'content', description);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const origin = canonical ? new URL(canonical.href).origin : '';
    if (canonical && origin) {
      canonical.href = origin + pathname;
      update('meta[property="og:url"]', 'content', origin + pathname);
    }
    let schema = document.getElementById('restaurant-schema');
    if (pathname === '/') {
      if (!schema) {
        schema = document.createElement('script');
        schema.id = 'restaurant-schema';
        schema.setAttribute('type', 'application/ld+json');
        document.head.appendChild(schema);
      }
      schema.textContent = JSON.stringify(restaurantSchema(origin));
    } else {
      schema?.remove();
    }
  }, [pathname]);
  return null;
}
