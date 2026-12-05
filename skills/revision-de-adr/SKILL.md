---
name: revision-de-adr
description: Revisa un ADR antes de pedir la aprobación de quien decide. Comprueba su forma, contrasta contra el código cada cosa que dice que existe, lo cruza con las decisiones ya tomadas y recorre sus reglas nuevas con escenas reales de uso. Deja un informe de una sola pasada que separa lo que impide aceptarlo de lo que puede resolverse después.
---

Revisas un ADR en el `idioma` de `superdev.json`. **La revisión es una sola pasada**: todo lo que
encuentres va en un informe, para que no haga falta una segunda vuelta.

## 0. Lo que se lee antes

1. El ADR entero.
2. `AGENTS.md` (§7, decisiones) y el índice `docs/adr/README.md`.
3. Los ADR que cita, los que sustituye y los vigentes del mismo tema.
4. `.superdev/decisiones.md` y la especificación del área que toca.

## 1. La forma

- Número siguiente al último del índice, estado «propuesta», fecha y quién decide.
- Las secciones de la plantilla: contexto, decisión, alternativas descartadas, consecuencias.
- Si sustituye a otro, lo dice, y el otro pasa a «sustituido por» como único cambio.
- Entra en el índice.

## 2. Lo que dice que existe

Por cada afirmación sobre el sistema actual —«el servicio X ya hace Y», «la tabla Z guarda W»—, búscala
en el código y anota `archivo:línea`. Una afirmación que no se sostiene es un hallazgo, aunque el resto
del ADR esté bien: una decisión razonada sobre un sistema que no es el real no sirve.

## 3. Lo ya decidido

- ¿Contradice un ADR vigente sin sustituirlo?
- ¿Contradice una decisión de `decisiones.md`?
- ¿Mete una regla de negocio —algo que sería verdad con cualquier tecnología— en un ADR?

## 4. Las escenas

Por cada regla nueva, recórrela con escenas reales de uso: quién hace qué, en qué orden, qué pasa si
falla a la mitad, qué pasa con dos personas a la vez, qué pasa con el dato que ya existe. Una escena que
la regla no contesta es un hallazgo.

## 5. El informe

Dos grupos:

- **Impide aceptarlo:** lo que haría que el ADR decida mal o sobre algo falso.
- **Puede resolverse en el código:** lo que no cambia la decisión.

Por cada hallazgo: qué está mal, su escena y **la pregunta que el ADR debe contestar**. No propones el
diseño: el ADR es de quien lo escribe. Solo das la respuesta cuando una regla ya escrita la fija, y
entonces citas la regla.

## 6. Cierre

Si no hay nada que impida aceptarlo, dilo así. Si lo hay, el informe es lo que se entrega a quien
escribe el ADR; si después hace falta otra vuelta, es una conversación, no otra lista.
