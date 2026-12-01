import { z } from 'zod';

// Validación del ID recibido por la URL
export const idSchema = z.object({
    id: z.coerce.number()
        .int('El ID debe ser un número entero')
        .positive('El ID debe ser mayor que cero')
});

// Reglas para registrar o actualizar una película
export const peliculaSchema = z.object({
    titulo: z.string()
        .trim()
        .min(1, 'El título es obligatorio')
        .max(100, 'El título no puede superar los 100 caracteres'),

    genero: z.string()
        .trim()
        .min(1, 'El género es obligatorio')
        .max(50, 'El género no puede superar los 50 caracteres')
});

// Reglas para filtrar películas
export const filtroPeliculasSchema = z.object({
    titulo: z.string()
        .trim()
        .min(1, 'El título de búsqueda no puede estar vacío')
        .max(100)
        .optional(),

    genero: z.string()
        .trim()
        .min(1, 'El género no puede estar vacío')
        .max(50)
        .optional()
});

// Middleware reutilizable
export const validate = (schema, source = 'body') => {
    return (req, res, next) => {
        const resultado = schema.safeParse(req[source]);

        if (!resultado.success) {
            return res.status(400).json({
                mensaje: 'Datos inválidos',
                errores: resultado.error.issues.map(error => ({
                    campo: error.path.join('.'),
                    mensaje: error.message
                }))
            });
        }

        // Conservamos los datos validados por otros middlewares
        req.validated = {
            ...(req.validated || {}),
            ...resultado.data
        };

        next();
    };
};


//ESTURCTURA EJEMPLO DE LOS VALORES DENTRO DEL ESQUEMA

/*
Esquema para registrar un producto

export const productoSchema = z.object({
-----------------------------------------------------------

Texto obligatorio, elimina espacios y limita su longitud

    nombre: z.string()
        .trim()
        .min(1, 'El nombre es obligatorio')
        .max(100, 'Máximo 100 caracteres'),
-----------------------------------------------------------

        Texto obligatorio para describir el producto

    descripcion: z.string()
        .trim()
        .min(1, 'La descripción es obligatoria')
        .max(250, 'Máximo 250 caracteres'),
-----------------------------------------------------------

Texto que debe cumplir el formato de correo

    correo: z.string()
        .trim()
        .email('Correo inválido'),
-----------------------------------------------------------

Número que debe ser entero y mayor que cero
    cantidad: z.coerce.number()
        .int('La cantidad debe ser entera')
        .min(0, 'La cantidad no puede ser negativa'),
-----------------------------------------------------------

Número que puede tener decimales y no ser negativo

    precio: z.coerce.number()
        .min(0, 'El precio no puede ser negativo'),
-----------------------------------------------------------

Texto que debe coincidir con uno de los valores permitidos

    categoria: z.enum(['Tecnologia', 'Hogar', 'Oficina'], {
        error: 'Categoría inválida'
    }),
-----------------------------------------------------------

Booleano opcional

    activo: z.boolean().optional()
});
-----------------------------------------------------------
*/
