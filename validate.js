import { z } from 'zod';

//CODIGO ESQUEMA
export const peliculaSchema = z.object({
  titulo: z
    .string({ error: 'El título es obligatorio y debe ser texto' })
    .trim()
    .min(1, 'El título no puede estar vacío')
    .max(100),
  genero: z
    .string({ error: 'El género es obligatorio y debe ser texto' })
    .trim()
    .min(1, 'El género no puede estar vacío')
    .max(50),
});

export const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) {
    return res.status(400).json({
      mensaje: 'Datos inválidos',
      errores: r.error.issues.map((i) => ({
        campo: i.path.join('.'),
        mensaje: i.message,
      })),
    });
  }
  req.body = r.data; // ya limpio (con trim)
  next();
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
