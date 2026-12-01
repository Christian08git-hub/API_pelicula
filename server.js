import express from 'express';
import { pool } from './db.js';

import {
    idSchema,
    peliculaSchema,
    filtroPeliculasSchema,
    validate
} from './validate.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());


// ===================================
// GET: Obtener todas las películas
// ===================================

app.get(
    '/peliculas',
    validate(filtroPeliculasSchema, 'query'),
    async (req, res) => {
        try {
            const { titulo, genero } = req.validated;

            let sql = `
                SELECT id, titulo, genero
                FROM peliculas
                WHERE 1 = 1
            `;

            const valores = [];

            if (titulo) {
                sql += ' AND titulo LIKE ?';
                valores.push(`%${titulo}%`);
            }

            if (genero) {
                sql += ' AND genero = ?';
                valores.push(genero);
            }

            const [filas] = await pool.execute(sql, valores);

            res.json(filas);

        } catch (error) {
            console.error(error);
            res.status(500).json({
                mensaje: 'Error al consultar las películas'
            });
        }
    }
);


// ===================================
// GET: Obtener película por ID
// ===================================

app.get(
    '/peliculas/:id',
    validate(idSchema, 'params'),
    async (req, res) => {
        try {
            const { id } = req.validated;

            const [filas] = await pool.execute(
                'SELECT id, titulo, genero FROM peliculas WHERE id = ?',
                [id]
            );

            if (filas.length === 0) {
                return res.status(404).json({
                    mensaje: 'Película no encontrada'
                });
            }

            res.json(filas[0]);

        } catch (error) {
            console.error(error);
            res.status(500).json({
                mensaje: 'Error al consultar la película'
            });
        }
    }
);


// ===================================
// POST: Registrar una película
// ===================================

app.post(
    '/peliculas',
    validate(peliculaSchema, 'body'),
    async (req, res) => {
        try {
            const { titulo, genero } = req.validated;

            const [resultado] = await pool.execute(
                'INSERT INTO peliculas (titulo, genero) VALUES (?, ?)',
                [titulo, genero]
            );

            res.status(201).json({
                mensaje: 'Película registrada correctamente',
                pelicula: {
                    id: resultado.insertId,
                    titulo,
                    genero
                }
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                mensaje: 'Error al registrar la película'
            });
        }
    }
);


// ===================================
// PUT: Actualizar una película
// ===================================

app.put(
    '/peliculas/:id',

    // Primero valida el ID de la URL
    validate(idSchema, 'params'),

    // Después valida el contenido del body
    validate(peliculaSchema, 'body'),

    async (req, res) => {
        try {
            const { id, titulo, genero } = req.validated;

            // Comprobar si la película existe
            const [peliculas] = await pool.execute(
                'SELECT id FROM peliculas WHERE id = ?',
                [id]
            );

            if (peliculas.length === 0) {
                return res.status(404).json({
                    mensaje: 'No existe una película con ese ID'
                });
            }

            // Actualizar los datos
            await pool.execute(
                `UPDATE peliculas
                 SET titulo = ?, genero = ?
                 WHERE id = ?`,
                [titulo, genero, id]
            );

            res.json({
                mensaje: 'Película actualizada correctamente',
                pelicula: {
                    id,
                    titulo,
                    genero
                }
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                mensaje: 'Error al actualizar la película'
            });
        }
    }
);


// ===================================
// DELETE: Eliminar una película
// ===================================

app.delete(
    '/peliculas/:id',
    validate(idSchema, 'params'),
    async (req, res) => {
        try {
            const { id } = req.validated;

            const [resultado] = await pool.execute(
                'DELETE FROM peliculas WHERE id = ?',
                [id]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: 'Película no encontrada'
                });
            }

            res.json({
                mensaje: 'Película eliminada correctamente'
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                mensaje: 'Error al eliminar la película'
            });
        }
    }
);


// ===================================
// Manejo de errores
// ===================================

app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            mensaje: 'El JSON enviado no es válido'
        });
    }

    console.error(error);

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});
