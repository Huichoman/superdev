# 0001. Registrar las decisiones de arquitectura como ADR

**Estado:** aceptada · **Fecha:** <fecha de inicio del proyecto> · **Decide:** <quién>

## Contexto

Una decisión de arquitectura que vive solo en una conversación se pierde, y una que se edita después de
tomada borra la razón por la que se tomó. Hace falta saber, meses después, qué se decidió, por qué y qué
se descartó.

## Decisión

- Cada decisión de arquitectura se escribe como un ADR en `docs/adr/`, numerado, con la forma de
  [la plantilla](plantilla.md), y entra en el índice de [README.md](README.md).
- **Un ADR aceptado no se edita.** Si la decisión cambia, se escribe uno nuevo que dice a cuál
  sustituye, y el viejo pasa a «sustituido por NNNN» —ese es el único cambio que admite—.
- La prueba para saber si algo es un ADR: *si cambiaras de lenguaje, de nube y de herramientas, ¿sigue
  siendo verdad?* Si sigue siéndolo, es una regla de negocio y no va aquí.

## Alternativas descartadas

- **Decisiones en el README o en un documento único que se edita:** pierde la historia y la razón.
- **Sin registro:** cada decisión se vuelve a discutir cuando alguien no estuvo.

## Consecuencias

Escribir un ADR cuesta minutos y evita reabrir lo decidido. `session-close` comprueba que ningún ADR
aceptado se haya editado.
