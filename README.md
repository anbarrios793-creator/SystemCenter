# System Center

Plataforma educativa de cursos cortos gratuitos y emisión de certificados digitales verificables con código QR.

## Estructura del proyecto

```text
├── public/                 # Recursos estáticos (favicon.svg)
├── scripts/                # Scripts CLI de migración y seed en Firestore
│   ├── migrar.js           # Carga inicial de cursos en Firestore
│   └── seedAdmins.js       # Registro inicial de administradores
└── src/
    ├── components/         # Componentes compartidos (Header, Footer, Hero, Layout, Logo, TopBar)
    ├── context/            # Contexto global de autenticación y cursos
    ├── firebase/           # Configuración y servicios de Firebase (Auth, Firestore, Storage)
    ├── pages/              # Páginas principales y vistas del módulo de cursos
    │   └── cursos/         # Catálogo, detalle, progreso, pagos y verificación
    └── utils/              # Utilidades de formato COP y generación de certificados PDF
```

## Scripts disponibles

- `npm run dev` — Inicia el servidor de desarrollo con Vite
- `npm run build` — Genera el bundle de producción en `dist/`
- `npm run lint` — Ejecuta ESLint sobre todo el proyecto
- `npm run preview` — Previsualiza el build de producción
