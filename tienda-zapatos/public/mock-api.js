(function() {
    // Solo interceptar si se ejecuta mediante el protocolo file:
    if (window.location.protocol !== 'file:') {
        return;
    }

    console.log('[Mock API] Detectado protocolo file://. Interceptando peticiones a la API.');

    // Catálogo de productos estático
    const products = [
      {
        "id": 1,
        "name": "Morro Runner X",
        "brand": "Nike",
        "price": 120.00,
        "image": "images/shoe_1.png",
        "category": "zapatillas deportivas",
        "gender": "Masculino",
        "colors": ["Negro", "Rojo", "Azul"],
        "sizes": [39, 40, 41, 42, 43, 44],
        "isNew": true,
        "description": "El Morro Runner X combina lo último en tecnología de amortiguación con un diseño aerodinámico de vanguardia. Ideal para corredores de alto rendimiento y uso diario intensivo. Ofrece una malla transpirable y suela con agarre multi-terreno.",
        "shippingDetails": "Envío gratis a todo el país. Entrega garantizada en un plazo de 24 a 48 horas hábiles."
      },
      {
        "id": 2,
        "name": "Urban Stealth",
        "brand": "Balenciaga",
        "price": 850.00,
        "image": "images/shoe_2.png",
        "category": "tenis",
        "gender": "Unisex",
        "colors": ["Negro", "Gris", "Blanco"],
        "sizes": [38, 39, 40, 41, 42, 43],
        "isNew": false,
        "description": "Una declaración de estilo urbano audaz. El Urban Stealth redefine los límites del calzado de lujo casual. Confeccionado con materiales de primera calidad y una silueta sobredimensionada característica de la marca, ofrece una comodidad sin precedentes.",
        "shippingDetails": "Envío nacional premium con seguro incluido. Tiempo estimado de entrega: 3 a 5 días hábiles."
      },
      {
        "id": 3,
        "name": "Classic SJM",
        "brand": "Adidas",
        "price": 95.00,
        "image": "images/shoe_1.png",
        "category": "tenis",
        "gender": "Masculino",
        "colors": ["Blanco", "Negro", "Azul Marino"],
        "sizes": [40, 41, 42, 43, 44],
        "isNew": true,
        "description": "El clásico que nunca pasa de moda. Diseñado originalmente para la cancha de tenis, el Classic SJM se ha convertido en un ícono del calzado urbano. Confección en cuero sintético resistente y suela de caucho vulcanizado para máxima tracción.",
        "shippingDetails": "Envío estándar gratis. Tiempo estimado de entrega: 2 a 3 días hábiles."
      },
      {
        "id": 4,
        "name": "RS21 Llanero",
        "brand": "RS21",
        "price": 45.00,
        "image": "images/shoe_2.png",
        "category": "zapatillas deportivas",
        "gender": "Masculino",
        "colors": ["Verde", "Gris", "Azul"],
        "sizes": [39, 40, 41, 42, 43],
        "isNew": false,
        "description": "Orgullo y diseño nacional. Los RS21 Llanero están diseñados para resistir los terrenos más exigentes del país. Cuentan con un sistema de ventilación superior y amortiguación de impacto reforzada en el talón.",
        "shippingDetails": "Envío disponible a nivel nacional por Zoom o Tealca. Costo de envío calculado en checkout."
      },
      {
        "id": 5,
        "name": "Morro Queen Heels",
        "brand": "Off-White",
        "price": 350.00,
        "image": "images/shoe_1.png",
        "category": "tacones",
        "gender": "Femenino",
        "colors": ["Rojo", "Negro", "Nude"],
        "sizes": [35, 36, 37, 38, 39, 40],
        "isNew": true,
        "description": "Elegancia disruptiva. Estos tacones de diseñador de Off-White combinan la alta costura con toques industriales y urbanos. Diseñados para destacar en eventos especiales, ofrecen una silueta única con el logotipo icónico en el tacón.",
        "shippingDetails": "Envío exprés gratuito con empaque de lujo de edición limitada. Entrega en 24-48 horas."
      },
      {
        "id": 6,
        "name": "Puma Velocity",
        "brand": "Puma",
        "price": 110.00,
        "image": "images/shoe_2.png",
        "category": "zapatillas deportivas",
        "gender": "Femenino",
        "colors": ["Rosa", "Gris", "Blanco"],
        "sizes": [36, 37, 38, 39, 40],
        "isNew": false,
        "description": "Estilo dinámico y máximo confort. El calzado de entrenamiento Puma Velocity ofrece una amortiguación excepcional con tecnología NITRO FOAM, haciéndolo extremadamente ligero y reactivo para tus entrenamientos diarios.",
        "shippingDetails": "Envío gratuito a todo el país. Entrega en 24-48 horas hábiles."
      },
      {
        "id": 7,
        "name": "Off-White Industrial Low",
        "brand": "Off-White",
        "price": 420.00,
        "image": "images/shoe_1.png",
        "category": "tenis",
        "gender": "Unisex",
        "colors": ["Blanco", "Negro", "Amarillo"],
        "sizes": [38, 39, 40, 41, 42, 43],
        "isNew": true,
        "description": "Una de las piezas más cotizadas de la moda urbana. Estos tenis incorporan los icónicos detalles de cremallera de plástico y gráficos industriales característicos del legendario diseñador Virgil Abloh. Hechos en Italia con piel vacuna de primera calidad.",
        "shippingDetails": "Envío nacional premium con seguro incluido y certificado de autenticidad."
      },
      {
        "id": 8,
        "name": "Classic Leather Pink",
        "brand": "Adidas",
        "price": 80.00,
        "image": "images/shoe_2.png",
        "category": "tenis",
        "gender": "Femenino",
        "colors": ["Rosa Pastel", "Blanco"],
        "sizes": [36, 37, 38, 39, 40],
        "isNew": false,
        "description": "Calzado casual diseñado para el día a día. Con un acabado suave en rosa pastel y cuero de alta calidad, combina la simplicidad clásica de Adidas con un toque de color elegante y femenino.",
        "shippingDetails": "Envío estándar gratis. Tiempo estimado de entrega: 2 a 3 días hábiles."
      }
    ];

    // Helpers de LocalStorage
    const getStorage = (key, defaultVal = []) => {
        try {
            const val = localStorage.getItem(key);
            return val ? JSON.parse(val) : defaultVal;
        } catch(e) {
            return defaultVal;
        }
    };
    const setStorage = (key, val) => {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch(e) {}
    };

    // Reemplazar fetch
    const originalFetch = window.fetch;
    window.fetch = async function(resource, options = {}) {
        let url = typeof resource === 'string' ? resource : resource.url;
        
        // Si url es relativa al origen o absoluta
        if (url.startsWith('http://') || url.startsWith('https://')) {
            try {
                const parsedUrl = new URL(url);
                url = parsedUrl.pathname + parsedUrl.search;
            } catch(e) {}
        }

        // Dividir URL en path y query params
        let pathname = url;
        let searchParams = new URLSearchParams();
        if (url.includes('?')) {
            const parts = url.split('?');
            pathname = parts[0];
            searchParams = new URLSearchParams(parts[1]);
        }
        
        const method = (options.method || 'GET').toUpperCase();
        const body = options.body ? JSON.parse(options.body) : null;

        console.log(`[Mock API Request] ${method} ${pathname}`);

        // Helper para crear respuesta mock
        const makeResponse = (data, status = 200) => {
            return new Response(JSON.stringify(data), {
                status: status,
                headers: { 'Content-Type': 'application/json' }
            });
        };

        // --- ENRUTADO DE MOCKS ---

        // 1. Estado de usuario
        if (pathname === '/api/user-status') {
            const currentUser = localStorage.getItem('currentUser');
            if (currentUser) {
                return makeResponse({ loggedIn: true, username: currentUser });
            } else {
                return makeResponse({ loggedIn: false });
            }
        }

        // 2. Registro
        if (pathname === '/api/register' && method === 'POST') {
            const { username, email, password } = body;
            if (!username || !email || !password) {
                return makeResponse({ error: 'Todos los campos son obligatorios.' }, 400);
            }

            const users = getStorage('users', []);
            const userExists = users.some(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase());
            if (userExists) {
                return makeResponse({ error: 'El nombre de usuario o correo ya se encuentra registrado.' }, 400);
            }

            // Guardar usuario
            users.push({ username, email, password });
            setStorage('users', users);

            // Iniciar sesión
            localStorage.setItem('currentUser', username);
            setStorage('cart', []);
            setStorage('history', []);

            return makeResponse({ success: true, message: 'Usuario registrado e inicio de sesión exitoso.' }, 201);
        }

        // 3. Inicio de sesión
        if (pathname === '/api/login' && method === 'POST') {
            const { username, password } = body;
            if (!username || !password) {
                return makeResponse({ error: 'Todos los campos son obligatorios.' }, 400);
            }

            const users = getStorage('users', []);
            const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === username.toLowerCase());
            
            if (!user || user.password !== password) {
                return makeResponse({ error: 'Usuario o contraseña incorrectos.' }, 400);
            }

            localStorage.setItem('currentUser', user.username);
            return makeResponse({ success: true, message: 'Inicio de sesión exitoso.' });
        }

        // 4. Cerrar sesión
        if (pathname === '/api/logout' && method === 'POST') {
            localStorage.removeItem('currentUser');
            return makeResponse({ success: true, message: 'Sesión cerrada exitosamente.' });
        }

        // 5. Productos (Lista y Filtros)
        if (pathname === '/api/products') {
            const brand = searchParams.get('brand');
            const gender = searchParams.get('gender');
            const category = searchParams.get('category');
            const search = searchParams.get('search');

            let filtered = [...products];

            if (brand && brand !== 'all') {
                filtered = filtered.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
            }
            if (gender && gender !== 'all') {
                filtered = filtered.filter(p => p.gender.toLowerCase() === gender.toLowerCase());
            }
            if (category && category !== 'all') {
                filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
            }
            if (search) {
                const query = search.toLowerCase().trim();
                filtered = filtered.filter(p => 
                    p.name.toLowerCase().includes(query) || 
                    p.brand.toLowerCase().includes(query) ||
                    p.description.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query)
                );
            }

            return makeResponse(filtered);
        }

        // 6. Producto individual
        if (pathname.startsWith('/api/products/')) {
            const id = parseInt(pathname.substring('/api/products/'.length));
            const product = products.find(p => p.id === id);
            if (product) {
                return makeResponse(product);
            } else {
                return makeResponse({ error: 'Producto no encontrado.' }, 404);
            }
        }

        // 7. Historial (Obtener)
        if (pathname === '/api/history' && method === 'GET') {
            const historyIds = getStorage('history', []);
            const historyProducts = historyIds
                .map(id => products.find(p => p.id === id))
                .filter(Boolean);
            return makeResponse(historyProducts);
        }

        // 8. Historial (Agregar)
        if (pathname === '/api/history' && method === 'POST') {
            const { productId } = body;
            const id = parseInt(productId);
            if (!id) return makeResponse({ error: 'ID inválido.' }, 400);

            let history = getStorage('history', []);
            history = history.filter(item => item !== id);
            history.unshift(id);
            if (history.length > 6) {
                history.pop();
            }
            setStorage('history', history);
            return makeResponse({ success: true, history });
        }

        // 9. Carrito (Obtener)
        if (pathname === '/api/cart' && method === 'GET') {
            const cart = getStorage('cart', []);
            return makeResponse(cart);
        }

        // 10. Carrito (Agregar/Modificar)
        if (pathname === '/api/cart' && method === 'POST') {
            const { productId, color, size, quantity } = body;
            const id = parseInt(productId);
            const qty = parseInt(quantity) || 1;

            const product = products.find(p => p.id === id);
            if (!product) return makeResponse({ error: 'Producto no encontrado' }, 404);

            let cart = getStorage('cart', []);
            const cartItemKey = `${id}-${color || 'default'}-${size || 'default'}`;
            const existingIndex = cart.findIndex(item => item.key === cartItemKey);

            if (existingIndex > -1) {
                cart[existingIndex].quantity += qty;
            } else {
                cart.push({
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
            setStorage('cart', cart);
            return makeResponse({ success: true, cart });
        }

        // 11. Carrito (Eliminar)
        if (pathname.startsWith('/api/cart/') && method === 'DELETE') {
            const key = pathname.substring('/api/cart/'.length);
            let cart = getStorage('cart', []);
            cart = cart.filter(item => item.key !== key);
            setStorage('cart', cart);
            return makeResponse({ success: true, cart });
        }

        // 12. Checkout
        if (pathname === '/api/cart/checkout' && method === 'POST') {
            const cart = getStorage('cart', []);
            if (cart.length === 0) {
                return makeResponse({ error: 'El carrito está vacío.' }, 400);
            }
            const currentUser = localStorage.getItem('currentUser') || 'Cliente';
            const invoiceNumber = `FAC-${Math.floor(100000 + Math.random() * 900000)}`;
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            // Vaciar carrito
            setStorage('cart', []);

            return makeResponse({
                success: true,
                message: `¡Factura emitida con éxito!\n\nNúmero de Factura: ${invoiceNumber}\nCliente: ${currentUser}\nMonto Total: $${total.toFixed(2)}\n\nGracias por su compra en MorroShoes. Su pedido será despachado a la brevedad.`
            });
        }

        // Si es otro recurso, delegar a la petición original
        return originalFetch(resource, options);
    };
})();
