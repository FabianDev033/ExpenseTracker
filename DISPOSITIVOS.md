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

> **Capturas de permisos y degradación elegante (completar con capturas del dispositivo real):**
> - Pre-Permission Dialog: `<!-- Insertar captura aquí -->`
> - Diálogo nativo del sistema: `<!-- Insertar captura aquí -->`
> - Fallback al rechazar permiso (galería / Abrir Ajustes): `<!-- Insertar captura aquí -->`

### Optimización local de imágenes
Las fotos tomadas por teléfonos modernos suelen superar los 4 MB. Antes de previsualizar o subir el comprobante, `src/services/receiptImage.ts` ejecuta `optimizeReceiptImage()` con `expo-image-manipulator`:
- Redimensiona la imagen a un ancho máximo de **1200 px** únicamente cuando `asset.width > 1200` (para **no agrandar** imágenes más chicas).
- Comprime el resultado a formato **JPEG** con calidad **`0.6`** (`SaveFormat.JPEG`).

| Foto de prueba | Resolución | Peso original | Peso optimizado | Reducción |
| --- | --- | --- | --- | --- |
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

> **Video / GIF del flujo completo (foto → gasto guardado → detalle):**
> `<!-- Insertar enlace o GIF aquí -->`

---

## 2. Sensor: Movimiento / Posición del teléfono

### Sensor elegido y caso de uso en ExpenseTracker
Elegimos el **Sensor de movimiento / Posición del teléfono (acelerómetro)** para implementar un atajo físico: **agitar el teléfono** desde la pantalla de Inicio abre automáticamente el modal **Nuevo gasto** (`NuevoGasto`), pensado para registrar un ticket rápido apenas terminás de pagar sin tener que buscar el botón.

### Librería / API utilizada y encapsulamiento
Utilizamos **`Accelerometer`** del paquete oficial **`expo-sensors`**, porque forma parte del Expo SDK y funciona directamente en **Expo Go** sin necesidad de compilar módulos nativos personalizados.

Toda la lógica está encapsulada en el custom hook **`src/hooks/useShakeToNewExpense.ts`**:
- Verifica disponibilidad del hardware con `Accelerometer.isAvailableAsync()`.
- Lee las aceleraciones en los ejes `x`, `y`, `z` cada `100 ms` (`setUpdateInterval(100)`) y calcula la magnitud total $\sqrt{x^2 + y^2 + z^2}$ (en reposo $\approx 1.0g$).
- Cuando la magnitud supera el umbral (`1.85g`) respetando un *cooldown* de `1800 ms` para evitar aperturas duplicadas, dispara el callback `onShake()`.
- Se activa únicamente cuando `HomeScreen` está enfocada (`useIsFocused()`) y remueve el listener (`subscription.remove()`) en el *cleanup* de `useEffect` para cuidar la batería.

### Permisos
En React Native con `expo-sensors` (`Accelerometer`), la lectura básica del acelerómetro en Android e iOS **no requiere un diálogo de permiso explícito** en tiempo de ejecución. Aun así, aplicamos verificación previa de disponibilidad (`isAvailableAsync()`) y manejo de errores con `try/catch`.

### Tabla de compatibilidad (completar con las pruebas del grupo)

| Dispositivo / Entorno | Resultado | Observaciones |
| --- | --- | --- |
| Android físico (Expo Go) | ✔ Funciona *(verificar)* | Detecta el sacudón y abre `NuevoGasto`. |
| iOS físico (Expo Go) | ✔ / ⚠ *(verificar si probaron)* | Completar con el resultado real. |
| Emulador / Dispositivo sin acelerómetro | ✖ No disponible (controlado) | `isAvailableAsync()` devuelve `false` y se muestra el mensaje de degradación elegante. |

### Qué pasa si el sensor no está disponible
Si `Accelerometer.isAvailableAsync()` devuelve `false` (o falla al inicializarse), el hook expone `isAvailable: false`, no registra ningún listener y `HomeScreen` reemplaza el aviso del atajo por un mensaje informativo claro (*"Sensor de movimiento no disponible en este dispositivo. Usá el botón superior para registrar un gasto."*). La aplicación sigue siendo 100% funcional.

### Comparación con la otra plataforma (PWA)
El mismo caso de uso **sí podría implementarse en la PWA**, pero con diferencias importantes:
- En la web se usa el evento del navegador `devicemotion` (`window.addEventListener('devicemotion', ...)` leyendo `event.accelerationIncludingGravity`), sin instalar librerías externas.
- **Limitaciones web:** exige obligatoriamente **HTTPS**; en **iOS Safari** el acceso está bloqueado por defecto y requiere solicitar permiso explícito con `DeviceMotionEvent.requestPermission()` disparado desde un toque del usuario; además, las computadoras de escritorio no tienen acelerómetro. En React Native con `expo-sensors` el comportamiento es uniforme en Android e iOS dentro de Expo Go sin pedir un gesto previo de permiso.

> **Captura / video del sensor funcionando en dispositivo real:**
> `<!-- Insertar captura o GIF/video aquí -->`
