import express from 'express';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Permite recibir y procesar datos en formato JSON
app.use(express.json());

// ========================================
// RUTA PRINCIPAL
// ========================================

app.get('/', (req, res) => {
  res.status(200).json({
    mensaje: 'API de películas funcionando correctamente',
  });
});

// ========================================
// VERIFICAR CONEXIÓN A LA BASE DE DATOS
// ========================================

app.get('/conexion', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.status(200).json({
      mensaje: 'Conexión a MariaDB exitosa',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al conectar con la base de datos',
    });
  }
});

// ========================================
// GET: CONSULTAR TODAS LAS PELÍCULAS
// ========================================

app.get('/peliculas', async (req, res) => {
  try {
    const [peliculas] = await pool.query('SELECT * FROM peliculas');

    if (peliculas.length === 0) {
      return res.status(404).json({
        mensaje: 'No hay películas registradas',
      });
    }

    res.status(200).json(peliculas);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al consultar las películas',
    });
  }
});

// ========================================
// GET: BUSCAR PELÍCULA POR ID O TÍTULO
// ========================================

app.get('/peliculas/:filtro', async (req, res) => {
  try {
    const filtro = req.params.filtro.trim();

    // Validar que el filtro no esté vacío
    if (!filtro) {
      return res.status(400).json({
        mensaje: 'El filtro no puede estar vacío',
      });
    }

    let peliculas;

    // Convertir el filtro a número
    const id = Number(filtro);

    // Si es un entero positivo, buscar por ID
    if (Number.isInteger(id) && id > 0) {
      [peliculas] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [
        id,
      ]);
    } else {
      // Si no es un ID válido, buscar por título
      [peliculas] = await pool.query(
        'SELECT * FROM peliculas WHERE LOWER(titulo) LIKE ?',
        [`%${filtro.toLowerCase()}%`],
      );
    }

    if (peliculas.length === 0) {
      return res.status(404).json({
        mensaje: 'No se encontraron películas',
      });
    }

    res.status(200).json(peliculas);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al buscar películas',
    });
  }
});

// ========================================
// POST: REGISTRAR UNA PELÍCULA
// ========================================

app.post('/peliculas', async (req, res) => {
  try {
    const { titulo, genero } = req.body;

    // Validar campos obligatorios
    if (!titulo || !genero) {
      return res.status(400).json({
        mensaje: 'El título y el género son obligatorios',
      });
    }

    // Validar tipos de datos
    if (typeof titulo !== 'string' || typeof genero !== 'string') {
      return res.status(400).json({
        mensaje: 'El título y el género deben ser texto',
      });
    }

    // Validar contenido y longitud
    if (
      !titulo.trim() ||
      titulo.trim().length > 100 ||
      !genero.trim() ||
      genero.trim().length > 50
    ) {
      return res.status(400).json({
        mensaje: 'El título o el género tienen un formato inválido',
      });
    }

    // Insertar película en la base de datos
    const [resultado] = await pool.query(
      'INSERT INTO peliculas (titulo, genero) VALUES (?, ?)',
      [titulo.trim(), genero.trim()],
    );

    res.status(201).json({
      mensaje: 'Película registrada correctamente',
      pelicula: {
        id: resultado.insertId,
        titulo: titulo.trim(),
        genero: genero.trim(),
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al registrar la película',
    });
  }
});

// ========================================
// PUT: ACTUALIZAR UNA PELÍCULA
// ========================================

app.put('/peliculas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, genero } = req.body;

    // Convertir el ID a número
    const idNumero = Number(id);

    // Validar ID
    if (!Number.isInteger(idNumero) || idNumero <= 0) {
      return res.status(400).json({
        mensaje: 'El ID debe ser un entero positivo',
      });
    }

    // Validar campos obligatorios
    if (!titulo || !genero) {
      return res.status(400).json({
        mensaje: 'El título y el género son obligatorios',
      });
    }

    // Validar tipos de datos
    if (typeof titulo !== 'string' || typeof genero !== 'string') {
      return res.status(400).json({
        mensaje: 'El título y el género deben ser texto',
      });
    }

    // Validar contenido y longitud
    if (
      !titulo.trim() ||
      titulo.trim().length > 100 ||
      !genero.trim() ||
      genero.trim().length > 50
    ) {
      return res.status(400).json({
        mensaje: 'El título o el género tienen un formato inválido',
      });
    }

    // Verificar que la película exista
    const [peliculas] = await pool.query(
      'SELECT id FROM peliculas WHERE id = ?',
      [idNumero],
    );

    if (peliculas.length === 0) {
      return res.status(404).json({
        mensaje: 'Película no encontrada',
      });
    }

    // Actualizar los datos
    await pool.query(
      'UPDATE peliculas SET titulo = ?, genero = ? WHERE id = ?',
      [titulo.trim(), genero.trim(), idNumero],
    );

    res.status(200).json({
      mensaje: 'Película actualizada correctamente',
      pelicula: {
        id: idNumero,
        titulo: titulo.trim(),
        genero: genero.trim(),
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al actualizar la película',
    });
  }
});

// ========================================
// DELETE: ELIMINAR UNA PELÍCULA
// ========================================

app.delete('/peliculas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Convertir el ID a número
    const idNumero = Number(id);

    // Validar ID
    if (!Number.isInteger(idNumero) || idNumero <= 0) {
      return res.status(400).json({
        mensaje: 'El ID debe ser un entero positivo',
      });
    }

    // Eliminar película
    const [resultado] = await pool.query('DELETE FROM peliculas WHERE id = ?', [
      idNumero,
    ]);

    // Verificar si se eliminó algún registro
    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: 'Película no encontrada',
      });
    }

    res.status(200).json({
      mensaje: 'Película eliminada correctamente',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al eliminar la película',
    });
  }
});

// ========================================
// MANEJO DE ERRORES DE JSON
// ========================================

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      mensaje: 'El formato JSON enviado no es válido',
    });
  }

  next(error);
});

// ========================================
// INICIAR SERVIDOR
// ========================================

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
