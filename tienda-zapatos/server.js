const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// --- SISTEMA DE USUARIOS (ALMACENAMIENTO EN ARCHIVO) ---
// Reemplaza cualquier base de datos por un archivo JSON simple en /data/users.json.
// Permite persistencia básica entre reinicios sin depender de un motor de BD.
const usersPath = path.join(__dirname, 'data', 'users.json');
let users = [];

// Asegurar que la carpeta data exista
try {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
} catch (err) {
    console.error('[Usuarios] Error al asegurar carpeta data:', err.message);
}

// Cargar usuarios desde el archivo (si existe)
const loadUsers = () => {
    try {
        if (fs.existsSync(usersPath)) {
            const raw = fs.readFileSync(usersPath, 'utf8');
            users = JSON.parse(raw) || [];
            console.log(`[Usuarios] cargados ${users.length} usuarios desde data/users.json`);
        } else {
            users = [];
            fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
            console.log('[Usuarios] archivo data/users.json creado (vacío).');
        }
    } catch (err) {
        console.error('[Usuarios] Error al cargar users.json:', err.message);
        users = [];
    }
};

// Guardar usuarios en el archivo
const saveUsers = () => {
    try {
        fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    } catch (err) {
        console.error('[Usuarios] Error al guardar users.json:', err.message);
    }
};

// Inicializar carga
loadUsers();
// Token administrativo simple (cambiar en producción)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'morro-admin-token-2026';

// Utilidades
const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
};

const generateToken = (len = 32) => {
    return require('crypto').randomBytes(len).toString('hex');
};
const app = express();
const PORT = process.env.PORT || 3000;
// Cargar catálogo de productos
const productsPath = path.join(__dirname, 'data', 'products.json');
let products = [];
try {
    if (fs.existsSync(productsPath)) {
        const rawData = fs.readFileSync(productsPath, 'utf8');
        products = JSON.parse(rawData);
        console.log(`[Productos] Catálogo cargado con ${products.length} productos.`);
    } else {
        console.warn('[Productos] No se encontró data/products.json. Iniciando catálogo vacío.');
    }
} catch (error) {
    console.error('[Productos] Error al cargar productos:', error.message);
}

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(session({
    secret: 'morro-shoes-super-secret-key-2026',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // false porque es desarrollo local http
        maxAge: 24 * 60 * 60 * 1000 // 1 día
    }
}));

// Middleware para verificar autenticación en rutas privadas de API
const requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Acceso no autorizado. Por favor inicie sesión.' });
    }
};

// --- RUTAS DE AUTENTICACIÓN ---

// Estado de usuario
app.get('/api/user-status', (req, res) => {
    if (req.session && req.session.userId) {
        res.json({
            loggedIn: true,
            username: req.session.username
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// Registro de usuarios
app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    const usernameLower = username.toLowerCase();
    const emailLower = email.toLowerCase();

    // Validaciones básicas
    if (!isValidEmail(emailLower)) {
        return res.status(400).json({ error: 'Correo electrónico inválido.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    // Comprobar si el usuario o el email ya existen
    const existingUser = users.find(u => u.username.toLowerCase() === usernameLower || u.email.toLowerCase() === emailLower);
    if (existingUser) {
        return res.status(400).json({ error: 'El nombre de usuario o correo ya se encuentra registrado.' });
    }

    // Hashear la contraseña con bcryptjs
    bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
            return res.status(500).json({ error: 'Error al procesar la contraseña.' });
        }

        // Crear el nuevo usuario
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            username,
            email,
            password: hash
        };

        users.push(newUser);
        // Persistir en archivo
        saveUsers();

        // Iniciar sesión automáticamente
        req.session.userId = newUser.id;
        req.session.username = newUser.username;
        req.session.cart = [];
        req.session.history = [];

        res.status(201).json({ success: true, message: 'Usuario registrado e inicio de sesión exitoso.' });
    });
});

// Inicio de sesión
app.post('/api/login', (req, res) => {
    const { username, password } = req.body; // username puede ser nombre de usuario o correo electrónico

    if (!username || !password) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }

    const loginInputLower = username.toLowerCase();

    // Buscar coincidencia en username OR email
    const user = users.find(u => u.username.toLowerCase() === loginInputLower || u.email.toLowerCase() === loginInputLower);
    if (!user) {
        return res.status(400).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    // Comparar contraseña hasheada
    bcrypt.compare(password, user.password, (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Error al validar contraseña.' });
        }
        if (!result) {
            return res.status(400).json({ error: 'Usuario o contraseña incorrectos.' });
        }

        // Iniciar sesión
        req.session.userId = user.id;
        req.session.username = user.username;
        if (!req.session.cart) req.session.cart = [];
        if (!req.session.history) req.session.history = [];

        res.json({ success: true, message: 'Inicio de sesión exitoso.' });
    });
});

// --- RUTAS DE RESTABLECER CONTRASEÑA ---

// Solicitar restablecimiento (genera token y lo guarda en user)
app.post('/api/password-reset/request', (req, res) => {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
        return res.status(400).json({ error: 'Correo inválido.' });
    }

    const emailLower = email.toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === emailLower);

    // Por seguridad, no indicar si no existe; devolver éxito siempre
    if (!user) {
        return res.json({ success: true, message: 'Si el correo existe, se ha enviado un enlace de restablecimiento.' });
    }

    const token = generateToken(16);
    user.resetToken = token;
    user.resetExpires = Date.now() + (60 * 60 * 1000); // 1 hora
    saveUsers();

    console.log(`[PasswordReset] Token para ${user.email}: ${token}`);

    // En un entorno real se enviaría por email. Aquí devolvemos el token para pruebas.
    res.json({ success: true, message: 'Token de restablecimiento generado (ver registro del servidor).', token });
});

// Confirmar restablecimiento
app.post('/api/password-reset/confirm', (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'Token inválido o contraseña demasiado corta.' });
    }

    const user = users.find(u => u.resetToken === token && u.resetExpires && u.resetExpires > Date.now());
    if (!user) {
        return res.status(400).json({ error: 'Token inválido o expirado.' });
    }

    bcrypt.hash(newPassword, 10, (err, hash) => {
        if (err) return res.status(500).json({ error: 'Error al procesar la contraseña.' });

        user.password = hash;
        delete user.resetToken;
        delete user.resetExpires;
        saveUsers();

        res.json({ success: true, message: 'Contraseña restablecida correctamente.' });
    });
});

// --- RUTAS ADMIN ---
// Eliminar usuario por id (requiere header x-admin-token)
app.delete('/api/admin/users/:id', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (!token || token !== ADMIN_TOKEN) {
        return res.status(403).json({ error: 'Token admin inválido.' });
    }

    const id = parseInt(req.params.id);
    if (!id || isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

    const index = users.findIndex(u => u.id === id);
    if (index === -1) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const removed = users.splice(index, 1)[0];
    saveUsers();
    res.json({ success: true, message: `Usuario ${removed.username} eliminado.` });
});

// Cerrar sesión
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'No se pudo cerrar la sesión.' });
        }
        res.clearCookie('connect.sid');
        res.json({ success: true, message: 'Sesión cerrada exitosamente.' });
    });
});


// --- RUTAS DE PRODUCTOS ---

// Obtener catálogo con filtros y búsquedas
app.get('/api/products', (req, res) => {
    let filteredProducts = [...products];
    const { brand, gender, category, search } = req.query;

    if (brand && brand !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
    }

    if (gender && gender !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.gender.toLowerCase() === gender.toLowerCase());
    }

    if (category && category !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
        const query = search.toLowerCase().trim();
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.brand.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
        );
    }

    res.json(filteredProducts);
});

// Obtener producto por ID
app.get('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const product = products.find(p => p.id === id);

    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ error: 'Producto no encontrado.' });
    }
});


// --- RUTAS DE HISTORIAL (Visto recientemente) ---

app.get('/api/history', requireAuth, (req, res) => {
    req.session.history = req.session.history || [];
    // Mapear los IDs del historial a los productos completos para el frontend
    const historyProducts = req.session.history
        .map(id => products.find(p => p.id === id))
        .filter(Boolean); // Filtrar nulos si algún id no se encuentra
    res.json(historyProducts);
});

app.post('/api/history', requireAuth, (req, res) => {
    const { productId } = req.body;
    const id = parseInt(productId);

    if (!id || isNaN(id)) {
        return res.status(400).json({ error: 'ID de producto inválido.' });
    }

    req.session.history = req.session.history || [];
    
    // Quitar el id si ya existe para reposicionarlo al inicio
    req.session.history = req.session.history.filter(item => item !== id);
    // Añadir al inicio del historial
    req.session.history.unshift(id);
    
    // Limitar el historial a los últimos 6 productos
    if (req.session.history.length > 6) {
        req.session.history.pop();
    }

    res.json({ success: true, history: req.session.history });
});


// --- RUTAS DEL CARRITO DE COMPRAS ---

app.get('/api/cart', requireAuth, (req, res) => {
    req.session.cart = req.session.cart || [];
    res.json(req.session.cart);
});

// Añadir o actualizar elemento en carrito
app.post('/api/cart', requireAuth, (req, res) => {
    const { productId, color, size, quantity } = req.body;
    const id = parseInt(productId);
    const qty = parseInt(quantity) || 1;

    if (!id || isNaN(id)) {
        return res.status(400).json({ error: 'ID de producto inválido.' });
    }

    const product = products.find(p => p.id === id);
    if (!product) {
        return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    req.session.cart = req.session.cart || [];

    // Clave única en el carrito para identificar misma combinación de color/talla
    const cartItemKey = `${id}-${color || 'default'}-${size || 'default'}`;
    const existingIndex = req.session.cart.findIndex(item => item.key === cartItemKey);

    if (existingIndex > -1) {
        req.session.cart[existingIndex].quantity += qty;
    } else {
        req.session.cart.push({
            key: cartItemKey,
            id: product.id,
            name: product.name,
            brand: product.brand,
            price: product.price,
            image: product.image,
            color: color || product.colors[0],
            size: size || product.sizes[0],
            quantity: qty
        });
    }

    res.json({ success: true, cart: req.session.cart });
});

// Eliminar elemento del carrito por su clave única (key)
app.delete('/api/cart/:key', requireAuth, (req, res) => {
    const key = req.params.key;
    req.session.cart = req.session.cart || [];

    req.session.cart = req.session.cart.filter(item => item.key !== key);
    res.json({ success: true, cart: req.session.cart });
});

// Checkout - Realizar compra
app.post('/api/cart/checkout', requireAuth, (req, res) => {
    req.session.cart = req.session.cart || [];
    
    if (req.session.cart.length === 0) {
        return res.status(400).json({ error: 'El carrito está vacío.' });
    }

    // Generar un código de factura ficticio
    const invoiceNumber = `FAC-${Math.floor(100000 + Math.random() * 900000)}`;
    const total = req.session.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Vaciar el carrito
    req.session.cart = [];

    // Mensaje de factura solicitado
    res.json({
        success: true,
        message: `¡Factura emitida con éxito!\n\nNúmero de Factura: ${invoiceNumber}\nCliente: ${req.session.username}\nMonto Total: $${total.toFixed(2)}\n\nGracias por su compra en MorroShoes. Su pedido será despachado a la brevedad.`
    });
});


// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Servir la página de detalles para cualquier ruta no mapeada si se desea,
// pero al ser estática, Express static ya servirá /details.html
// Enrutar al index por defecto
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(` Servidor de MorroShoes corriendo en el puerto ${PORT}`);
    console.log(` URL Local: http://localhost:${PORT}`);
    console.log(`===================================================`);
});
