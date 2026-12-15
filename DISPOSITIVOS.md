# Dispositivos — ExpenseTracker (Sprint 4)

> **Proyecto elegido en la planilla:** React Native (Expo)  
> **Sensor elegido:** Sensor de movimiento / Posición del teléfono (`Accelerometer`)

---

## 1. Cámara y comprobantes

### Librería elegida y por qué
Para la captura de comprobantes utilizamos **`expo-image-picker`** junto con **`expo-image-manipulator`**.

Ante la pregunta de diseño *“¿necesito simplemente una foto o necesito controlar el proceso de captura?”*, en **ExpenseTracker** solo necesitamos obtener una imagen del ticket para adjuntarla al gasto, sin superponer guías de escaneo ni procesar fotogramas en tiempo real. Delegar la captura a la cámara nativa del sistema operativo mediante `expo-image-picker` (`launchCameraAsync()` y `launchImageLibraryAsync()`) ofrece:
- Menor complejidad de código y mantenimiento (no hay que diseñar botones de disparo, zoom ni enfoque).
- Menor consumo de batería y memoria, porque la cámara no queda renderizada dentro de nuestra app.
- Una experiencia familiar para la persona usuaria (usa la cámara propia de Android o iOS).

### Gestión de permisos
El acceso a la cámara está encapsulado en el custom hook `src/hooks/useReceiptPicker.ts` (las pantallas nunca invocan `expo-image-picker` directamente) aplicando tres buenas prácticas:

1. **Solicitud *just-in-time*:** nunca se solicita el permiso al abrir la aplicación; recién se consulta cuando la persona toca **"📷 Fotografiar comprobante"** dentro de `NewExpenseModal`.
2. ***Pre-Permission Dialog*:** antes de disparar el diálogo nativo del sistema (`requestCameraPermissionsAsync()`), mostramos un `Alert` propio explicando que la cámara se usa únicamente para fotografiar el comprobante del gasto.
3. **Degradación elegante:**
   - Si la persona cancela la cámara (`result.canceled === true`), no se trata como error y el formulario sigue utilizable.
   - Si rechaza el permiso (`status !== 'granted'`), la app no se rompe: ofrece **elegir una foto de la galería** o guardar el gasto sin comprobante.
   - Si el sistema ya no permite volver a preguntar (`canAskAgain === false`), se ofrece un botón directo a **`Linking.openSettings()`** para habilitar el permiso manualmente en los ajustes del teléfono.
   - Si ocurre un error al conectar la cámara, se muestra un aviso descartable (botón **Cerrar**) que además se limpia automáticamente al continuar cargando el gasto.

**Formulario de Nuevo gasto con las opciones de comprobante y validación:**

| Formulario vacío | Validación de campos | Comprobante cargado y optimizado |
| --- | --- | --- |
| <img src="./docs-sprint4/nuevo-gasto-claro.png" width="220" alt="Nuevo gasto" /> | <img src="./docs-sprint4/nuevo-gasto-validacion.png" width="220" alt="Validación" /> | <img src="./docs-sprint4/nuevo-gasto-comprobante-claro.png" width="220" alt="Comprobante optimizado" /> |

> **Pendiente (requiere teléfono real):** el Pre-Permission Dialog, el diálogo nativo de permisos y el fallback al rechazar el permiso usan `Alert` y la cámara nativa, por lo que no se pueden capturar desde la versión web.
> - Pre-Permission Dialog: `<!-- Insertar captura aquí -->`
> - Diálogo nativo del sistema: `<!-- Insertar captura aquí -->`
> - Fallback al rechazar permiso (galería / Abrir Ajustes): `<!-- Insertar captura aquí -->`

### Optimización local de imágenes
Las fotos tomadas por teléfonos modernos suelen superar los 4 MB. Antes de previsualizar o subir el comprobante, `src/services/receiptImage.ts` ejecuta `optimizeReceiptImage()` con `expo-image-manipulator`:
- Redimensiona la imagen a un ancho máximo de **1200 px** únicamente cuando `asset.width > 1200` (para **no agrandar** imágenes más chicas).
- Comprime el resultado a formato **JPEG** con calidad **`0.6`** (`SaveFormat.JPEG`).

| Foto de prueba | Resolución | Peso original | Peso optimizado | Reducción |
| --- | --- | --- | --- | --- |
| Ticket de prueba (`docs-sprint4/ticket-prueba.jpg`) | `3024 × 4032 px` → `1200 × 1600 px` | `666.5 KB` | `42.6 KB` | `≈ 93.6 %` |
| Ticket real (completar con dato visto en pantalla) | `____ × ____ px` | `____ MB` | `____ KB` | `____ %` |

### Subida a Cloudinary y relación con Firestore
- **Por qué Cloudinary y no Firestore:** Cloud Firestore está diseñado para datos estructurados livianos (documentos con límite de 1 MB), no para almacenar archivos binarios pesados ni imágenes en Base64. Por eso cada servicio cumple su rol: **Cloudinary** almacena la imagen y **Firestore** guarda únicamente la URL pública (`receiptUrl`, o `null` si el gasto no tiene comprobante).
- **Seguridad:** no existe ninguna `API Key` ni `API Secret` en el código ni en el repositorio. Se configuró un **Upload Preset en modo `unsigned`** (`expense-tracker`) y tanto `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME` como `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` se leen desde `.env` (ignorado en `.gitignore`, documentado en `.env.example`).
- **Flujo de capas:** `NewExpenseModal` obtiene la imagen optimizada vía `useReceiptPicker`, delega la subida HTTP `multipart/form-data` a `uploadReceipt()` en `src/services/cloudinary.ts` (`{ uri, type: 'image/jpeg', name: 'receipt.jpg' }`), y pasa la `secure_url` devuelta a `addExpense()` del `ExpensesProvider` (que persiste en Firestore vía `expenseRepository.ts`).
- **Transformaciones por URL:** `getReceiptThumbnail(url, width)` inserta `w_<width>,q_auto` después de `/image/upload/`:
  - **Listado (`ExpenseList.tsx`):** `w_200,q_auto` para miniaturas livianas.
  - **Detalle (`ExpenseDetailScreen.tsx`):** `w_800,q_auto` para la vista principal y la URL original al tocar la imagen en pantalla completa.
- **Compatibilidad con Sprint 3:** en `expenseRepository.ts`, los gastos previos que no tienen `receiptUrl` se normalizan a `null` y se muestran sin errores.

### Comportamiento sin conexión al guardar con comprobante
A diferencia de `addDoc()` de Firestore (que funciona offline con actualización optimista en caché), **Cloudinary requiere conexión a internet** para recibir el archivo y devolver `secure_url`.

Por ese motivo:
- Si el gasto **no tiene foto**, se guarda de inmediato como en el Sprint 3.
- Si el gasto **tiene comprobante**, al tocar **Guardar** se muestra `"Subiendo comprobante…"` y se deshabilita el botón para evitar envíos duplicados mientras se espera (`await`) a `uploadReceipt()`.
- Si no hay conexión o la subida falla, la app captura el error (`catch`), reactiva el formulario para no quedar colgada y muestra una alerta con tres opciones claras: **Reintentar**, **Guardar sin foto** (guarda el gasto en Firestore con `receiptUrl: null`) o **Cancelar**.

**Carga de comprobante y optimización local** (completar el formulario → elegir imagen → previsualización con peso original vs optimizado) · [ver MP4](./docs-sprint4/demo-receipt.mp4):

<img src="./docs-sprint4/demo-receipt.gif" width="260" alt="Demo carga de comprobante" />

**Comprobantes en Cloudinary: miniaturas `w_200` en el listado, `w_800` en el detalle y pantalla completa** · [ver MP4](./docs-sprint4/demo-nav.mp4):

<img src="./docs-sprint4/demo-nav.gif" width="260" alt="Demo listado, detalle y pantalla completa" />

| Listado con miniaturas | Detalle (`w_800,q_auto`) | Pantalla completa |
| --- | --- | --- |
| <img src="./docs-sprint4/gastos-claro.png" width="220" alt="Listado" /> | <img src="./docs-sprint4/detalle-claro.png" width="220" alt="Detalle" /> | <img src="./docs-sprint4/detalle-pantalla-completa.png" width="220" alt="Pantalla completa" /> |

---

## 2. Sensor: Movimiento / Posición del teléfono

### Sensor elegido, hallazgo en Expo Go y caso de uso
Elegimos el **Sensor de movimiento / Posición del teléfono (acelerómetro)** para abrir rápidamente el modal **Nuevo gasto** desde la pantalla de Inicio sin tener que tocar el botón.

- **Hallazgo real en dispositivo con Expo Go:** en una primera versión implementamos el gesto de **agitar (*shake*)**, pero al probarlo en un teléfono real comprobamos que **Expo Go reserva el gesto de agitar para abrir su propio menú de desarrollador** (el menú con el engranaje de configuración y recarga), pisando la interacción de nuestra app.
- **Solución adoptada:** aprovechando el mismo acelerómetro (`Accelerometer`), cambiamos el disparador a **inclinación lateral / posición horizontal del teléfono** (`|x| >= 0.78` sostenido `350 ms`, exigiendo volver cerca de vertical `|x| <= 0.45` — *histéresis* — antes de poder disparar nuevamente). Así conservamos un atajo físico natural y confiable que **nunca interfiere con Expo Go**.

### Librería / API utilizada y encapsulamiento
Utilizamos **`Accelerometer`** del paquete oficial **`expo-sensors`**, incluido en el Expo SDK y compatible directamente con **Expo Go**.

Toda la lógica está encapsulada en el custom hook **`src/hooks/useMotionToNewExpense.ts`**:
- Verifica disponibilidad del hardware con `Accelerometer.isAvailableAsync()`.
- Lee el eje lateral `x` cada `100 ms` (`setUpdateInterval(100)`), aplica ventana de confirmación de `350 ms`, *histéresis* (`|x| <= 0.45`) y *cooldown* de `1800 ms` para evitar disparos accidentales o duplicados.
- Se activa únicamente cuando `HomeScreen` está enfocada (`useIsFocused()`) y remueve el listener (`subscription.remove()`) en el *cleanup* de `useEffect` para cuidar la batería.

### Permisos
En React Native con `expo-sensors` (`Accelerometer`), la lectura básica del acelerómetro en Android e iOS **no requiere un diálogo de permiso explícito** en tiempo de ejecución. Aun así, aplicamos verificación previa de disponibilidad (`isAvailableAsync()`) y manejo de errores con `try/catch`.

### Tabla de compatibilidad (completar con las pruebas del grupo)

| Dispositivo / Entorno | Resultado | Observaciones |
| --- | --- | --- |
| Android físico (Expo Go) | ✔ Funciona *(verificar)* | Inclinar el teléfono de costado abre `NuevoGasto` sin disparar el Developer Menu de Expo Go. |
| iOS físico (Expo Go) | ✔ / ⚠ *(verificar si probaron)* | Completar con el resultado real. |
| Emulador / Dispositivo sin acelerómetro | ✖ No disponible (controlado) | `isAvailableAsync()` devuelve `false` y se muestra el mensaje de degradación elegante. |

### Qué pasa si el sensor no está disponible
Si `Accelerometer.isAvailableAsync()` devuelve `false` (o falla al inicializarse), el hook expone `isAvailable: false`, no registra ningún listener y `HomeScreen` reemplaza el aviso del atajo por un mensaje informativo claro (*"Sensor de movimiento no disponible en este dispositivo. Usá el botón superior para registrar un gasto."*). La aplicación sigue siendo 100% funcional.

### Comparación con la otra plataforma (PWA)
El mismo caso de uso **sí podría implementarse en la PWA**, pero con diferencias importantes:
- En la web se usa el evento `deviceorientation` / `devicemotion` del navegador, sin instalar librerías externas.
- **Limitaciones web:** exige obligatoriamente **HTTPS**; en **iOS Safari** el acceso está bloqueado por defecto y requiere solicitar permiso explícito con `DeviceMotionEvent.requestPermission()` disparado desde un toque del usuario; además, las computadoras de escritorio no tienen acelerómetro. En React Native con `expo-sensors` el comportamiento es uniforme en Android e iOS dentro de Expo Go sin pedir un gesto previo de permiso.

**Degradación elegante sin acelerómetro** (`isAvailableAsync()` en un entorno sin sensor):

<img src="./docs-sprint4/inicio-claro.png" width="220" alt="Sensor no disponible" />

> **Pendiente (requiere teléfono real):** grabar la pantalla del teléfono inclinándolo de costado para abrir `NuevoGasto`.
> `<!-- Insertar captura o GIF/video aquí -->`

---

## 3. Problemas reales encontrados y cómo se resolvieron

| Problema / Bug detectado en pruebas | Causa raíz | Solución aplicada |
| --- | --- | --- |
| `Unsupported FormDataPart implementation` al subir la foto a Cloudinary | En **Expo SDK 58 / React Native 0.88**, el `fetch()` global rechaza objetos planos `{ uri, type, name }` dentro de `FormData`. | En `src/services/cloudinary.ts`, reemplazamos `fetch()` por `XMLHttpRequest` (`postMultipartFormData`), que usa el `NetworkingModule` nativo de React Native y soporta `{ uri, type, name }` con timeout y manejo de errores de red. |
| Al agitar (*shake*) se abría el menú de configuración de Expo Go | Expo Go reserva el gesto de agitar para abrir su Developer Menu nativo, pisando el atajo de nuestra app. | En `src/hooks/useMotionToNewExpense.ts`, adaptamos `Accelerometer` para detectar **inclinación lateral / posición horizontal** (`\|x\| >= 0.78` sostenido `350 ms`, con histéresis `\|x\| <= 0.45` y *cooldown* de `1800 ms`). |
| Pantalla roja de LogBox en emuladores sin cámara (`Failed to resolve activity`) y aviso de error fijo | En emuladores como LDPlayer no existe una app de cámara que atienda el Intent, y `console.error()` en el `catch` disparaba el LogBox rojo; además el mensaje de error no se podía descartar. | Eliminamos el `console.error()` en `src/hooks/useReceiptPicker.ts`, detectamos `Failed to resolve activity` para mostrar un mensaje claro, y agregamos botón **Cerrar** (`clearError`) + limpieza automática al editar o guardar sin foto. |
| `The action 'GO_BACK' was not handled by any navigator` | Llamar a `navigation.goBack()` sin verificar si existía una pantalla previa en la pila. | En `NewExpenseModal.tsx` y `ExpenseDetailScreen.tsx` verificamos `navigation.canGoBack()` antes de hacer `goBack()` (con fallback a `MainTabs`). |
| Preferencia de **Modo oscuro** guardada pero sin efecto visual | El switch persistía en `AsyncStorage` / `localStorage`, pero las pantallas mantenían colores claros fijos. | Conectamos `darkModeEnabled` en toda la app React Native (`NavigationContainer` theme, `StatusBar`, `TabNavigator` y pantallas) y en la PWA (`data-theme="dark"` con variables CSS). |

---

## 4. Modo oscuro aplicado en toda la app

El switch **Modo oscuro** de Configuración ahora cambia los colores de toda la app usando tokens de color semánticos · [ver MP4](./docs-sprint4/demo-dark.mp4):

<img src="./docs-sprint4/demo-dark.gif" width="260" alt="Demo modo oscuro" />

| Inicio | Gastos | Detalle | Nuevo gasto | Configuración |
| --- | --- | --- | --- | --- |
| <img src="./docs-sprint4/inicio-oscuro.png" width="170" alt="Inicio oscuro" /> | <img src="./docs-sprint4/gastos-oscuro.png" width="170" alt="Gastos oscuro" /> | <img src="./docs-sprint4/detalle-oscuro.png" width="170" alt="Detalle oscuro" /> | <img src="./docs-sprint4/nuevo-gasto-comprobante-oscuro.png" width="170" alt="Nuevo gasto oscuro" /> | <img src="./docs-sprint4/configuracion-oscuro.png" width="170" alt="Configuración oscuro" /> |

---

## 5. Cómo se generaron las evidencias

- Las capturas y GIFs se tomaron de la app corriendo con `expo start --web` en un viewport de teléfono (393 × 851), conectada al **Firestore y Cloudinary reales** del proyecto (los gastos y comprobantes que se ven son los cargados durante el sprint).
- La imagen `ticket-prueba.jpg` es un ticket de prueba generado para demostrar la optimización; no se subió a Cloudinary ni se guardó ningún gasto nuevo.
- La cámara nativa, los diálogos de permiso (`Alert`) y el acelerómetro solo funcionan en el teléfono, por eso esas evidencias quedan marcadas como pendientes.
- Todo el material está en [`docs-sprint4/`](./docs-sprint4).
