import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';
export { pages } from './page-meta';
export { restaurantSchema } from './restaurant-schema';

export function renderPage(path: string) {
  return renderToString(<StaticRouter location={path}><AppRoutes/></StaticRouter>);
}
