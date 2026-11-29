# Documento ERS - Especificación de Requisitos del Software

- **Proyecto:** Florae - Tienda online de plantas y jardinería
- **Asignatura:** DSY1104 - Desarrollo Fullstack II
- **Versión:** 3.0 (EP3)
- **Estado:** Frontend integrado con una API REST propia (Node, Express y PostgreSQL), con autenticación JWT, roles y despliegue en internet
- **Repositorio del frontend:** https://github.com/danielacuevasd/plant-ecommerce-r
- **Repositorio del backend:** https://github.com/danielacuevasd/plant-ecommerce-back
- **Sitio publicado:** https://plant-ecommerce-r.vercel.app/
- **API publicada:** https://plant-ecommerce-back.onrender.com/ (documentación en `/api-docs`)

---

## Historial de versiones

| Versión | Evaluación | Resumen de cambios |
|---|---|---|
| 1.0 | EP1 | Propuesta inicial. Frontend estático con HTML5, CSS3 y JavaScript, sin frameworks. |
| 2.0 | EP2 | Migración a React con Vite y Bootstrap. Fuente de datos simulada con CRUD. Sesión y control de acceso simulados en el frontend. Filtros de búsqueda, control de stock, rutas protegidas del administrador y página 404. Pruebas unitarias con Vitest. Despliegue en Vercel. |
| 3.0 | EP3 | Backend propio con API REST (Express y PostgreSQL en Supabase), versionada en `/api/v1` y documentada con Swagger. Autenticación con JWT, contraseñas cifradas y autorización por rol (Administrador, Vendedor y Cliente) en la API y en el frontend. El frontend deja de usar `localStorage` como base de datos y consume la API mediante axios. Bandeja de mensajes de contacto para el administrador. Despliegue de la API en Render. Se reescriben los requerimientos RF-26 a RF-28 (la capa de datos simulada pasa a ser la API) y se agregan RF-29 a RF-37. Pruebas: 206 en 29 archivos, con 98,02 % de cobertura de líneas. |

## 1. Introducción

Florae es una tienda online dedicada a la venta de plantas, macetas, sustratos y herramientas básicas de jardinería. El proyecto busca digitalizar la experiencia de compra de un vivero, permitiendo a los clientes explorar un catálogo, agregar productos a un carrito de compras y, en etapas posteriores, completar una compra real, mientras un equipo administrador gestiona el catálogo y los usuarios del sistema.

Este documento corresponde a la tercera versión del ERS, elaborada durante la Evaluación Parcial 3 (EP3). En esta etapa se construyó el backend: una API REST que guarda los productos, los usuarios y los mensajes de contacto en una base de datos PostgreSQL, y que protege sus rutas con autenticación JWT y control por rol. El frontend en React, desarrollado en la EP2, se integró con esa API, de modo que ya no depende de datos simulados en el navegador.

## 2. Objetivo del proyecto

Desarrollar una aplicación web de comercio electrónico para un vivero, que permita:

- A los **clientes**, explorar el catálogo, revisar el detalle de cada producto, gestionar un carrito de compras y registrarse.
- A los **vendedores**, consultar el catálogo de productos desde el panel, en modo solo lectura.
- A los **administradores**, gestionar el catálogo completo de productos, los usuarios del sistema y los mensajes de contacto.

## 3. Alcance por evaluación

| Evaluación | Alcance |
|---|---|
| **EP1** (completada) | Frontend estático con HTML5, CSS3 y JavaScript vanilla. Estructura de vistas tienda y administrador, validaciones de formularios, carrito con `localStorage`. Sin backend ni base de datos. |
| **EP2** (completada) | Migración del frontend a React con Vite. Componentes reutilizables con manejo de props y estado. Fuente de datos simulada con CRUD. Diseño responsivo, filtros, sesión simulada y rutas protegidas. Pruebas unitarias con Vitest. Despliegue en Vercel. |
| **EP3** (actual) | API REST con base de datos PostgreSQL: lógica de negocio, CRUD de productos y usuarios, flujo de contacto, documentación Swagger, versionado de rutas (`/api/v1`) y autenticación JWT con roles. Integración del frontend mediante axios, persistencia de la sesión y restricciones por rol en las pantallas. Despliegue de la API en Render. |

## 4. Requerimientos funcionales

### 4.1 Vista tienda (pública)

| ID | Requerimiento |
|---|---|
| RF-01 | El sistema debe mostrar una página de inicio con información general de la tienda y cuatro productos destacados, obtenidos de la API. |
| RF-02 | El sistema debe listar todos los productos disponibles, mostrando imagen, nombre y precio, con un botón para añadirlos al carrito. Mientras la API responde debe mostrar un aviso de carga, y si falla, un mensaje de error. |
| RF-03 | El sistema debe permitir ver el detalle de un producto individual (ruta `/productos/:id`), incluyendo descripción, stock disponible y productos relacionados de la misma categoría. Si el producto no existe, debe mostrar un mensaje claro. |
| RF-04 | El sistema debe permitir agregar productos al carrito de compras desde la portada, el listado y el detalle. En el detalle, el usuario puede elegir la cantidad. |
| RF-05 | El carrito debe persistir mientras el usuario navega y al recargar la página, utilizando almacenamiento local del navegador (`localStorage`), donde solo se guarda el id y la cantidad de cada producto. El nombre, el precio y el stock se piden a la API. El contador del carrito en el encabezado debe actualizarse en todo momento. |
| RF-06 | El usuario debe poder modificar la cantidad de un producto en el carrito (botones + y -) o eliminarlo. Al llegar la cantidad a 0, el producto se elimina. |
| RF-07 | El sistema debe permitir aplicar un cupón de descuento simulado sobre el total del carrito. Los cupones válidos son `FLORAE10` (10 %) y `BIENVENIDO` (5 %), sin distinguir mayúsculas. Un cupón inválido debe mostrar un error y no aplicar descuento. |
| RF-08 | El sistema debe contar con un formulario de registro de usuario, con validaciones de RUN, nombre, apellidos, correo, contraseña y dirección. La comuna debe depender de la región elegida. El registro se envía a la API, que rechaza un correo ya existente. Al registrarse, el usuario inicia sesión automáticamente y su tipo es siempre Cliente. |
| RF-09 | El sistema debe contar con un formulario de inicio de sesión, con validaciones. Las credenciales se verifican en la API, que devuelve un token JWT. Según el tipo de usuario se redirige a la pantalla inicial de su rol: el administrador al panel, el vendedor al listado de productos del panel y el cliente a la tienda. Si las credenciales son incorrectas, debe mostrarse un mensaje. |
| RF-10 | El sistema debe contar con un formulario de contacto, con nombre, correo y comentario obligatorios. El comentario admite hasta 500 caracteres y debe mostrar un contador. El mensaje se guarda en la base de datos mediante la API. Al enviarse correctamente, debe mostrar una confirmación y limpiar el formulario. |
| RF-11 | El sistema debe mostrar una página "Nosotros" con información institucional de la tienda. |
| RF-19 | El listado de productos debe permitir buscar por texto (nombre o descripción corta) y filtrar por categoría, y mostrar cuántos productos coinciden. |
| RF-20 | El sistema debe controlar el stock: el carrito no puede contener más unidades de las disponibles según la API, y un producto sin stock no puede agregarse. |
| RF-21 | El encabezado debe mostrar el nombre del usuario con sesión iniciada y un botón para cerrar sesión. El enlace al panel debe mostrarse solo a administradores y vendedores. |
| RF-24 | El sistema debe mostrar una página de "Página no encontrada" cuando se accede a una ruta inexistente. |
| RF-25 | El botón "Pagar" del carrito debe simular la compra: si hay productos, vacía el carrito y muestra una confirmación; si está vacío, muestra un aviso. (El flujo de pago completo queda pendiente, ver sección 14). |

### 4.2 Vista administrador y vendedor

| ID | Requerimiento |
|---|---|
| RF-12 | El sistema debe mostrar un panel de administración con el total de productos, el total de usuarios y la cantidad de productos con stock crítico. |
| RF-13 | El panel debe mostrar un listado de todos los productos, con su código, nombre, categoría, precio, stock y estado. Un producto está en estado crítico cuando su stock es menor o igual a su stock crítico. El administrador y el vendedor pueden ver este listado. |
| RF-14 | El administrador debe poder crear un nuevo producto, indicando código, nombre, descripción, precio (entero, en pesos chilenos), stock, stock crítico, categoría e imagen, con validación de los campos. |
| RF-15 | El administrador debe poder editar un producto existente (con sus datos precargados) y eliminarlo, previa confirmación. El vendedor solo puede consultar el detalle, sin acciones de edición ni eliminación. |
| RF-16 | El administrador debe poder ver un listado de todos los usuarios registrados, con su RUN, nombre, correo y tipo de usuario. |
| RF-17 | El administrador debe poder crear un nuevo usuario, indicando RUN, nombre, apellidos, correo, contraseña, tipo de usuario, región, comuna y dirección, con validación de los campos y sin permitir correos repetidos. |
| RF-18 | El administrador debe poder editar un usuario existente (la contraseña es opcional al editar) y eliminarlo, previa confirmación. |
| RF-22 | Las rutas del panel (`/admin/*`) deben restringirse por rol. El administrador accede a todas; el vendedor solo al listado de productos (`/admin/productos`) y es redirigido si intenta entrar a otra; el cliente y quien no inició sesión son enviados al inicio de sesión o a la tienda. El menú del panel solo muestra las opciones permitidas para el rol. |
| RF-23 | El administrador no debe poder eliminar la cuenta con la que tiene la sesión iniciada, ni cambiarse a sí mismo el tipo de usuario. La API aplica esta regla, y el frontend la refleja en la interfaz. |
| RF-29 | El administrador debe poder ver la bandeja de mensajes de contacto recibidos, con nombre, correo, comentario y fecha. |

### 4.3 API REST y persistencia

| ID | Requerimiento |
|---|---|
| RF-26 | El sistema debe contar con una API REST que guarde los datos en una base de datos PostgreSQL y ofrezca operaciones de creación, lectura, actualización y eliminación (CRUD) de productos y usuarios. |
| RF-27 | Los datos deben persistir en la base de datos, no en el navegador. En `localStorage` solo se guardan el token JWT, los datos básicos de la sesión y el carrito. |
| RF-28 | Los componentes de React deben leer y modificar los datos a través de servicios (`src/services/`) que llaman a la API con axios, de modo que la interfaz se actualice con los cambios (por ejemplo, un producto eliminado en el panel deja de aparecer en la tienda). Los componentes no deben llamar a axios directamente. |
| RF-30 | La API debe exponer sus rutas bajo un prefijo de versión (`/api/v1`), de modo que futuras versiones no rompan a los clientes existentes. |
| RF-31 | La API debe estar documentada con Swagger, accesible en `/api-docs`, con la descripción de cada endpoint, sus parámetros, sus respuestas y la posibilidad de probarlos con un token mediante el botón **Authorize**. La documentación no debe incluir credenciales reales. |
| RF-32 | La API debe autenticar a los usuarios con credenciales (correo y contraseña) y emitir un token JWT firmado, con vencimiento, que el frontend envía en cada petición como `Authorization: Bearer <token>`. |
| RF-33 | La API debe autorizar cada ruta según el rol del usuario del token: responde 401 si falta el token o es inválido o vencido, y 403 si el rol no tiene permiso. |
| RF-34 | Las contraseñas deben guardarse cifradas (hash con bcrypt) y nunca devolverse en las respuestas de la API. |
| RF-35 | Si la API responde 401 a una petición con sesión activa, el frontend debe cerrar la sesión (borrar el token y los datos de sesión) y redirigir al inicio de sesión. |
| RF-36 | La API debe exponer una ruta de estado (`/health`) que indique si el servidor y la base de datos responden, sin requerir autenticación. |
| RF-37 | La API debe validar los datos de entrada (tipos, largos, rangos y formato de RUN y correo) y responder 400 con la lista de errores cuando no sean válidos, con las mismas reglas que el frontend. |

### 4.4 Roles del sistema

| Rol | Permisos en la API | Qué ve en el frontend |
|---|---|---|
| **Cliente** | Consultar productos y enviar mensajes de contacto. No accede a rutas de administración. | Tienda pública. No ve el panel. |
| **Vendedor** | Consultar productos. No puede crear, modificar ni eliminar productos, ni acceder a usuarios ni mensajes. | Solo el listado de productos del panel, con "Ver detalle". |
| **Administrador** | Acceso total: CRUD de productos y de usuarios, y lectura de mensajes de contacto. | Panel completo: resumen, productos, usuarios y mensajes. |

> Nota sobre la seguridad: la restricción real de acceso está en la API. Las rutas de administración verifican el token y el rol en el servidor, así que una persona que modifique la sesión guardada en su navegador puede ver pantallas que no le corresponden, pero la API le responde 401 o 403 y no le entrega ni modifica datos. Las restricciones del frontend (rutas protegidas y menú filtrado por rol) mejoran la experiencia, pero no sustituyen a las de la API.

## 5. Requerimientos no funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | El frontend debe construirse con React y Vite, organizado en componentes reutilizables, con manejo de propiedades (props) y de estado. |
| RNF-02 | El diseño debe ser consistente en todas las vistas, combinando los estilos propios de Florae (`estilos.css`, `admin.css` y `extras.css`) con Bootstrap, donde Bootstrap aporta la grilla responsiva y los controles de formulario. |
| RNF-03 | El sitio debe ser responsivo, adaptándose a escritorio, tablet y móvil: grilla de productos de 4, 3 y 2 columnas, y menú de navegación colapsable en pantallas pequeñas. |
| RNF-04 | Los formularios deben validar los datos y mostrar mensajes de error claros y específicos junto a cada campo. La lógica de validación debe implementarse como funciones independientes de la interfaz. |
| RNF-05 | El código debe organizarse con separación de responsabilidades: componentes (`components`), páginas (`pages`), estado global (`context`), acceso a la API (`services`), datos estáticos (`data`) y funciones de lógica (`utils`). En el backend: rutas, controladores, middleware, base de datos y utilidades. |
| RNF-06 | Los dos proyectos deben versionarse en repositorios Git públicos con ramas `main`, `develop` y `feature/*`, integración mediante Pull Requests y mensajes de commit descriptivos con prefijos (`feat`, `fix`, `refactor`, `test`, `chore`, `docs`). |
| RNF-07 | El frontend debe contar con pruebas unitarias ejecutadas con Vitest y React Testing Library, con un mínimo de diez pruebas y al menos una de cada tipo: renderizado, renderizado condicional, props, estado y eventos. |
| RNF-08 | La lógica de negocio (validaciones, carrito, filtros, roles y servicios de la API) debe estar cubierta con pruebas, y el proyecto debe mantener una cobertura de líneas superior al 90 %. |
| RNF-09 | La aplicación debe estar desplegada en internet: el frontend en Vercel, con redirección de rutas hacia `index.html` para que la navegación funcione al recargar, y la API en Render. |
| RNF-10 | Los formularios y controles deben ser accesibles de forma básica: etiquetas asociadas a cada campo, mensajes de error anunciados (`role="alert"`), campos marcados con `aria-invalid` cuando tienen error y navegación identificada con `aria-label`. |
| RNF-11 | El backend debe construirse con Node.js y Express, usando módulos ES, y conectarse a PostgreSQL mediante un pool de conexiones con SSL. |
| RNF-12 | La configuración sensible (cadena de conexión, clave de firma del JWT y origen permitido) debe leerse de variables de entorno, nunca escribirse en el código ni subirse al repositorio. |
| RNF-13 | La API debe permitir peticiones solo desde el origen del frontend (CORS con un único origen configurable). |
| RNF-14 | El token JWT debe firmarse con HS256, incluir el id, el correo y el tipo de usuario, y vencer a las 2 horas por defecto (configurable). Un token vencido debe producir un mensaje específico. |
| RNF-15 | Las respuestas de la API deben usar JSON con claves en camelCase, identificadores numéricos y mensajes de error en español. |
| RNF-16 | Las respuestas de la API deben usar códigos HTTP coherentes: 200 (consulta o actualización correcta), 201 (recurso creado), 400 (datos inválidos), 401 (sin autenticar o credenciales incorrectas), 403 (sin permisos), 404 (no encontrado), 409 (conflicto por un dato único repetido, como un correo, un RUN o un código de producto) y 500 (error interno), sin exponer detalles técnicos al cliente. |

## 6. Reglas de negocio y de validación

Las mismas reglas se aplican en el frontend (para dar un aviso inmediato) y en la API (que es la que garantiza los datos).

| Regla | Detalle |
|---|---|
| RUN | Entre 7 y 9 caracteres, sin puntos ni guion, solo números y una K opcional al final. El dígito verificador se valida con el algoritmo módulo 11. Único entre los usuarios. |
| Correo | Formato válido, máximo 100 caracteres y solo dominios `duoc.cl`, `profesor.duoc.cl` o `gmail.com`. Único entre los usuarios (sin distinguir mayúsculas), garantizado por un índice en la base de datos. |
| Contraseña | Entre 4 y 10 caracteres. Se confirma al registrarse. Se guarda cifrada. |
| Nombre y apellidos | Obligatorios. Nombre hasta 50 caracteres y apellidos hasta 100. |
| Dirección | Obligatoria, hasta 300 caracteres. La comuna debe pertenecer a la región elegida. |
| Tipo de usuario | `Administrador`, `Vendedor` o `Cliente`. El registro público siempre crea un Cliente. |
| Comentario de contacto | Obligatorio, hasta 500 caracteres. Nombre y correo, hasta 100 caracteres. |
| Código de producto | Entre 3 y 50 caracteres. Único. |
| Nombre de producto | Obligatorio, hasta 100 caracteres. |
| Descripción | Opcional, hasta 500 caracteres. La descripción corta admite hasta 100; si no se envía, se toman los primeros 80 caracteres de la descripción. |
| Categoría | `interior`, `exterior`, `macetas`, `sustratos` o `herramientas`. |
| Precio | Número **entero** mayor o igual a 0, en pesos chilenos. |
| Stock y stock crítico | Enteros mayores o iguales a 0. El stock crítico es opcional. |
| Cupones | `FLORAE10` descuenta 10 % y `BIENVENIDO` descuenta 5 % sobre el subtotal. |
| Tope de stock | La cantidad en el carrito nunca supera el stock del producto. |
| Stock crítico | Un producto se considera crítico cuando `stock <= stockCritico`. |
| Cuenta propia | Un administrador no puede eliminar su propia cuenta ni cambiar su propio tipo. |
| Datos únicos | Un correo, un RUN o un código de producto ya registrados se rechazan con un mensaje claro (por ejemplo, "Ya existe un producto con ese código"). |

## 7. Herramientas y tecnologías

| Categoría | Herramienta |
|---|---|
| Framework del frontend | React con Vite |
| Navegación | React Router 6 |
| Peticiones HTTP | axios, con interceptores para el token y el manejo del 401 |
| Estilos | CSS propio (`estilos.css`, `admin.css`, `extras.css`) y Bootstrap 5 |
| Estado global | Context API de React (carrito con `useReducer` y sesión) |
| Persistencia en el navegador | `localStorage` (token JWT, sesión y carrito) |
| Servidor | Node.js 20 o superior y Express 5 |
| Base de datos | PostgreSQL en Supabase, con el paquete `pg` |
| Autenticación | `jsonwebtoken` (JWT) y `bcryptjs` (cifrado de contraseñas) |
| Documentación de la API | `swagger-autogen` y `swagger-ui-express` |
| Pruebas | Vitest, jsdom, React Testing Library, user-event y jest-dom |
| Cobertura | `@vitest/coverage-v8` |
| Control de versiones | Git y GitHub (repositorios públicos: `plant-ecommerce-r` y `plant-ecommerce-back`) |
| Despliegue | Vercel (frontend) y Render (API) |
| Pruebas manuales de la API | Swagger y Postman |
| Diseño de referencia | Figma Make (prototipo visual, no utilizado como código) |

## 8. Arquitectura

La aplicación tiene tres piezas: el frontend en el navegador, la API y la base de datos.

```
Navegador (React, Vercel)  ──HTTPS + JWT──▶  API REST (Express, Render)  ──SQL──▶  PostgreSQL (Supabase)
```

### 8.1 Frontend

```
src/
├── components/   Header, Footer, layouts, RequiereRol, ProductCard, ProductList, CartItem, CampoFormulario
├── context/      CartContext (carrito) y AuthContext (sesión)
├── hooks/        useCargar (carga de datos con estados de carga y error)
├── services/     api.js (axios, JWT) y un servicio por recurso
├── data/         categorias.js y regiones.js
├── pages/        Vistas de la tienda y pages/admin (vistas del panel)
├── styles/       estilos.css, admin.css, extras.css
├── utils/        validaciones.js, roles.js, carritoReducer.js, filtros.js, formato.js
└── __tests__/    Pruebas unitarias
```

### 8.2 Backend

```
src/
├── server.js        Arranque del servidor
├── app.js           Express, CORS, rutas versionadas (/api/v1), Swagger y /health
├── routes/          Rutas y su documentación Swagger (auth, products, contact, users)
├── controllers/     Lógica de negocio de cada recurso
├── middleware/      verificarToken (JWT) y requerirRol (autorización)
├── db/              pool.js (conexión), schema.sql (tablas) y seed.js (datos iniciales)
└── utils/           Validaciones compartidas (RUN y correo)
swagger.js           Generador de la documentación
swagger-output.json  Documentación generada (versionada)
```

### 8.3 Decisiones de diseño principales

- **Lógica separada de la interfaz.** Las validaciones, el carrito, los filtros y las reglas de rol son funciones puras en `utils`, por lo que se prueban sin renderizar componentes.
- **El acceso a la API está aislado en servicios.** Los componentes llaman a funciones como `obtenerProductos()`, nunca a axios. Así el contrato con la API vive en un solo lugar, y las pruebas de páginas reemplazan los servicios sin necesitar el backend.
- **Un cliente axios único.** `api.js` fija la URL base (`VITE_API_URL` más `/api/v1`), agrega el token a cada petición y cierra la sesión cuando la API responde 401.
- **Estado global solo cuando hace falta.** El carrito y la sesión viven en contextos porque varios componentes dependen de ellos (por ejemplo, el contador del encabezado). El resto del estado es local a cada página.
- **El carrito guarda solo referencias.** Almacena el id y la cantidad, y obtiene nombre, precio y stock de la API, para no mostrar datos desactualizados. Los productos que ya no existen se descartan.
- **La seguridad vive en la API.** El frontend filtra lo que se muestra según el rol, pero cada ruta protegida verifica el token y el rol en el servidor.
- **Un solo origen permitido.** La API acepta peticiones únicamente desde el dominio del frontend publicado.
- **Rutas versionadas.** Todo lo funcional está bajo `/api/v1`; `/health` y `/api-docs` quedan fuera del versionado.
- **Componentes reutilizables.** `CampoFormulario` unifica etiqueta, campo y mensaje de error en todos los formularios; `ProductCard` y `ProductList` se usan en la portada, el catálogo y los productos relacionados; y un mismo formulario sirve para crear y editar productos y usuarios.

## 9. Modelo de datos

### 9.1 Base de datos (PostgreSQL)

**Tabla `users`**

| Columna | Tipo | Observación |
|---|---|---|
| `id` | BIGINT | Clave primaria, generada automáticamente |
| `run` | VARCHAR(9) | Único |
| `nombre` | VARCHAR(50) | Obligatorio |
| `apellidos` | VARCHAR(100) | Obligatorio |
| `correo` | VARCHAR(100) | Obligatorio, único sin distinguir mayúsculas (índice sobre `lower(correo)`) |
| `password_hash` | VARCHAR(255) | Contraseña cifrada con bcrypt |
| `tipo` | VARCHAR(20) | `Administrador`, `Vendedor` o `Cliente` (restricción CHECK; por defecto `Cliente`) |
| `fecha_nacimiento` | DATE | Opcional |
| `region`, `comuna` | VARCHAR(100) | Obligatorios |
| `direccion` | VARCHAR(300) | Obligatoria |
| `created_at` | TIMESTAMPTZ | Fecha de creación |

**Tabla `products`**

| Columna | Tipo | Observación |
|---|---|---|
| `id` | BIGINT | Clave primaria, generada automáticamente |
| `codigo` | VARCHAR(50) | Único, mínimo 3 caracteres |
| `nombre` | VARCHAR(100) | Obligatorio |
| `descripcion_corta` | VARCHAR(100) | Opcional |
| `descripcion` | VARCHAR(500) | Opcional |
| `categoria` | VARCHAR(20) | `interior`, `exterior`, `macetas`, `sustratos` o `herramientas` (restricción CHECK) |
| `precio` | INTEGER | Mayor o igual a 0 (pesos chilenos) |
| `stock` | INTEGER | Mayor o igual a 0 |
| `stock_critico` | INTEGER | Opcional, mayor o igual a 0 |
| `imagen` | TEXT | Ruta de la imagen |
| `created_at` | TIMESTAMPTZ | Fecha de creación |

**Tabla `contact_messages`**

| Columna | Tipo | Observación |
|---|---|---|
| `id` | BIGINT | Clave primaria, generada automáticamente |
| `nombre` | VARCHAR(100) | Obligatorio |
| `correo` | VARCHAR(100) | Obligatorio |
| `comentario` | VARCHAR(500) | Obligatorio |
| `created_at` | TIMESTAMPTZ | Fecha de recepción |

Las tablas no tienen relaciones entre sí, porque en esta etapa no existen entidades que las vinculen (las órdenes y los pedidos quedan para una etapa posterior).

### 9.2 Formato de las respuestas de la API

La API responde en JSON con claves en camelCase y con `id` numérico. Por ejemplo, un producto se entrega como `{ id, codigo, nombre, descripcionCorta, descripcion, categoria, precio, stock, stockCritico, imagen }`, y un usuario como `{ id, nombre, correo, tipo, ... }`, sin la contraseña ni su hash.

### 9.3 Datos que guarda el navegador

| Clave de `localStorage` | Contenido |
|---|---|
| `florae_token` | Token JWT de la sesión |
| `florae_sesion` | `id`, `nombre`, `correo` y `tipo` del usuario (nunca la contraseña) |
| `florae_carrito` | Lista de `{ id, cantidad }` y el código del cupón aplicado |

## 10. API REST

La API tiene el prefijo `/api/v1`. Su documentación interactiva está en `/api-docs`.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/register` | Público | Registra un cliente y devuelve el token y el usuario |
| POST | `/auth/login` | Público | Valida las credenciales y devuelve el token y el usuario |
| GET | `/auth/me` | Autenticado | Datos del usuario del token |
| GET | `/products` | Público | Lista productos (filtro opcional `?categoria=`) |
| GET | `/products/:id` | Público | Detalle de un producto |
| POST | `/products` | Administrador | Crea un producto |
| PUT | `/products/:id` | Administrador | Actualiza un producto |
| DELETE | `/products/:id` | Administrador | Elimina un producto |
| POST | `/contact` | Público | Envía un mensaje de contacto |
| GET | `/contact` y `/contact/:id` | Administrador | Lee los mensajes recibidos |
| GET | `/users` y `/users/:id` | Administrador | Lista y detalle de usuarios |
| POST | `/users` | Administrador | Crea un usuario con cualquier tipo |
| PUT | `/users/:id` | Administrador | Actualiza un usuario (contraseña opcional) |
| DELETE | `/users/:id` | Administrador | Elimina un usuario (no la cuenta propia) |

Fuera del versionado: `GET /health` (estado del servidor y de la base de datos) y `GET /api-docs` (documentación).

## 11. Propuesta de diseño

### 11.1 Identidad de marca

- **Nombre:** Florae
- **Estilo:** cálido, natural, editorial. Combina tipografía serif para títulos con sans-serif para texto de cuerpo.

### 11.2 Paleta de colores

| Color | Uso | Código |
|---|---|---|
| Crema | Fondo principal | `#F5F1E8` |
| Verde oscuro | Textos destacados, botones principales, header/footer | `#33402A` |
| Terracota | Acentos, enlaces destacados | `#C1633D` |
| Blanco | Tarjetas, formularios | `#FFFFFF` |

### 11.3 Tipografía

- Títulos: fuente serif (Lora, con Georgia como respaldo).
- Texto de cuerpo: fuente sans-serif (Inter, con Segoe UI como respaldo).

> Nota: la integración de Google Fonts para cargar las tipografías reales sigue pendiente; actualmente se utilizan las fuentes de respaldo del sistema.

### 11.4 Diseño responsivo

Se combinan Bootstrap y CSS propio. La grilla de productos usa las clases de columnas de Bootstrap (2 columnas en móvil, 3 en tablet y 4 en escritorio). El menú de navegación se colapsa en pantallas pequeñas y se abre con un botón. Los campos de búsqueda se apilan en móvil y se ubican en una fila en pantallas medianas.

## 12. Estructura de páginas (sitemap)

```
Tienda (pública)
├── Home                          /
├── Productos                     /productos
│   └── Detalle de producto       /productos/:id
├── Registro                      /registro
├── Login                         /login
├── Nosotros                      /nosotros
├── Contacto                      /contacto
├── Carrito                       /carrito
└── Página no encontrada          cualquier otra ruta

Panel (requiere sesión; el acceso depende del rol)
├── Inicio (resumen)              /admin                      Administrador
├── Productos                     /admin/productos            Administrador y Vendedor (el vendedor solo lee)
│   └── Nuevo / Editar producto   /admin/productos/nuevo  y  /admin/productos/:id/editar    Administrador
├── Usuarios                      /admin/usuarios             Administrador
│   └── Nuevo / Editar usuario    /admin/usuarios/nuevo  y  /admin/usuarios/:id/editar       Administrador
└── Mensajes de contacto          /admin/mensajes             Administrador
```

## 13. Propuesta personalizada de la EP3

Además de cumplir los requisitos de la evaluación, se decidió incorporar las siguientes mejoras:

| Mejora | Motivo |
|---|---|
| Rol Vendedor de solo lectura en la API y en el panel (RF-13, RF-15 y RF-22) | Da un uso real al tercer rol: el vendedor consulta el catálogo sin poder modificarlo |
| Registro que siempre crea un Cliente (RF-08) | Nadie puede crearse como administrador desde un formulario público |
| Bandeja de mensajes de contacto para el administrador (RF-29) | Cierra el flujo del formulario: el mensaje se guarda y alguien puede leerlo |
| Cuenta propia protegida en la API (RF-23) | El administrador no puede eliminarse ni cambiarse el rol, y quedarse sin acceso |
| El carrito guarda solo id y cantidad (RF-05) | Evita mostrar precios o stock desactualizados, porque esos datos vienen siempre de la API |
| Ruta de estado `/health` (RF-36) | Permite comprobar el servidor y la base de datos, y la usa Render para verificar el despliegue |
| Swagger sin host fijo ni credenciales reales (RF-31) | La documentación funciona igual en local y publicada, y no expone datos de acceso |
| Mensaje específico para token vencido (RNF-14) | El usuario sabe que debe iniciar sesión de nuevo y el frontend cierra la sesión (RF-35) |
| Validaciones idénticas en el frontend y en la API (RF-37) | El frontend avisa de inmediato y la API garantiza los datos aunque alguien la llame directamente |
| Pruebas de la capa de servicios (RNF-08) | La integración con la API quedó cubierta al 100 %, no solo la interfaz |

## 14. Estado actual del desarrollo (EP3)

**Backend**
- [x] API REST con Express y PostgreSQL (Supabase), con esquema y datos iniciales
- [x] CRUD de productos y de usuarios, flujo de contacto y registro e inicio de sesión
- [x] Autenticación con JWT, contraseñas cifradas y autorización por rol
- [x] Validaciones de entrada con las mismas reglas que el frontend
- [x] Documentación con Swagger (`/api-docs`)
- [x] Versionado de rutas (`/api/v1`)
- [x] API desplegada en Render, conectada a Supabase

**Frontend**
- [x] Cliente axios con token Bearer y cierre de sesión ante un 401
- [x] Servicios por recurso y estados de carga y de error en todas las pantallas
- [x] Sesión persistente al recargar la página
- [x] Restricciones por rol en las pantallas y en el menú del panel
- [x] Gestión de productos, de usuarios y bandeja de mensajes conectadas a la API
- [x] Pruebas unitarias con Vitest: 206 pruebas en 29 archivos
- [x] Cobertura: 97,04 % de sentencias, 93,23 % de ramas, 97,20 % de funciones y 98,02 % de líneas (ver `docs/COBERTURA_TESTING.md`)
- [x] Aplicación desplegada en Vercel, integrada con la API publicada

**Entregables**
- [ ] Colección de Postman con los endpoints de la API
- [ ] Informe grupal de la evaluación

**Pendientes funcionales**
- [ ] Flujo de compra completo: checkout, compra exitosa y pago con error
- [ ] Vistas de categorías y ofertas
- [ ] Órdenes, boletas y reportes en el panel, y la vista de órdenes del rol Vendedor
- [ ] Integración de tipografías Google Fonts
- [ ] Prueba del cierre de sesión desde la interfaz (único hueco funcional detectado en la cobertura)
- [ ] Pruebas automatizadas del backend

## 15. Pendientes y próximas etapas

- Implementar el checkout con dirección de entrega, y las vistas de compra exitosa y de pago con error.
- Agregar las vistas de categorías, ofertas y la gestión de órdenes en el panel, con las tablas y endpoints que eso requiere.
- Renovar el token JWT antes de que venza (hoy, al vencer, el usuario debe iniciar sesión de nuevo).
- Agregar pruebas automatizadas del backend (endpoints, roles y validaciones) y pruebas de extremo a extremo del conjunto.
- Cargar las tipografías reales con Google Fonts.
- Cubrir con pruebas el cierre de sesión desde la interfaz y los temporizadores (ver el documento de cobertura).
- Limitar los intentos de inicio de sesión y endurecer la política de contraseñas, que hoy admite de 4 a 10 caracteres.

---

*Este documento corresponde a la versión 3.0 (EP3) y se actualizará de forma incremental durante el desarrollo del proyecto.*