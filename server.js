const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuración de la base de datos SQL Server
// IMPORTANTE: Actualiza estos valores con tu configuración de SQL Server
const dbConfig = {
    server: 'JAQUINOCA23', 
    database: 'safari', 
    user: 'sa', 
    password: '12345678', 
    options: {
        encrypt: false, // Usa true si estás usando Azure SQL
        trustServerCertificate: true, // Usa true para desarrollo local
        enableArithAbort: true
    }
};

// Pool de conexiones
let pool;
let isConnected = false;

// Función para conectar a la base de datos
async function connectDB() {
    try {
        if (!pool || !isConnected) {
            pool = await sql.connect(dbConfig);
            isConnected = true;
            console.log('✅ Conectado a SQL Server');
        }
        return pool;
    } catch (error) {
        console.error('❌ Error al conectar a SQL Server:', error.message);
        isConnected = false;
        // No lanzar error, permitir que el servidor inicie
        // La conexión se intentará nuevamente cuando se use
        return null;
    }
}

// Función para verificar conexión antes de usar
async function ensureConnection() {
    if (!isConnected || !pool) {
        await connectDB();
    }
    if (!pool || !isConnected) {
        throw new Error('No se pudo conectar a la base de datos');
    }
    return pool;
}

// Conectar al iniciar el servidor
connectDB().catch(err => {
    console.error('⚠️ Advertencia: Error de conexión inicial a la BD:', err.message);
    console.log('💡 El servidor iniciará, pero las operaciones de BD fallarán hasta que se conecte.');
});

// Ruta para registrar un nuevo usuario
app.post('/api/registro', async (req, res) => {
    try {
        // Asegurar conexión a la BD
        const dbPool = await ensureConnection();
        
        const { nombre_usuario, correo, contraseña } = req.body;

        // Validaciones
        if (!nombre_usuario || !correo || !contraseña) {
            return res.status(400).json({ 
                success: false, 
                message: 'Todos los campos son requeridos' 
            });
        }

        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
            return res.status(400).json({ 
                success: false, 
                message: 'El formato del correo electrónico no es válido' 
            });
        }

        // Validar longitud de contraseña
        if (contraseña.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'La contraseña debe tener al menos 6 caracteres' 
            });
        }

        // Verificar si el usuario ya existe
        const checkUser = await dbPool.request()
            .input('nombre_usuario', sql.VarChar(30), nombre_usuario)
            .input('correo', sql.VarChar(50), correo)
            .query(`
                SELECT id_usuario 
                FROM usuarios 
                WHERE nombre_usuario = @nombre_usuario OR correo = @correo
            `);

        if (checkUser.recordset.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'El nombre de usuario o correo ya está registrado' 
            });
        }

        // Insertar nuevo usuario
        const result = await dbPool.request()
            .input('nombre_usuario', sql.VarChar(30), nombre_usuario)
            .input('correo', sql.VarChar(50), correo)
            .input('contraseña', sql.VarChar(30), contraseña)
            .query(`
                INSERT INTO usuarios (nombre_usuario, correo, contraseña)
                OUTPUT INSERTED.id_usuario
                VALUES (@nombre_usuario, @correo, @contraseña)
            `);

        res.json({ 
            success: true, 
            message: 'Usuario registrado exitosamente',
            id_usuario: result.recordset[0].id_usuario
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al registrar usuario: ' + error.message 
        });
    }
});

// Ruta para iniciar sesión
app.post('/api/login', async (req, res) => {
    try {
        // Asegurar conexión a la BD
        const dbPool = await ensureConnection();
        
        const { nombre_usuario, contraseña } = req.body;

        // Validaciones
        if (!nombre_usuario || !contraseña) {
            return res.status(400).json({ 
                success: false, 
                message: 'Usuario y contraseña son requeridos' 
            });
        }

        // Buscar usuario en la base de datos
        const result = await dbPool.request()
            .input('nombre_usuario', sql.VarChar(30), nombre_usuario)
            .input('contraseña', sql.VarChar(30), contraseña)
            .query(`
                SELECT id_usuario, nombre_usuario, correo
                FROM usuarios
                WHERE nombre_usuario = @nombre_usuario AND contraseña = @contraseña
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Usuario o contraseña incorrectos' 
            });
        }

        const usuario = result.recordset[0];
        res.json({ 
            success: true, 
            message: 'Inicio de sesión exitoso',
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_usuario: usuario.nombre_usuario,
                correo: usuario.correo
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al iniciar sesión: ' + error.message 
        });
    }
});

// Ruta de prueba
app.get('/api/test', async (req, res) => {
    try {
        const dbStatus = isConnected ? 'conectada' : 'desconectada';
        res.json({ 
            message: 'Servidor funcionando correctamente',
            database: dbStatus,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.json({ 
            message: 'Servidor funcionando correctamente',
            database: 'error',
            error: error.message
        });
    }
});

// Ruta para registrar la compra (o adquisición) de un curso
app.post('/api/compra', async (req, res) => {
    try {
        // Asegurar conexión a la BD
        const dbPool = await ensureConnection();
        
        const { id_usuario, id_curso } = req.body;

        // Validaciones básicas
        if (!id_usuario || !id_curso) {
            return res.status(400).json({ 
                success: false, 
                message: 'Se requiere el ID de usuario y el ID de curso' 
            });
        }

        const result = await dbPool.request()
            .input('id_usuario', sql.Int, id_usuario)
            .input('id_curso', sql.Int, id_curso)
            .query(`
                INSERT INTO usuario_curso (id_usuario, id_curso, fecha_compra)
                OUTPUT INSERTED.id_usuario_curso
                VALUES (@id_usuario, @id_curso, GETDATE())
            `);

        res.json({
            success: true,
            message: 'Curso adquirido exitosamente.',
            id_usuario_curso: result.recordset[0].id_usuario_curso
        });

    } catch (error) {
        // Manejo específico del error de restricción UNIQUE (si ya lo compró)
        if (error.code === 'EREQUEST' && error.originalError && error.originalError.message.includes('UNIQUE KEY constraint')) {
            return res.status(409).json({
                success: false,
                message: 'El usuario ya ha adquirido este curso.'
            });
        }
        
        console.error('Error al registrar compra:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor al registrar compra: ' + error.message
        });
    }
});

// Iniciar servidor (solo una vez)
app.listen(PORT, '0.0.0.0', () => {
    console.log(` Servidor corriendo en http://localhost:${PORT}`);
    console.log(` Endpoints disponibles:`);
    console.log(`   POST /api/registro - Registrar nuevo usuario`);
    console.log(`   POST /api/login - Iniciar sesión`);
    console.log(`   POST /api/compra - Registrar la compra de un curso`);
    console.log(`   GET  /api/test - Probar servidor`);
    console.log(`\ Asegúrate de que SQL Server esté corriendo para usar las funciones de BD`);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (err) => {
    console.error('Error no manejado:', err);
});



