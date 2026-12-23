# Sacristía

Curso de formación para **sacristanes católicos**, con una parte de formación general de la Iglesia y una parte específica para quienes sirven en las comunidades del **Camino Neocatecumenal**.

## Objetivo

Que el sacristán conozca, comprenda y viva su servicio: qué prepara, por qué se prepara así y cómo cuidar con reverencia todo lo que se usa en la liturgia.

## Estructura del curso

### Parte I · Formación general de la Iglesia

| # | Módulo |
|---|--------|
| 00 | El ministerio del sacristán |
| 01 | El templo y sus espacios |
| 02 | Vasos y objetos sagrados |
| 03 | Vestiduras y colores litúrgicos |
| 04 | Libros litúrgicos |
| 05 | El año litúrgico |
| 06 | La Santa Misa: estructura y preparación |
| 07 | Sacramentos y otras celebraciones |
| 08 | Cuidado, limpieza y conservación |
| 09 | Normativa litúrgica |

### Parte II · Camino Neocatecumenal

| # | Módulo |
|---|--------|
| 10 | Introducción al Camino Neocatecumenal |
| 11 | La celebración de la Palabra |
| 12 | La Eucaristía en las comunidades |
| 13 | Preparación de la sala y del espacio celebrativo |
| 14 | La Vigilia Pascual y el Triduo |
| 15 | Laudes, penitenciales y otras celebraciones |
| 16 | Arte, canto y estética en el Camino |

El detalle de cada módulo está en [`curso/`](curso/).

## Organización del repositorio

```
sacristia/
├── curso/
│   ├── parte-1-formacion-general/
│   └── parte-2-camino-neocatecumenal/
├── glosario/        # términos litúrgicos de la A a la Z
├── recursos/        # fuentes, documentos de referencia, listas de verificación
└── CLAUDE.md        # guía para trabajar el proyecto con Claude Code
```

## Sitio web

Sitio estático (HTML + Tailwind CDN + JavaScript, sin compilar).

- `index.html`: portada del curso.
- `preparado.html`: así debe quedar la credencia, cómo se prepara, cómo se purifica y cómo se cuidan los paños (`data/escenas.json` y `data/purificacion.json`).
- `elementos.html`: fichas de los elementos (`data/elementos.json`).
- `practica.html`: quiz.
- `sacristia.html`: dónde se guarda cada cosa en la sacristía del Camino (`data/sacristia.json`).
- `fuentes.html`: bibliografía y números citados (`data/fuentes.json`).
- Al entrar hay que elegir *Misa universal* o *Camino Neocatecumenal* y solo se muestra lo de esa celebración. En los datos, `modo` dice a cuál pertenece algo (sin `modo`, a las dos) y `porModo` da el texto propio de cada una. Cada indicación lleva `fuente`; lo no confirmado lleva `"verificar": true`.
- Cada vez que cambie `assets/js/app.js`, hay que cambiar también el `?v=` con que lo cargan las páginas HTML; si no, quien ya visitó el sitio recibe la página nueva con el código antiguo y no funciona.
- `assets/img/`: fotos ya comprimidas.
- `tools/optimizar_imagenes.py`: compresión ligera de fotos (1600 px, JPEG calidad 82, sin EXIF ni GPS, omite duplicados):

  ```
  python tools/optimizar_imagenes.py <carpeta_origen> assets/img/<tema> <prefijo>
  ```

Para verlo en local: `npx live-server --port=5510`.

## Fuentes principales

- Instrucción General del Misal Romano (IGMR)
- Ceremonial de los Obispos
- Instrucción *Redemptionis Sacramentum* (2004)
- Código de Derecho Canónico
- Catecismo de la Iglesia Católica
- Estatutos del Camino Neocatecumenal (aprobación definitiva, 2008)
- Normas de la Conferencia Episcopal de Chile

## Estado

✅ Curso básico completo.
