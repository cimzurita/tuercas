# Tuercas

Juego de cartas para el celular: cada quien arma un robot con chatarra y gana quien junte primero **4 piezas sanas** (cabeza, torso, brazos y ruedas; la pieza universal cuenta como la que falte). Se juega contra la computadora o en línea con amigos, de 2 a 6 jugadores.

## Cartas (69)

| Carta | Cuántas | Qué hace |
|---|---|---|
| Pieza (4 colores + universal) | 5 por color, 1 universal | Va en tu robot si no tienes esa pieza |
| Óxido (4 colores + total) | 4 por color, 1 total | En una pieza de otro robot: la oxida; con un segundo óxido se cae; si tenía aceite, solo se lo quita |
| Aceite (4 colores + superaceite) | 4 por color, 4 superaceites | En tu pieza: quita el óxido o la protege; con dos queda blindada |
| Imán | 3 | Atrae una pieza de otro robot que tú no tengas |
| Intercambio | 3 | Cambia una pieza tuya por una de otro robot |
| Cortocircuito | 2 | El óxido de tus piezas salta a las piezas limpias de otro robot |
| Tormenta eléctrica | 1 | Todos pasan sus cartas a la izquierda |
| Reciclaje | 2 | Toma la última carta de la pila de descarte |

En tu turno juegas una carta o descartas de 1 a 3, y robas hasta tener 3.

## Archivos

- `engine.js`: reglas, computadora (distraída, normal y experta), vistas por asiento y repeticiones. Sin pantalla.
- `art.js`: dibujos SVG de las cartas y del robot.
- `index.html`: la página: partida, tutorial, salas en línea (PeerJS), espectadores, revancha y repeticiones.
- `cuenta.js`: vive en el repositorio `juegos` (la página central) y se carga con `../juegos/cuenta.js`.
- `avatar.js`, `voz.js`, `supabase-config.js`: compartidos con Monstruos del Clóset y Tercia (se editan en Monstruos y se copian).
- `tools/simular.js`: `node tools/simular.js 3000` juega partidas entre computadoras y revisa que no se pierdan cartas y que las repeticiones coincidan.

## Versión

`VERSION` en `sw.js` (`tuercas-vN`) y `APP_VERSION` en `index.html` deben coincidir; se suben juntas en cada publicación.

## Cuentas, ranking y logros

Usa el mismo proyecto de Supabase que Monstruos del Clóset y Tercia; el esquema vive en `supabase/esquema.sql` del repositorio de Monstruos y acepta los tres juegos. Los logros de Tuercas (en `cuenta.js`) salen de las hazañas que anota `engine.js`: `tumba`, `blinda`, `iman`, `cambio`, `corto`, `tormenta`, y al ganar `limpio`, `blindado`, `universal`, `rapido` y `remata`. Como en los otros juegos, solo cuentan las partidas sin la computadora.
