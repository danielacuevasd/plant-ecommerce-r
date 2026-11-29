# Florae — Tienda online de plantas y jardinería

Proyecto semestral de la asignatura **DSY1104 — Desarrollo Fullstack II**. Consiste en el desarrollo de una tienda online para un vivero, construida de forma incremental a lo largo de tres evaluaciones parciales.

Este repositorio corresponde a la **Evaluación Parcial 3**: integración del frontend en React con una API REST propia.

| Recurso | Enlace |
|---|---|
| Sitio publicado (Vercel) | https://plant-ecommerce-r.vercel.app/ |
| API publicada (Render) | https://plant-ecommerce-back.onrender.com/ |
| Documentación Swagger | https://plant-ecommerce-back.onrender.com/api-docs |
| Repositorio del backend | https://github.com/danielacuevasd/plant-ecommerce-back |

> La API corre en el plan gratuito de Render, que se duerme tras unos minutos sin uso. La primera petición puede tardar entre 30 y 60 segundos en responder.

| | |
|---|---|
| Autora | Daniela Cuevas |
| Asignatura | DSY1104 - Desarrollo Fullstack II |
| Evaluación | Parcial 3: integración frontend y backend |
| Etapas anteriores | EP1 (HTML, CSS y JavaScript) y EP2 (React con datos simulados) |

---

## Contexto del proyecto

| Etapa | Alcance | Estado |
|---|---|---|
| **EP1** | Frontend estático con HTML, CSS y JavaScript | Completada |
| **EP2** | Migración a React, datos simulados, diseño responsivo y pruebas unitarias | Completada |
| **EP3** | Backend con API REST, base de datos, autenticación JWT e integración con el front | Completada |

En esta etapa el front ya no usa `localStorage` como base de datos. Todos los datos (productos, usuarios y mensajes de contacto) vienen de la API, que los guarda en PostgreSQL. En el navegador solo se guarda el token JWT, los datos básicos de la sesión y el carrito.

## Integración con el backend

- **Cliente HTTP:** `axios`, configurado una sola vez en `src/services/api.js` con la URL base `VITE_API_URL` + `/api/v1`.
- **Servicios:** `src/services/` tiene un archivo por recurso (`authService`, `productosService`, `usuariosService`, `contactoService`). Los componentes nunca llaman a axios directamente.
- **Carga de datos:** el hook `useCargar` entrega `{ datos, cargando, error }`, y cada pantalla muestra su estado de carga y de error.
- **Errores:** `mensajeDeError` convierte la respuesta de la API (o la falta de conexión) en un texto para el usuario.
- **Carrito:** guarda solo el `id` y la cantidad de cada producto. El nombre, el precio y el stock se piden a la API, y los productos que ya no existen se quitan solos.

## Autenticación, sesión y roles

- **Inicio de sesión y registro** llaman a la API, que devuelve un JWT. El token se guarda en `localStorage` (`florae_token`) y un interceptor de axios lo envía en cada petición como `Authorization: Bearer <token>`.
- **Persistencia:** `AuthContext` lee la sesión guardada (`florae_sesion`) al iniciar, así que el usuario sigue conectado al recargar la página. Nunca se guarda la contraseña.
- **Token vencido:** si la API responde 401 con una sesión activa, un interceptor borra el token y la sesión y redirige a `/login`.
- **Registro:** siempre crea un usuario de tipo Cliente.
- **La seguridad real está en la API.** Las rutas de administración responden 403 a quien no tenga el rol necesario, aunque alguien modifique la sesión del navegador. El front solo decide qué se muestra.

### Roles y restricciones en el front

| Rol | Qué puede hacer | Primera pantalla al iniciar sesión |
|---|---|---|
| Administrador | Todo el panel: productos, usuarios y mensajes | `/admin` |
| Vendedor | Consultar productos (solo lectura) | `/admin/productos` |
| Cliente | Comprar en la tienda | `/` |

- `AdminLayout` deja entrar al panel solo a Administrador y Vendedor, y filtra el menú según el rol.
- `RequiereRol` protege las rutas que son solo del administrador. Un vendedor que escriba esa dirección es redirigido.
- En el listado de productos, el vendedor ve "Ver detalle" en lugar de editar o eliminar.

## Funcionalidades

**Tienda (pública)**
- Portada con productos destacados, catálogo con búsqueda y filtro por categoría, y detalle de producto con relacionados.
- Carrito con cambio de cantidades, tope de stock según la API, cupones y persistencia al recargar.
- Registro e inicio de sesión con validaciones (RUN con dígito verificador, dominios de correo permitidos y comuna según la región).
- Formulario de contacto que guarda el mensaje en la base de datos.

**Panel de administración**
- Resumen con totales de productos, usuarios y stock crítico.
- Gestión de productos y de usuarios: listado, creación, edición y eliminación con confirmación (solo Administrador).
- Bandeja de mensajes de contacto (solo Administrador).
- El administrador no puede eliminar su propia cuenta ni cambiarse el tipo.

**Cupones de descuento:** `FLORAE10` (10 %) y `BIENVENIDO` (5 %).

> Las credenciales de los usuarios de evaluación (administrador, vendedor y cliente) se entregan junto al informe y la colección de Postman, no en este repositorio.

## Tecnologías

| Categoría | Herramienta |
|---|---|
| Framework | React con Vite |
| Navegación | React Router 6 |
| Peticiones HTTP | axios |
| Estilos | CSS propio de Florae y Bootstrap 5 |
| Estado global | Context API (carrito con `useReducer` y sesión) |
| Pruebas | Vitest, jsdom, React Testing Library y user-event |
| Cobertura | `@vitest/coverage-v8` |
| Despliegue | Vercel |

## Cómo levantar el proyecto

**Requisitos:** Node.js 26.3.1 o superior, npm y el backend en ejecución (ver su README), o bien apuntar a la API publicada.

```bash
git clone https://github.com/danielacuevasd/plant-ecommerce-r.git
cd plant-ecommerce-r
npm install
cp .env.example .env     # define VITE_API_URL (por defecto http://localhost:3000)
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

### Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL del backend, sin `/api/v1` (ej. `http://localhost:3000`) |

### Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Compila la aplicación para producción (carpeta `dist/`) |
| `npm run preview` | Sirve la versión compilada para revisarla localmente |
| `npm test` | Ejecuta todas las pruebas una vez |
| `npm run test:watch` | Ejecuta las pruebas y vuelve a correrlas al guardar |
| `npm run coverage` | Ejecuta las pruebas y genera el reporte de cobertura en `coverage/` |

## Estructura del proyecto

```
src/
├── components/   Header, Footer, layouts, RequiereRol, ProductCard, ProductList, CartItem, CampoFormulario
├── context/      CartContext (carrito) y AuthContext (sesión)
├── hooks/        useCargar (carga de datos con estados de carga y error)
├── services/     api.js (axios, JWT) y un servicio por recurso
├── data/         categorias.js y regiones.js
├── pages/        Vistas de la tienda; pages/admin contiene las vistas del panel
├── styles/       estilos.css, admin.css y extras.css
├── utils/        validaciones, roles, reducer del carrito, filtros y formato de precios
└── __tests__/    Pruebas unitarias
docs/
├── ERS.md                  Especificación de requisitos del software
└── COBERTURA_TESTING.md    Documento de cobertura y análisis del testing
```

## Rutas

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Portada | Público |
| `/productos` y `/productos/:id` | Catálogo y detalle | Público |
| `/carrito` | Carrito de compras | Público |
| `/login` y `/registro` | Inicio de sesión y registro | Público |
| `/nosotros` y `/contacto` | Información y formulario de contacto | Público |
| `/admin` | Resumen del panel | Administrador |
| `/admin/productos` | Listado de productos | Administrador y Vendedor (el vendedor solo lee) |
| `/admin/productos/nuevo` y `/:id/editar` | Alta y edición de productos | Administrador |
| `/admin/usuarios`, `/nuevo` y `/:id/editar` | Gestión de usuarios | Administrador |
| `/admin/mensajes` | Mensajes de contacto | Administrador |

## Pruebas y cobertura

Las pruebas de páginas y componentes reemplazan los servicios con mocks (`vi.mock`), así que no necesitan el backend encendido. La capa de servicios (`api.js` y un servicio por recurso) se prueba aparte, espiando los métodos de axios para comprobar la ruta, el verbo, los datos enviados, el token Bearer y el cierre de sesión ante un 401.

| Indicador | Resultado |
|---|---|
| Archivos de prueba | 29 (todos pasan) |
| Pruebas unitarias | 206 (todas pasan) |
| Cobertura de sentencias | 97,04 % |
| Cobertura de ramas | 93,23 % |
| Cobertura de funciones | 97,20 % |
| Cobertura de líneas | 98,02 % |

El detalle está en [`docs/COBERTURA_TESTING.md`](docs/COBERTURA_TESTING.md).

## Flujo de trabajo con Git

- `main`: versión estable, la que se despliega en Vercel.
- `develop`: integración del trabajo en curso.
- `feature/*`: una rama por funcionalidad, integrada a `develop` con Pull Request.
- Mensajes de commit con prefijos: `feat`, `fix`, `refactor`, `test`, `chore` y `docs`.

## Despliegue

- **Front:** se despliega en Vercel desde `main`. La variable `VITE_API_URL` debe apuntar a la URL pública de la API (`https://plant-ecommerce-back.onrender.com`, sin `/api/v1`). Vite incorpora las variables al compilar, así que al cambiarla hay que volver a desplegar.
- **API:** se despliega en Render desde la rama `main` del backend, con la base de datos en Supabase. Su `CORS_ORIGIN` debe coincidir exactamente con el dominio del front.
- `vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar.