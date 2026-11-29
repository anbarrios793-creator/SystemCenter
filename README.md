:D System Center

Plataforma educativa de cursos cortos gratuitos y emisión de certificados digitales

-_-Estructura del proyecto

```text
├── public/                  Recursos estáticos 
├── scripts/                 Scripts CLI de migración y seed en Firestore
│   ├── migrar.js            Carga inicial de cursos en Firestore
│   └── seedAdmins.js        Registro inicial de administradores
└── src/
    ├── components/         Componentes compartidos 
    ├── context/            Contexto global de autenticación y cursos
    ├── firebase/           Configuración y servicios de Firebase 
    ├── pages/              Páginas principales y vistas del módulo de cursos
    │   └── cursos/         Catálogo, detalle, progreso, pagos y verificación
    └── utils/              tilidades de formato COP y generación de certificados PDF
```

-_- Scripts disponibles

npm run dev — Inicia el servidor de desarrollo con Vite
npm run build — Genera el bundle de producción en dist
npm run lint — Ejecuta ESLint sobre todo el proyecto
npm run preview — Previsualiza el build de producción
