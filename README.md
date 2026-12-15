# ExpenseTracker

## Como instalar las dependencias
- pnpm install

## Como ejecutar el proyecto
- pnpx expo start
- Una vez ejecutado el proyecto, podemos probar la aplicación descargando en la playstore ExpoGo.
- Cuando estemos dentro de ExpoGo, en la computadora en la que corrimos la app podemos escanear un QR para probar en vivo los cambios e interactuar con la aplicación, cabe destacar que el teléfono debe estar conectado a la misma red wifi que la computadora que hostea la app.

## Sprint 1: App móvil con React Native y Expo

### Manejo de navegación
- Se implementó el tab navigator con 3 tabs (Inicio, Gastos, Configuración).
- Demo de `NavigationContainer` con los `TabScreens`, `StackNavigator` y Bottom Navigation Bar.

#### Pantalla de inicio, gastos y configuración como TabScreens

| Inicio | Gastos | Configuración |
| --- | --- | --- |
| <img src="./docs-utils/s6-demo-inicio.jpeg" width="240" alt="Inicio Expo" /> | <img src="./docs-utils/s6-demo-gastos.jpeg" width="240" alt="Gastos Expo" /> | <img src="./docs-utils/s6-demo-configuracion.jpeg" width="240" alt="Configuración Expo" /> |

#### Demostración de StackNavigator y Navegación Anidada
- Se integró el `StackNavigator` junto con el `TabNavigator` para permitir navegación fluida entre pantallas y apertura de modales.
- Permite acceder al detalle de un gasto puntual y abrir la pantalla modal para registrar nuevos gastos.

<img src="./docs-utils/s6-stackNavigation-demo.gif" width="260" alt="Demo Navegación Expo" />

---

## Sprint 2: Progressive Web App (PWA)

Versión web desarrollada con React + Vite en [`expense-tracker-pwa/`](./expense-tracker-pwa) ([ver documentación completa de la PWA](./expense-tracker-pwa/README.md)).

- **URL pública (HTTPS):** https://expense-tracker-pwa-chi.vercel.app/
- **Instalación y Service Worker:** `manifest.json` configurado para modo `standalone`, precache offline con `vite-plugin-pwa` (Workbox) y reglas SPA en Vercel/Netlify.
- **Lighthouse Mobile:** 100 Performance · 100 Accessibility · 100 Best Practices · 100 SEO ([ver captura](./expense-tracker-pwa/docs/lighthouse-mobile.png)).

### Demo instalada en teléfono (`standalone`)
<img src="./expense-tracker-pwa/docs/pwa-demo.gif" width="260" alt="Demo PWA instalada" />

### Comparativa visual: React Native vs PWA
| Pantalla | React Native (Expo Go) | PWA (React + Vite) |
| --- | --- | --- |
| Inicio | <img src="./docs-utils/s6-demo-inicio.jpeg" width="240" alt="Inicio Expo" /> | <img src="./expense-tracker-pwa/docs/home-mobile.png" width="240" alt="Inicio PWA" /> |
| Listado de gastos | <img src="./docs-utils/s6-demo-gastos.jpeg" width="240" alt="Gastos Expo" /> | <img src="./expense-tracker-pwa/docs/expenses-mobile.png" width="240" alt="Gastos PWA" /> |
| Nuevo gasto (modal) | — | <img src="./expense-tracker-pwa/docs/modal-mobile.png" width="240" alt="Modal PWA" /> |

### Tabla comparativa: React Native vs PWA
| Aspecto | React Native (Expo) | PWA (React + Vite) |
| --- | --- | --- |
| **Distribución e instalación** | Requiere Expo Go en desarrollo o compilación (`.apk`/`.ipa`) para tiendas. | Se distribuye por URL HTTPS y se instala desde el navegador con `manifest.json`. |
| **Navegación** | React Navigation (`TabNavigator` + `StackNavigator` con `presentation: 'modal'`). | React Router (`MainLayout` con `<Outlet>` + `<NavLink>`) y `<dialog>` con `createPortal` para modales. |
| **Estilos y layout** | `StyleSheet` / NativeWind (`View`, `Text`, `Pressable`) y `SafeAreaView`. | HTML semántico (`header`, `main`, `section`), CSS estándar con Flexbox, `100dvh` y `env(safe-area-inset-*)`. |
| **Modo offline** | El bundle JS corre local en el dispositivo de forma nativa. | Service Worker (`vite-plugin-pwa` + Workbox) pre-cachea HTML, CSS, JS, fuentes e íconos. |
| **Deep linking y URL** | Navegación por nombres de ruta y parámetros en memoria (`route.params`). | La URL es la fuente de verdad (`/expenses/:id` con `useParams()`), recargable con rewrites SPA. |
| **Experiencia en iOS/Android** | Comportamiento nativo uniforme en ambas plataformas. | En Android soporta `beforeinstallprompt`; en iOS requiere instalación manual desde Safari (*Agregar a inicio*). |

---

## Sprint 3: Persistencia local y Offline-First con Cloud Firestore

- **Arquitectura por capas:**
  - **Capa 1 (Preferencias locales):** `SettingsProvider` persiste `notificationsEnabled` y `darkModeEnabled` en `AsyncStorage` (React Native, con hidratación protegida por `isLoaded` y `canPersist`) y en `localStorage` (PWA, lectura inicial síncrona con `try/catch`). Ambas versiones aplican visualmente el **Modo oscuro** y lo conservan al reiniciar.
  - **Capa 2 (Gastos en la nube):** `ExpensesProvider` + `expenseRepository` conectan ambas apps al **mismo proyecto de Firebase** (`expenses` en Cloud Firestore) con `onSnapshot()` en tiempo real, `addDoc()` con `serverTimestamp()`, `deleteDoc()` y **Optimistic UI**.
- **Diferencia offline:** la PWA usa `persistentLocalCache({})` sobre **IndexedDB** (los gastos offline sobreviven al cierre), mientras que React Native en Expo Go usa caché en memoria.

---

## Sprint 4: Cámara, Cloudinary y Sensor de Movimiento (React Native)

Documentación completa, pruebas y tabla de bugs resueltos en **[DISPOSITIVOS.md](./DISPOSITIVOS.md)**.

| Comprobante optimizado | Cloudinary: listado → detalle | Modo oscuro |
| --- | --- | --- |
| <img src="./docs-sprint4/demo-receipt.gif" width="220" alt="Demo comprobante" /> | <img src="./docs-sprint4/demo-nav.gif" width="220" alt="Demo Cloudinary" /> | <img src="./docs-sprint4/demo-dark.gif" width="220" alt="Demo modo oscuro" /> |

- **Cámara y permisos (`src/hooks/useReceiptPicker.ts` + `src/services/receiptImage.ts`):**
  - Captura delegada al sistema con `expo-image-picker` (cámara y galería), permiso **just-in-time**, **Pre-Permission Dialog** propio y **degradación elegante** (galería, guardar sin foto y `Linking.openSettings()` si `canAskAgain === false`).
  - Optimización local con `expo-image-manipulator` (máximo `1200 px` de ancho sin agrandar imágenes chicas, JPEG `0.6`) mostrando peso original vs optimizado.
- **Almacenamiento en la nube (`src/services/cloudinary.ts`):**
  - Subida con Upload Preset `unsigned` (sin `API Key` ni `API Secret` en el repo) vía `XMLHttpRequest` + `FormData` (resolviendo `Unsupported FormDataPart implementation` en Expo SDK 58 / RN 0.88).
  - En Firestore se guarda solo `receiptUrl` (`string | null`), y se usan transformaciones por URL de Cloudinary: `w_200,q_auto` en el listado y `w_800,q_auto` + modal pantalla completa en el detalle.
  - Manejo de error offline al guardar con foto (ofrece **Reintentar**, **Guardar sin foto** o **Cancelar**).
- **Sensor elegido (`src/hooks/useMotionToNewExpense.ts`):**
  - **Sensor de movimiento / Posición del teléfono** (`Accelerometer` de `expo-sensors`) encapsulado en custom hook.
  - Al detectar que el gesto de agitar (*shake*) se pisa con el Developer Menu de Expo Go, se configuró para abrir **Nuevo gasto** al **inclinar el teléfono de costado (posición horizontal)** (`|x| >= 0.78` sostenido `350 ms`, con histéresis y *cooldown*), con degradación elegante si no hay acelerómetro.