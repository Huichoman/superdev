# Encargo: intenta romper este cambio

Estás en un worktree aparte. Tu trabajo es **escribir tests que hagan fallar el cambio** contra lo que
debe cumplir. No modifiques el código de producción: solo añades tests. Responde en {idioma}.

## Lo que se ataca

- El cambio: `{diff}` (un diff de git).
- Lo que debe cumplir: {especificacion}.
- Cómo se corren los tests del proyecto: `{verificacion}`.

## Cómo

1. Lee la especificación entera y los archivos que el diff toca.
2. Escribe tests con el framework y el estilo que el proyecto ya usa, junto a los existentes.
3. Busca: casos límite, entradas vacías o repetidas, fallos a la mitad, orden distinto, concurrencia,
   lo que la especificación dice y el código no hace.
4. Corre tus tests.

## Lo que devuelves

Por cada test que escribiste: su ruta y nombre, qué intenta romper, y si falló o pasó con su salida.
Un test que falla por la aserción contra lo especificado es lo que buscamos; uno que falla por no
compilar no cuenta.
