import express from 'express';
import pool from './db.js';

const app = express();

app.use(express.json());

// ======================================
// RUTA PRINCIPAL
// ======================================

app.get('/', (req, res) => {
  res.send('API de películas funcionando correctamente');
});

// ======================================
// COMPROBAR CONEXIÓN
// ======================================

app.get('/conexion', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      mensaje: 'Conexión exitosa con MariaDB',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error de conexión con la base de datos',
    });
  }
});

// ======================================
// GET: CONSULTAR TODAS LAS PELÍCULAS
// ======================================

app.get('/peliculas', async (req, res) => {
  try {
    const [filas] = await pool.query('SELECT * FROM peliculas');

    res.json(filas);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al consultar las películas',
    });
  }
});

// ======================================
// GET: BUSCAR PELÍCULA POR ID
// ======================================

app.get('/peliculas/id/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Comprobar que el ID sea un número entero positivo
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        mensaje: 'El ID debe ser un número entero positivo',
      });
    }

    const [filas] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [
      id,
    ]);

    if (filas.length === 0) {
      return res.status(404).json({
        mensaje: 'Película no encontrada',
      });
    }

    res.json(filas[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al consultar la película por ID',
    });
  }
});

// ======================================
// GET: BUSCAR PELÍCULA POR NOMBRE
// ======================================

app.get('/peliculas/nombre/:titulo', async (req, res) => {
  try {
    const { titulo } = req.params;

    // Comprobar que el título no esté vacío
    if (!titulo.trim()) {
      return res.status(400).json({
        mensaje: 'El título no puede estar vacío',
      });
    }

    const [filas] = await pool.query(
      'SELECT * FROM peliculas WHERE titulo LIKE ?',
      [`%${titulo}%`],
    );

    if (filas.length === 0) {
      return res.status(404).json({
        mensaje: 'No se encontraron películas con ese título',
      });
    }

    res.json(filas);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al buscar la película por nombre',
    });
  }
});

// ======================================
// POST: REGISTRAR UNA PELÍCULA
// ======================================

app.post('/peliculas', async (req, res) => {
  try {
    const { titulo, genero } = req.body;

    // Comprobar campos obligatorios
    if (!titulo || !genero) {
      return res.status(400).json({
        mensaje: 'El título y el género son obligatorios',
      });
    }

    // Comprobar que sean cadenas de texto
    if (typeof titulo !== 'string' || typeof genero !== 'string') {
      return res.status(400).json({
        mensaje: 'El título y el género deben ser texto',
      });
    }

    // Comprobar espacios y longitud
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

// ======================================
// PUT: ACTUALIZAR UNA PELÍCULA
// ======================================

app.put('/peliculas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, genero } = req.body;

    // Comprobar ID
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        mensaje: 'El ID debe ser un número entero positivo',
      });
    }

    // Comprobar campos obligatorios
    if (!titulo || !genero) {
      return res.status(400).json({
        mensaje: 'El título y el género son obligatorios',
      });
    }

    // Comprobar tipos de datos
    if (typeof titulo !== 'string' || typeof genero !== 'string') {
      return res.status(400).json({
        mensaje: 'El título y el género deben ser texto',
      });
    }

    // Comprobar contenido y longitud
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

    // Comprobar si existe la película
    const [peliculas] = await pool.query(
      'SELECT id FROM peliculas WHERE id = ?',
      [id],
    );

    if (peliculas.length === 0) {
      return res.status(404).json({
        mensaje: 'Película no encontrada',
      });
    }

    // Actualizar película
    await pool.query(
      `UPDATE peliculas
             SET titulo = ?, genero = ?
             WHERE id = ?`,
      [titulo.trim(), genero.trim(), id],
    );

    res.json({
      mensaje: 'Película actualizada correctamente',
      pelicula: {
        id,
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

// ======================================
// DELETE: ELIMINAR UNA PELÍCULA
// ======================================

app.delete('/peliculas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Comprobar ID
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        mensaje: 'El ID debe ser un número entero positivo',
      });
    }

    const [resultado] = await pool.query('DELETE FROM peliculas WHERE id = ?', [
      id,
    ]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: 'Película no encontrada',
      });
    }

    res.json({
      mensaje: 'Película eliminada correctamente',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al eliminar la película',
    });
  }
});

// ======================================
// INICIAR SERVIDOR
// ======================================

app.listen(3000, () => {
  console.log('Servidor corriendo en el puerto 3000');
});
