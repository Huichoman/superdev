---
name: registrar-tropiezo
description: Records in docs/tropiezos.md a tool or stack error that already cost time and is solved and verified, with its literal symptom, cause and fix, under its tool. Checks first that it is not already recorded. Use it when closing a session or right after solving a stumble.
---

Registras un tropiezo en `docs/tropiezos.md`, en el `idioma` de `superdev.json`.

## 1. ¿Va aquí?

Solo si se cumplen las tres:

- **Está resuelto y comprobado**: la solución se probó y funcionó. Lo que sigue abierto va a
  `.superdev/deuda.md`.
- **Es de una herramienta o del stack**, no un defecto del código del proyecto (eso se arregla) ni una
  decisión (eso va a un ADR o a `decisiones.md`).
- **Le puede volver a pasar a alguien**, en este proyecto o en otro con un stack parecido.

## 2. ¿Ya está?

Busca el síntoma en el archivo: el mensaje de error literal o su parte distintiva. Si ya hay una
entrada, **se corrige esa** —se añade la variante, se precisa la causa— en lugar de escribir otra.

## 3. La entrada

Bajo la sección de su herramienta (`## Git`, `## Docker`, `## Prisma`…); si no existe, se crea. Con
esta forma y nada más:

```markdown
### <El síntoma literal: el mensaje de error o lo que se ve en pantalla>

**Causa:** <por qué pasa, en una o dos frases>.

**Qué se hace:** <el comando o el cambio que lo resuelve, tal como se comprobó>.
```

- **El título es el síntoma, no la explicación**: es lo que alguien va a buscar cuando le pase.
- **Sin narrar la sesión** en que ocurrió, y sin nombres de personas ni del proyecto: cada entrada se
  lee sola y se puede llevar a otro proyecto.
- Si la solución depende de una versión, se dice cuál.

## 4. Cierre

Enseña la entrada escrita y en qué sección quedó.
