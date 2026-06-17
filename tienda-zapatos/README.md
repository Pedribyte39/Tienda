# MorroShoes - Tienda de Zapatos Deportivos y Calzado Premium

Este proyecto es una tienda web de zapatos completamente interactiva y premium desarrollada para la ciudad de San Juan de los Morros, Venezuela. Implementa una arquitectura robusta con un backend en **Node.js** y **Express**, y persistencia de usuarios mediante una base de datos **SQLite**.

## Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3 (con gradients, animaciones hover y transiciones fluidas), JavaScript moderno (Vanilla).
- **Backend:** Node.js, Express (para enrutamiento de API y servicios de archivos estáticos).
- **Base de Datos:** SQLite (para autenticación portable y limpia).
- **Seguridad:** BcryptJS (hacheado seguro de contraseñas, 100% portable sin dependencias de compilación nativa).
- **Sesión:** Express-Session (para persistencia del carrito de compras y del historial de productos revisados).

---

## Características Implementadas

1. **Header y Footer Corporativos:** Incluyen enlaces a secciones clave, redes sociales e información de ubicación de la empresa en Av. Bolívar.
2. **Marcas Aliadas:** Marquesina animada continua que muestra marcas destacadas (Nike, Adidas, RS21, Puma, Balenciaga, Off-White).
3. **Sección de Novedades:** Despliega automáticamente en la parte superior los calzados marcados como nuevos en el catálogo.
4. **Catálogo de Tienda Interactivo:**
   - Permite filtrar dinámicamente por **Marca**, **Género** (Masculino, Femenino, Unisex) y **Tipo** (Zapatillas deportivas, Tenis, Tacones).
   - **Buscador de Productos:** Barra de búsqueda en tiempo real que filtra por texto en el nombre, descripción, marca o categoría (con debounce optimizado para rendimiento).
5. **Página de Detalles de Producto:**
   - Abre en una pestaña nueva al hacer clic en cualquier calzado.
   - Muestra el nombre, descripción extendida, precio y detalles detallados del envío.
   - Permite elegir dinámicamente la **Talla** y el **Color** del calzado.
6. **Autenticación Completa (SQLite):**
   - Registro de usuarios con contraseña hacheada.
   - Inicio de sesión seguro con comprobación encriptada.
   - Cierre de sesión y saludo dinámico en la barra de navegación.
7. **Carrito de Compras (Exclusivo para Usuarios Logueados):**
   - Sidebar interactivo que muestra los productos añadidos, sus tallas y colores elegidos.
   - Permite eliminar elementos en tiempo real y calcula el total automáticamente.
   - **Checkout:** Al dar clic en "Proceder al Pago", vacía el carrito y emite una factura detallada mediante un cuadro de mensaje.
8. **Historial de Productos Vistos (Exclusivo para Usuarios Logueados):**
   - Registra de forma automática los últimos 6 zapatos que el usuario ha visitado en la página de detalles y los muestra en una sección personalizada al final de la tienda.

---

## 1. Conexión Portable (Ruta Relativa)

La conexión a la base de datos SQLite se encuentra en el archivo `database.js`. Utiliza `path.join(__dirname, 'tienda.db')` para resolver la ubicación en base al directorio del proyecto. Esto asegura que la base de datos se creará en la misma carpeta raíz del proyecto, sin importar la ruta absoluta de la computadora en la que se descargue o ejecute.

## 2. Inicialización Automática de la Base de Datos

Al iniciar el servidor (`server.js`), el código carga `database.js`. El script:
1. Comprueba si el archivo `tienda.db` existe en la raíz mediante el módulo de sistema de archivos de Node.js (`fs.existsSync`).
2. Si no existe, imprime en la consola un mensaje indicando que se creará de forma automática.
3. Se conecta al archivo y ejecuta la instrucción `CREATE TABLE IF NOT EXISTS users` para asegurar la existencia de la tabla de usuarios con la siguiente estructura:
   - `id`: Clave primaria autoincremental.
   - `username`: Texto único no nulo (nombre de usuario).
   - `email`: Texto único no nulo (correo electrónico).
   - `password`: Texto con la contraseña hacheada usando `bcryptjs`.
*(Nota: Si la base de datos ya existía sin la columna `email`, se ejecuta una migración automática en el arranque para añadirla sin perder datos).*

## 3. Configuración del Archivo `.gitignore`

Para garantizar que el archivo final de la base de datos no se suba a GitHub, se ha configurado el archivo `.gitignore` en la raíz del proyecto con las siguientes exclusiones:

```
# Directorio de dependencias
node_modules/

# Bases de datos SQLite y archivos temporales
*.db
*.db-journal
*.sqlite
*.sqlite3

# Variables de entorno
.env
.env.local
```

Esto evitará que cualquier base de datos de prueba local, como `tienda.db`, sea indexada por Git.

---

## 4. Instrucciones para Probar la Creación Automática desde Cero

Para verificar que la base de datos se genera sola al arrancar el servidor por primera vez, sigue estos pasos en tu computadora:

1. **Instalar Dependencias:**
   Abre una terminal en la carpeta raíz del proyecto (`tienda-zapatos`) y ejecuta:
   ```bash
   npm install
   ```

2. **Asegurar un Estado de Limpieza:**
   Verifica la carpeta raíz del proyecto. Si ves un archivo llamado `tienda.db`, **elimínalo** para simular la primera ejecución de un usuario que acaba de descargar el proyecto desde GitHub.

3. **Arrancar el Servidor:**
   Ejecuta el servidor con el siguiente comando en la terminal:
   ```bash
   npm start
   ```

4. **Verificar la Consola y el Filesystem:**
   - Observa la salida de la consola. Deberías ver los siguientes mensajes:
     ```text
     [Base de Datos] Conectando a la base de datos en: ...\tienda-zapatos\tienda.db
     [Base de Datos] El archivo de base de datos no existe. Se creará automáticamente.
     [Base de Datos] Conexión establecida con éxito.
     [Base de Datos] Tabla "users" verificada/creada correctamente.
     [Productos] Catálogo cargado con 8 productos.
     ===================================================
      Servidor de MorroShoes corriendo en el puerto 3000
      URL Local: http://localhost:3000
     ===================================================
     ```
   - Revisa la carpeta raíz de tu proyecto. Verás que ha aparecido el archivo `tienda.db` recién creado de forma automática.

5. **Probar la Aplicación:**
   - Abre tu navegador e ingresa a `http://localhost:3000`.
   - Registra un nuevo usuario en la pestaña "Registro".
   - Inicia sesión. Observa cómo cambian las opciones de la barra de navegación, mostrándote tu saludo personalizado y habilitando el carrito y el historial.
   - Explora un zapato (haz clic en él para abrir detalles en otra pestaña).
   - Elige un color y talla, agrégalo al carrito y regresa a la tienda principal.
   - Observa que el calzado que acabas de ver ahora se muestra al final de la tienda en tu **Historial de Calzados Revisados**.
   - Haz clic en tu carrito en el navbar, observa el calzado con su talla y color correspondientes, haz clic en "Proceder al Pago" y verás la factura emitida con éxito.
