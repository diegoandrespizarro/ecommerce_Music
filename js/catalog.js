// Catálogo base de la tienda + productos cargados desde el panel de administración (API).
import { url } from './config.js';
import { productsApi } from './api.js';

/** Productos fijos de la tienda. Garantizan una vitrina completa aunque la API esté vacía o caída. */
export const BASE_CATALOG = [
  {
    id: 'tmh-1',
    title: 'Guitarra eléctrica Les Paul Cherry Sunburst',
    category: 'Guitarras',
    description: 'Cuerpo de caoba con tapa de arce flameado, dos humbuckers y puente Tune-O-Matic.',
    price: 1290000,
    stock: 4,
    image: url('assets/img/guitarra.jpg'),
  },
  {
    id: 'tmh-2',
    title: 'Guitarra electroacústica Grand Auditorium',
    category: 'Guitarras',
    description: 'Tapa de abeto sólido, cutaway veneciano y preamplificador con afinador integrado.',
    price: 985000,
    stock: 6,
    image: url('assets/img/guitarra-acustica.jpg'),
  },
  {
    id: 'tmh-3',
    title: 'Piano digital 88 teclas contrapesadas',
    category: 'Teclados',
    description: 'Mecánica de martillo graduada, 24 voces y salida para auriculares. Ideal para estudio.',
    price: 1150000,
    stock: 3,
    image: url('assets/img/piano.webp'),
  },
  {
    id: 'tmh-4',
    title: 'Trompeta Sib laqueada dorada',
    category: 'Vientos',
    description: 'Campana de latón de 123 mm, pistones de monel y estuche rígido incluido.',
    price: 540000,
    stock: 5,
    image: url('assets/img/trompeta.jpg'),
  },
  {
    id: 'tmh-5',
    title: 'Violín 4/4 STRAD2000',
    category: 'Cuerdas',
    description: 'Tapa de abeto y fondo de arce, clavijas de ébano. Incluye arco y estuche.',
    price: 420000,
    stock: 8,
    image: url('assets/img/violin.webp'),
  },
  {
    id: 'tmh-6',
    title: 'Violín de concierto artesanal',
    category: 'Cuerdas',
    description: 'Construido a mano con maderas estacionadas y barniz al aceite. Sonido cálido y profundo.',
    price: 1680000,
    stock: 2,
    image: url('assets/img/violin-detalle.jpg'),
  },
  {
    id: 'tmh-7',
    title: 'Controladora DJ 4 canales',
    category: 'DJ',
    description: 'Jog wheels de 8", pads RGB de performance y placa de audio integrada.',
    price: 1890000,
    stock: 3,
    image: url('assets/img/dj.jpg'),
  },
  {
    id: 'tmh-8',
    title: 'Batería acústica Fusion 5 cuerpos',
    category: 'Percusión',
    description: 'Cascos de abedul, herrajes cromados y set de platillos de bronce incluido.',
    price: 1450000,
    stock: 2,
    image: url('assets/img/bateria.jpg'),
  },
  {
    id: 'tmh-9',
    title: 'Batería de escenario Stage Pro',
    category: 'Percusión',
    description: 'Configuración de gira con tom de piso de 16", soporte doble y fundas acolchadas.',
    price: 2150000,
    stock: 1,
    image: url('assets/img/bateria-escenario.jpg'),
  },
].map((product) => ({ ...product, source: 'catalog' }));

/**
 * Devuelve todos los productos de la tienda.
 * Si la API falla, se muestra igual el catálogo base y se informa el error.
 */
export async function loadCatalog() {
  try {
    const apiProducts = await productsApi.list();
    return { products: [...BASE_CATALOG, ...apiProducts], error: null };
  } catch (error) {
    console.warn('No se pudieron cargar los productos de la API:', error);
    return { products: BASE_CATALOG, error };
  }
}
