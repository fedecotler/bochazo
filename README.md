# Bochazo

Juego web mobile-first para reconocer marcas argentinas a partir de sus logos.
El prototipo actual usa tres marcas ficticias locales para comprobar el logo
parcial, la respuesta con teclado nativo y la validación automática sin cargar
todavía el catálogo real.

## Estructura

- `src/types/brand.ts`: tipo de dominio de una marca.
- `src/data/brands.ts`: catálogo local con tres registros mock.
- `src/data/rounds.ts`: configuración mock de las rondas y sus máscaras.
- `game/`: validación y estado de la partida.
- `components/game/`: interfaz del núcleo jugable.
- `public/logos/`: assets ficticios usados por los mocks.

## Desarrollo local

Requiere Node.js 20.9 o superior.

```bash
npm install
npm run dev
```

Luego abrí [http://localhost:3000](http://localhost:3000).

## Variables de entorno

El juego todavía no usa Supabase ni otro backend. El archivo `.env.local`
puede conservar las variables preparadas anteriormente sin que la aplicación
las consuma.

## Comandos

- `npm run dev`: inicia el servidor de desarrollo.
- `npm run build`: genera el build de producción.
- `npm run start`: sirve el build de producción.
- `npm run lint`: ejecuta ESLint.
- `npm run typecheck`: verifica los tipos de TypeScript.

## Deploy

El proyecto no necesita configuración adicional para desplegarse en Vercel.
Importá el repositorio y Vercel detectará Next.js automáticamente.
