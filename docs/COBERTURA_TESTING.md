# Documento de cobertura de testing - Florae React

- **Asignatura:** DSY1104 Desarrollo Fullstack II, Duoc UC
- **Evaluación:** Parcial 3 - Integración del frontend con el backend (continúa las pruebas de la Parcial 2)
- **Autora:** Daniela Cuevas
- **Repositorio:** https://github.com/danielacuevasd/plant-ecommerce-r
- **Sitio publicado:** https://plant-ecommerce-r.vercel.app/
- **API publicada:** https://plant-ecommerce-back.onrender.com/

---

## 1. Introducción y objetivo

Este documento describe el proceso de pruebas unitarias del frontend de Florae, la tienda online de plantas. Su objetivo es validar el alcance de los elementos cubiertos por las pruebas: qué se probó, con qué herramientas, cómo se probó y qué quedó fuera, con el análisis de cada caso.

En la Evaluación Parcial 3 el frontend dejó de usar datos simulados en `localStorage` y pasó a consumir una API REST propia con autenticación JWT y roles. Por eso las pruebas se actualizaron en tres frentes: los componentes ahora usan servicios que se reemplazan con mocks, se agregaron pruebas de la capa de servicios (la integración con la API) y se agregaron pruebas de las restricciones por rol.

Resultado general de la última ejecución:

| Indicador | Resultado |
|---|---|
| Archivos de prueba | 29 (todos pasan) |
| Pruebas unitarias | 206 (todas pasan) |
| Cobertura de sentencias | 97,04 % |
| Cobertura de ramas | 93,23 % |
| Cobertura de funciones | 97,20 % |
| Cobertura de líneas | 98,02 % |

La evaluación exige como mínimo diez pruebas y al menos una de cada tipo (renderizado, renderizado condicional, props, estado y eventos). El proyecto supera ese mínimo: tiene 206 pruebas, con varios ejemplos de cada tipo (sección 5).

## 2. Entorno y herramientas

| Herramienta | Uso |
|---|---|
| Vitest (v5.0.3) | Ejecutor de pruebas, integrado con Vite |
| jsdom | Simula un navegador, para renderizar componentes sin abrir uno |
| React Testing Library | Renderiza componentes y los consulta como lo haría un usuario (por rol, etiqueta y texto) |
| @testing-library/user-event | Simula escritura, clics y selección de opciones |
| @testing-library/jest-dom | Comprobaciones específicas del DOM, como `toBeInTheDocument()` y `toBeDisabled()` |
| @vitest/coverage-v8 | Genera el reporte de cobertura con el motor V8 |

### 2.1 Configuración (`vite.config.js`)

```js
test: {
  environment: "jsdom",
  globals: true,
  setupFiles: "./src/setupTests.js",
  css: false,
  coverage: {
    provider: "v8",
    reporter: ["text", "html"],
    include: ["src/**/*.{js,jsx}"],
    exclude: ["src/main.jsx", "src/setupTests.js", "src/__tests__/**"]
  }
}
```

- `environment: "jsdom"`: las pruebas de componentes necesitan un DOM.
- `globals: true`: permite usar `describe`, `it` y `expect` sin importarlos en cada archivo.
- `css: false`: no procesa estilos durante las pruebas, lo que las hace más rápidas (consecuencia en la sección 9).
- La cobertura mide solo el código de la aplicación. Se excluyen el punto de entrada (`main.jsx`), el archivo de configuración de pruebas y las propias pruebas.

### 2.2 Archivo de preparación (`src/setupTests.js`)

Se ejecuta antes de cada prueba y hace tres cosas:
- Registra las comprobaciones de `jest-dom`.
- Reemplaza `productosService` por un mock global. Por defecto ninguna prueba llama a la API real: el catálogo llega vacío, y cada prueba define el suyo cuando lo necesita.
- Limpia `localStorage` antes de cada prueba y desmonta los componentes después, para que ninguna prueba dependa del estado que dejó otra.

### 2.3 Ayudante de renderizado (`src/__tests__/utils.jsx`)

La función `renderConProveedores` renderiza un componente dentro de un `MemoryRouter` y de los proveedores de contexto reales (`AuthProvider` y `CartProvider`), igual que en la aplicación. Permite probar componentes que usan rutas, sesión o carrito, y arrancar en cualquier ruta (por ejemplo `/productos/1`).

### 2.4 Datos de prueba

`productosPrueba.js` y `usuariosPrueba.js` (en `src/__tests__/`) contienen productos y usuarios con la misma forma que devuelve la API (`id` numérico, `precio` entero en pesos chilenos, claves en camelCase). Las pruebas los entregan como respuesta de los servicios simulados.

### 2.5 Comandos

```bash
npm test           # ejecuta todas las pruebas una vez
npm run test:watch # modo observador, vuelve a ejecutar al guardar
npm run coverage   # pruebas más reporte de cobertura (carpeta coverage/)
```

## 3. Estrategia de pruebas

Las pruebas se organizan en tres capas:

| Capa | Archivos | Pruebas | Qué verifica |
|---|---|---|---|
| Lógica pura | 6 | 57 | Funciones sin interfaz: validaciones, reducer del carrito, filtros, formato de precios, regiones y reglas de roles |
| Servicios (integración con la API) | 2 | 29 | Cliente axios, interceptores, token JWT y un servicio por recurso |
| Componentes y páginas | 21 | 120 | Lo que ve y hace el usuario: renderizado, formularios, navegación, carrito, panel de administración y restricciones por rol |

**Criterio de diseño.** La lógica se separó de la interfaz a propósito. Por ejemplo, el carrito se implementa como una función pura (`carritoReducer`) que no lee `localStorage` ni llama a la API, y por eso se prueba sin renderizar nada ni usar mocks. Las páginas solo conectan esa lógica con la interfaz.

**Aislamiento de la API.** Los componentes nunca llaman a axios directamente: usan los servicios de `src/services/`. Gracias a eso, las pruebas de páginas reemplazan los servicios con `vi.mock` y no necesitan el backend encendido. La capa de servicios se prueba por separado, espiando los métodos de axios para comprobar a qué ruta se llama, con qué verbo y con qué datos.

**Pruebas primero en la lógica pura.** Para las validaciones, el reducer del carrito, los filtros, el formato de precios y las regiones, cada pieza se desarrolló con el ciclo rojo-verde: primero un commit `test:` con pruebas que fallan, y después un commit `feat:` con la implementación. El historial de commits del repositorio lo evidencia.

**Pruebas junto al componente en la interfaz.** Para los componentes se escribió primero el componente, se comprobó en el navegador y a continuación se escribieron sus pruebas en el mismo paso, porque probar un componente que aún no existe obliga a adivinar su estructura.

**Pruebas de la capa de servicios.** Se escribieron después de la integración con el backend, a partir del primer reporte de cobertura de la EP3, que mostró esa capa casi sin cubrir (sección 8).

## 4. Inventario de pruebas

### 4.1 Lógica pura (57 pruebas)

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `validaciones.test.js` | 31 | RUN (módulo 11), correo y dominios permitidos, contraseña, login, registro, contacto, producto (precio entero) y usuario del administrador |
| `carritoReducer.test.js` | 10 | Agregar, cambiar cantidad, eliminar, cupón, vaciar, tope de stock y cálculo de totales |
| `filtros.test.js` | 7 | Filtro por texto, por categoría y combinados |
| `formato.test.js` | 4 | Formato de precios en pesos chilenos |
| `regiones.test.js` | 3 | Comunas por región |
| `roles.test.js` | 2 | Quién puede entrar al panel y pantalla inicial de cada rol |

### 4.2 Servicios (29 pruebas)

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `api.test.js` | 11 | Guardado y borrado del token, URL base versionada (`/api/v1`), envío del token como Bearer, cierre de sesión y redirección ante un 401, y textos de error para el usuario |
| `servicios.test.js` | 18 | `authService` (login, registro, cierre de sesión y perfil), `productosService` (CRUD, filtro por categoría, producto inexistente y stock crítico), `contactoService` y `usuariosService` (rutas, verbos y datos enviados) |

### 4.3 Componentes y páginas (120 pruebas)

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `Carrito.test.jsx` | 12 | Carrito vacío, totales, cantidades, eliminar, cupones, botón Pagar y productos que cambian en la API |
| `RestriccionesPorRol.test.jsx` | 11 | Qué pantallas ve y cuáles se le niegan al administrador, al vendedor, al cliente y a quien no inició sesión |
| `AdminUsuarioForm.test.jsx` | 8 | Alta y edición de usuarios, comunas por región, correos duplicados y errores de la API |
| `DetalleProducto.test.jsx` | 8 | Datos de la ruta, producto inexistente, relacionados, cantidad y tope de stock |
| `AdminProductoForm.test.jsx` | 7 | Alta y edición de productos, validación y producto inexistente |
| `AdminProductos.test.jsx` | 7 | Listado, carga, error de la API, eliminación con confirmación y lista vacía |
| `AdminUsuarios.test.jsx` | 7 | Listado, eliminación con confirmación y cuenta propia protegida |
| `Contacto.test.jsx` | 6 | Contador de caracteres, campos obligatorios, dominio del correo y confirmación |
| `Productos.test.jsx` | 6 | Catálogo, búsqueda, filtro por categoría y agregar al carrito |
| `Registro.test.jsx` | 6 | Validación, comunas por región, correo duplicado y alta con inicio de sesión |
| `AdminLayout.test.jsx` | 5 | Acceso al panel según sesión y rol, menú filtrado y totales del inicio |
| `CartItem.test.jsx` | 5 | Props, botones de cantidad, tope de stock y eliminar |
| `Home.test.jsx` | 5 | Portada, destacados y agregar al carrito |
| `Login.test.jsx` | 5 | Validación, credenciales incorrectas, sesión y redirección por rol |
| `AdminMensajes.test.jsx` | 4 | Bandeja de mensajes de contacto, estado de carga, error y lista vacía |
| `CampoFormulario.test.jsx` | 4 | Etiqueta, error condicional, eventos y modo select |
| `Header.test.jsx` | 4 | Contador del carrito, acceso al panel según rol y menú responsivo |
| `ProductCard.test.jsx` | 4 | Props, clic, cambio de estado del botón y producto sin stock |
| `App.test.jsx` | 2 | Ruta inicial y página 404 |
| `Nosotros.test.jsx` | 2 | Contenido y ruta |
| `ProductList.test.jsx` | 2 | Una tarjeta por producto y lista vacía |

## 5. Pruebas por tipo (requisito de la evaluación)

La evaluación pide una prueba de cada tipo como mínimo. Ejemplos reales del proyecto:

| Tipo | Ejemplo (archivo > prueba) | Qué comprueba |
|---|---|---|
| Renderizado correcto | `ProductList` > renderiza una tarjeta por cada producto del conjunto de datos | Una tarjeta por cada producto recibido |
| Renderizado correcto | `Productos` > muestra el catálogo completo al inicio | Los 8 productos que entrega el servicio simulado |
| Renderizado condicional | `CampoFormulario` > muestra el error solo cuando se recibe por props | El mensaje de error aparece solo si hay error |
| Renderizado condicional | `Login` > no muestra errores hasta que se envía el formulario | Sin errores al inicio, con errores al enviar vacío |
| Renderizado condicional | `AdminProductos` > el administrador ve Editar y Eliminar; el vendedor, solo Ver detalle | La interfaz cambia según el rol de la sesión |
| Renderizado condicional | `AdminUsuarios` > no permite eliminar la cuenta con la que se inició sesión | Botón deshabilitado solo en la cuenta propia |
| Props | `ProductCard` > muestra nombre, precio e imagen recibidos por props | El componente usa los datos que recibe |
| Props | `CartItem` > muestra nombre, precio, cantidad y subtotal recibidos por props | Idem para el carrito |
| Estado | `Contacto` > el contador de caracteres cambia mientras se escribe | El estado del formulario cambia al escribir |
| Estado | `Registro` > las comunas dependen de la región seleccionada | Un cambio de estado actualiza otro campo |
| Estado | `ProductCard` > cambia el texto del botón a Agregado después del clic | Estado interno del componente |
| Eventos | `ProductCard` > llama a onAgregar con el id del producto al hacer clic | Un clic ejecuta la función con el argumento correcto |
| Eventos | `CartItem` > el botón + pide aumentar la cantidad en uno | Un clic llama a `onCambiar(id, cantidad + 1)` |
| Eventos | `Carrito` > los botones + y - cambian la cantidad y el total | Clics que cambian el estado y el total mostrado |

Las 206 pruebas incluyen además pruebas de flujo completo (por ejemplo, un registro válido que llama a la API, inicia sesión y redirige a la tienda) y pruebas de la integración con la API (sección 4.2).

## 6. Uso de mocks

Un mock reemplaza una dependencia del navegador o una función del código con un sustituto controlado, para probar un comportamiento de forma aislada y repetible.

| Técnica | Dónde se usa | Para qué |
|---|---|---|
| `vi.mock` de los servicios | Todas las pruebas de páginas que usan datos de la API | Reemplaza `productosService`, `usuariosService`, `contactoService` y `authService` por funciones simuladas que devuelven datos de prueba, sin necesitar el backend |
| Mock global de `productosService` | `setupTests.js` | Ninguna prueba llama a la API real por accidente: el catálogo llega vacío salvo que la prueba indique otra cosa |
| `vi.unmock` | `servicios.test.js` | Las pruebas de la capa de servicios necesitan el `productosService` real, así que se quita el mock global solo en ese archivo |
| `vi.spyOn(api, "get" / "post" / "put" / "delete")` | `servicios.test.js` | Observa y controla las llamadas de axios para comprobar la ruta, el verbo y los datos enviados, sin hacer peticiones reales |
| Adaptador de axios reemplazado | `api.test.js` | Las peticiones pasan por los interceptores reales (token Bearer y manejo del 401) y responden lo que indique cada prueba |
| Reemplazo de `window.location` | `api.test.js` | Permite comprobar la redirección a `/login` ante un 401, que en jsdom no se puede navegar |
| `vi.fn()` | `ProductCard`, `CartItem` | Reemplaza las funciones que recibe el componente por props (`onAgregar`, `onCambiar`, `onEliminar`) y permite comprobar que se llamaron y con qué argumentos |
| `vi.spyOn(window, "confirm")` | `AdminProductos`, `AdminUsuarios` | El navegador real pregunta al usuario antes de eliminar, pero en las pruebas no hay nadie que responda. El mock simula la respuesta (aceptar o cancelar) y permite comprobar el texto del mensaje |
| Sesión y carrito simulados en `localStorage` | `Header`, `Carrito`, `AdminLayout`, `AdminProductos`, `AdminUsuarios`, `RestriccionesPorRol` | Se prepara el estado de partida escribiendo en `localStorage` antes de renderizar (por ejemplo una sesión de Administrador, Vendedor o Cliente), en vez de repetir el flujo de inicio de sesión |
| `MemoryRouter` | Todas las pruebas con rutas | Simula la navegación sin un navegador real, y permite iniciar en cualquier ruta |

Después de cada prueba que usa `vi.spyOn`, se llama a `vi.restoreAllMocks()` en `afterEach`, para que un mock no afecte a la prueba siguiente.

## 7. Resultados y análisis de cobertura

### 7.1 Resultado por carpeta

| Carpeta | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|
| **Todo el proyecto** | **97,04 %** | **93,23 %** | **97,20 %** | **98,02 %** |
| `src` | 100 % | 100 % | 100 % | 100 % |
| `src/components` | 91,11 % | 96,77 % | 90,47 % | 94,87 % |
| `src/context` | 91,35 % | 88,46 % | 96,15 % | 93,05 % |
| `src/data` | 100 % | 100 % | 100 % | 100 % |
| `src/hooks` | 100 % | 75 % | 100 % | 100 % |
| `src/pages` | 98,47 % | 97,36 % | 94,44 % | 98,37 % |
| `src/pages/admin` | 98,41 % | 95,61 % | 100 % | 100 % |
| `src/services` | 100 % | 95,45 % | 100 % | 100 % |
| `src/utils` | 98,07 % | 88,70 % | 100 % | 98,87 % |

### 7.2 Resultado por archivo

| Archivo | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|
| `App.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AdminLayout.jsx` | 100 % | 100 % | 100 % | 100 % |
| `CampoFormulario.jsx` | 100 % | 100 % | 100 % | 100 % |
| `CartItem.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Footer.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Header.jsx` | 75 % | 100 % | 66,66 % | 75 % |
| `ProductCard.jsx` | 91,66 % | 100 % | 80 % | 100 % |
| `ProductList.jsx` | 100 % | 100 % | 100 % | 100 % |
| `RequiereRol.jsx` | 83,33 % | 75 % | 100 % | 100 % |
| `StoreLayout.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AuthContext.jsx` | 82,14 % | 83,33 % | 87,5 % | 85,18 % |
| `CartContext.jsx` | 96,22 % | 90 % | 100 % | 97,77 % |
| `categorias.js` | 100 % | 100 % | 100 % | 100 % |
| `regiones.js` | 100 % | 100 % | 100 % | 100 % |
| `useCargar.js` | 100 % | 75 % | 100 % | 100 % |
| `Carrito.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Contacto.jsx` | 100 % | 100 % | 100 % | 100 % |
| `DetalleProducto.jsx` | 96,29 % | 85,71 % | 85,71 % | 95,83 % |
| `Home.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Login.jsx` | 100 % | 100 % | 100 % | 100 % |
| `NoEncontrado.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Nosotros.jsx` | 100 % | 100 % | 100 % | 100 % |
| `Productos.jsx` | 92,3 % | 100 % | 87,5 % | 91,66 % |
| `Registro.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AdminInicio.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AdminMensajes.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AdminProductoForm.jsx` | 97,43 % | 88,23 % | 100 % | 100 % |
| `AdminProductos.jsx` | 100 % | 100 % | 100 % | 100 % |
| `AdminUsuarioForm.jsx` | 97,56 % | 96,66 % | 100 % | 100 % |
| `AdminUsuarios.jsx` | 100 % | 100 % | 100 % | 100 % |
| `api.js` | 100 % | 93,75 % | 100 % | 100 % |
| `authService.js` | 100 % | 100 % | 100 % | 100 % |
| `contactoService.js` | 100 % | 100 % | 100 % | 100 % |
| `productosService.js` | 100 % | 100 % | 100 % | 100 % |
| `usuariosService.js` | 100 % | 100 % | 100 % | 100 % |
| `carritoReducer.js` | 96,42 % | 85 % | 100 % | 95,83 % |
| `filtros.js` | 100 % | 91,66 % | 100 % | 100 % |
| `formato.js` | 100 % | 100 % | 100 % | 100 % |
| `roles.js` | 100 % | 100 % | 100 % | 100 % |
| `validaciones.js` | 98,38 % | 88,37 % | 100 % | 100 % |

### 7.3 Qué está bien cubierto

- **Toda la lógica de negocio:** validaciones, reducer del carrito, filtros, formato y reglas de roles superan el 95 % de sentencias, y las funciones están cubiertas al 100 %.
- **La integración con la API:** la carpeta `src/services` tiene sus sentencias, funciones y líneas al 100 %. Se comprueba la ruta y el verbo de cada llamada, el token Bearer, el cierre de sesión ante un 401 y el tratamiento de los errores 400 y 404.
- **Los formularios y el panel de administración:** login, registro, contacto, formularios de producto y usuario, y los listados del administrador tienen sus líneas cubiertas al 100 %.
- **Las reglas de acceso por rol:** las rutas del panel se prueban para el administrador, el vendedor, el cliente y quien no inició sesión, y la regla de no eliminar la cuenta propia tiene una prueba por cada lado.

### 7.4 Qué no está cubierto y por qué

| Archivo | Lo no cubierto | Motivo |
|---|---|---|
| `Header.jsx` | La función `salir`, que cierra la sesión y vuelve al inicio (líneas 14-15) | El botón "Cerrar sesión" no tiene una prueba propia. Es el hueco funcional más claro del proyecto |
| `AuthContext.jsx` | `cerrarSesion` (líneas 67-69) y la lectura de una sesión corrupta (línea 18) | Misma causa: el cierre de sesión se prueba solo en la capa de servicios, no desde el contexto; el dato corrupto es un caso poco probable |
| `CartContext.jsx` | Lectura de un carrito corrupto en `localStorage` (línea 20) | Es una protección ante datos dañados |
| `RequiereRol.jsx` | La redirección al login cuando no hay sesión (línea 9) | Las pruebas del panel cubren esa regla en `AdminLayout`; el guardián de roles se prueba con sesiones de cada tipo |
| `useCargar.js` | La rama que ignora el resultado cuando el componente ya se desmontó (línea 18) | Solo ocurre si la respuesta llega después de salir de la pantalla |
| `ProductCard.jsx` | El temporizador que vuelve el botón de "Agregado" a "Añadir al carrito" tras 1,2 s | Las pruebas no avanzan el tiempo. Se podría cubrir con temporizadores simulados de Vitest (`vi.useFakeTimers`) |
| `DetalleProducto.jsx` | El botón de agregar de los productos relacionados (línea 102) | Las pruebas cubren el botón principal de la página; el de las tarjetas relacionadas es el mismo componente `ProductCard`, ya probado |
| `Productos.jsx` | El manejador del envío del formulario de búsqueda (línea 32) | Solo evita que la página se recargue si el usuario presiona Enter |
| `AdminProductoForm.jsx` | Valores por defecto al precargar un producto sin descripción, stock crítico o imagen (líneas 23-28) | Ramas alternativas de datos opcionales |
| `AdminUsuarioForm.jsx` | La rama de error al cargar el usuario (línea 149) | El caso de error equivalente se prueba en el listado y en el formulario de producto |
| `api.js` | El valor por defecto de la URL base cuando no existe `VITE_API_URL` (línea 7) | Depende de una variable de entorno de compilación |
| `carritoReducer.js` | La rama `default` del reducer (línea 53) | Se ejecuta solo con una acción desconocida, que la aplicación nunca envía |
| `filtros.js`, `validaciones.js` | Ramas secundarias (valores por defecto y límites de longitud de campos auxiliares) | Casos poco frecuentes dentro de funciones cuyo comportamiento principal está cubierto. El detalle exacto de cada línea está en el reporte HTML (`coverage/index.html`) |

### 7.5 Cómo leer los porcentajes

- **Sentencias y líneas:** qué parte del código se ejecutó durante las pruebas.
- **Ramas:** qué parte de las decisiones (`if`, `?:`, `&&`, `||`, `??`) se recorrió por ambos caminos. Es la métrica más baja (93,23 %) porque los caminos alternativos son los más difíciles de provocar.
- **Funciones:** qué parte de las funciones se llamó al menos una vez.

Una cobertura alta indica que el código se ejecuta durante las pruebas, pero no garantiza que las pruebas verifiquen lo correcto. Por eso las pruebas de este proyecto no solo ejecutan el código: comprueban resultados concretos (textos, valores guardados, rutas, verbos HTTP, encabezados y estados de los controles).

## 8. Hallazgos del proceso de pruebas

Las pruebas permitieron detectar y corregir problemas reales durante el desarrollo.

**En la Evaluación Parcial 3 (integración con la API):**

1. **La capa de servicios estaba sin cobertura.** El primer reporte de la EP3 mostró 86,43 % de sentencias en total y apenas 12,85 % en `src/services`, porque todas las pruebas de páginas reemplazan los servicios con mocks. Es decir, nada verificaba que se llamara a la ruta correcta de la API, ni que funcionaran el token y el cierre de sesión ante un 401. Se agregaron 29 pruebas (`api.test.js` y `servicios.test.js`) y la cobertura total subió a 97,04 %.
2. **El formulario aceptaba precios con decimales, pero la API los exige enteros.** Al integrar, el precio se guarda como número entero en pesos chilenos. Se ajustó el formulario (`step=1`) y se agregó la validación de entero, con su prueba correspondiente.
3. **Las pruebas del panel quedaron desactualizadas al agregar el rol Vendedor.** `AdminProductos` ahora muestra Editar y Eliminar solo si la sesión es de Administrador, y tres pruebas de eliminación fallaron porque se renderizaban sin sesión. Se corrigieron iniciando sesión como administrador antes de cada prueba, y se agregó `RestriccionesPorRol.test.jsx` para fijar qué ve cada rol.
4. **Datos de prueba con la forma de la API.** Los productos y usuarios de prueba pasaron a usar `id` numérico, `precio` entero y claves en camelCase, igual que las respuestas reales. Así las pruebas fallan si la forma de los datos cambia.

**En la Evaluación Parcial 2 (que siguen vigentes):**

5. **RUN de ejemplo inválidos heredados de la EP1.** Al escribir la prueba "los usuarios de ejemplo tienen RUN válido" se comprobó que los tres usuarios tenían un dígito verificador incorrecto, y el formulario de edición del administrador los habría rechazado. Se corrigieron los datos.
6. **Tope de stock en el detalle de producto.** Una prueba que intentaba agregar 50 unidades de un producto con stock 12 falló, porque el atributo `max` del campo bloquea el envío del formulario antes de llegar al carrito. Se entendió que el tope tiene dos capas: el atributo `max` avisa al usuario en el momento, y el reducer del carrito garantiza que nunca se supere el stock. La prueba se rehízo para verificar la segunda capa, que es la que no se puede saltar.
7. **Correo del formulario de contacto.** En la EP1 el correo era opcional. Se decidió hacerlo obligatorio, porque el formulario promete una respuesta. El cambio se hizo con el mismo ciclo: primero se actualizaron las pruebas (fallaron), después el código (pasaron).
8. **Cuenta propia en el panel de usuarios.** Se agregó la regla de que un administrador no puede eliminar su propia cuenta, con una prueba para cada caso (cuenta propia y cuenta ajena).

## 9. Limitaciones y trabajo futuro

- **El backend no se prueba desde este repositorio.** Las pruebas del front reemplazan la API, por lo que no detectan diferencias entre lo que el front espera y lo que el servidor devuelve. Esa verificación se hizo manualmente con Swagger y la colección de Postman, y en el sitio publicado.
- **Diseño responsivo:** Vitest se ejecuta con `css: false` y jsdom no calcula estilos, así que las pruebas no verifican el aspecto en distintos tamaños de pantalla. Solo se prueba el comportamiento del menú móvil (el estado `aria-expanded` del botón). El diseño responsivo se verificó manualmente, con las herramientas del navegador y en el sitio publicado.
- **Pruebas de extremo a extremo:** no hay pruebas con un navegador real (por ejemplo con Playwright o Cypress). jsdom es una simulación y puede diferir de un navegador en detalles.
- **Cierre de sesión desde la interfaz:** es el hueco funcional más claro (sección 7.4) y la primera mejora recomendada: una prueba que haga clic en "Cerrar sesión" y compruebe que se borran la sesión y el token y que se vuelve al inicio.
- **Temporizadores:** pendiente usar `vi.useFakeTimers` para cubrir el retorno del botón "Agregado".
- **Datos guardados por versiones anteriores:** el carrito guarda solo `id` y cantidad en `localStorage`. Si el navegador conserva productos de una versión anterior que ya no existen en la API, el contador y la lista pueden no coincidir. Conviene agregar una prueba para ese caso al corregirlo.
- **Funcionalidades fuera de alcance:** el flujo de checkout con páginas de compra exitosa y pago fallido, y la gestión de órdenes en el administrador, son opcionales en las instrucciones y no se implementaron, por lo que no tienen pruebas.
- **Mantenimiento del documento:** las cifras corresponden a la última ejecución (206 pruebas, 29 archivos). Si se agregan pruebas, hay que volver a ejecutar `npm run coverage` y actualizar este documento.

## 10. Cómo reproducir los resultados

```bash
git clone https://github.com/danielacuevasd/plant-ecommerce-r.git
cd plant-ecommerce-r
npm install
npm run coverage
```

Las pruebas no necesitan el backend encendido ni una base de datos. Al terminar, la tabla de cobertura aparece en la terminal y el reporte navegable queda en `coverage/index.html`. Allí se puede entrar a cada archivo y ver las líneas no cubiertas marcadas en rojo.

### Evidencia de la última ejecución

![Resultado de npm test](img/test-resultado.png)

![Reporte de cobertura](img/coverage-reporte.png)