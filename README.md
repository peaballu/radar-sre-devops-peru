# Radar de guardia · SRE & DevOps Perú

Página web estática con una instantánea de vacantes de **SRE, DevOps y operaciones cloud** publicadas en **LinkedIn Perú** durante los últimos 7 días.

- Sitio publicado: <https://peaballu.github.io/radar-sre-devops-peru/>
- Página autocontenida: [`index.html`](index.html) (también funciona abriéndola con doble clic, sin servidor)
- Datos abiertos del corte: [`data.json`](data.json) · [`radar-sre-devops-peru.csv`](radar-sre-devops-peru.csv)

## Qué contiene

| Vista | Ruta | Contenido |
| --- | --- | --- |
| Vacantes | `#/vacantes` | 22 fichas con puesto, empresa, sueldo, stack y enlace directo; filtros por familia, modalidad, tecnología y texto; orden; detalle desplegable y exportación CSV de la vista. |
| Pulso semanal | `#/pulso` | Publicación por día, modalidad declarada y familia del rol. |
| Mapa de stack | `#/stack` | 78 tecnologías (224 asignaciones) en 9 grupos; cada etiqueta abre Vacantes con ese filtro. |
| Metodología | `#/metodologia` | Embudo de curaduría, consultas de Apify, reglas, límites y descargas. |

### El corte, en cifras

- **Fuente:** solo LinkedIn Perú, vía el Actor de Apify `valig/linkedin-jobs-scraper`.
- **Corte:** 22 dic 2026, 22:16 PET (23 dic 2026, 03:16 UTC).
- **Consultas:** `DevOps`, `SRE` y `Site Reliability Engineer`; ubicación `Peru`; ventana `datePosted: r604800` (últimos 7 días); `limit: 50` por consulta; tope de gasto `0.03 USD` por ejecución.
- **Embudo:** 150 resultados → 75 avisos únicos → 32 revisados a texto completo → 25 relevantes → **22 vacantes curadas de 16 empresas**.
- **Duplicados agrupados:** FullStack (misma oferta en Cusco, Lima e Iquitos; ficha principal Cusco) y Coforge (dos avisos del mismo puesto y equipo `#21013-18-1`; ficha principal `4504324101`).
- **Sueldo:** ninguna ofrece monto; las 22 muestran `No especificado`. Diez mencionan compensación de forma cualitativa, sin cifras.
- **Familias:** DevOps 11 · SRE 4 · DevSecOps 2 · CloudOps 2 · MLOps 2 · AIOps 1.

## Límites que conviene leer

- **Muestra acotada, no un censo.** Las tres consultas alcanzaron el tope de 50 resultados; existen más vacantes en LinkedIn Perú fuera de esta muestra.
- **Fechas sin hora.** LinkedIn expone el día y una antigüedad relativa. Los conteos por día usan la fecha tal como la entrega la fuente, sin corregirla por zona horaria. La serie 16–23 dic incluye 17 y 20 dic sin publicaciones en esta muestra.
- **Instantánea estática.** Los archivos se generaron una vez; no hay actualización automática y los enlaces a LinkedIn pueden caducar.
- **Curaduría editorial.** Los títulos visibles se acortaron o tradujeron; el título original, el ID y la fecha están en cada detalle. Los resúmenes y requisitos son síntesis; el stack solo incluye tecnologías nombradas en cada aviso.
- **Salvedad sobre Inetum.** El párrafo de «Misión» del aviso habla de pruebas ISTQB y testing ágil, en desacuerdo con sus requisitos DevOps/APIOps. Se conserva con una nota visible en el detalle y en el CSV.
- **Enlaces.** Todos apuntan a `https://pe.linkedin.com/jobs/view/…` (aviso directo). Los enlaces alternos de los duplicados se muestran en el detalle de su ficha.

## Estructura del repositorio

```text
build.js                 Valida la curaduría y genera los tres artefactos
index.html               Sitio autocontenido (CSS, JS, datos, fuentes y gráficos incrustados)
data.json                Datos del corte para reutilizar
radar-sre-devops-peru.csv  CSV completo: 22 filas × 17 columnas, UTF-8 con BOM
src/dataset.js           Única fuente de verdad de las 22 vacantes, consultas y grupos de stack
src/source-meta.json     Metadatos originales de Apify (75 avisos únicos; 25 relevantes)
src/index.template.html  Plantilla semántica de la interfaz
src/css/*.css            Estilos por vista y breakpoints (se concatenan en orden)
src/js/*.js              Aplicación por vistas, dentro de un único IIFE
src/fonts/               Subconjuntos woff2 de IBM Plex Sans/Mono + licencia OFL
vendor/charts.js         Gráficos SVG/HTML sin dependencias usado por el build
```

### Columnas del CSV

`puesto`, `empresa`, `ubicacion`, `modalidad`, `categoria`, `sueldo`, `stack`, `publicado`, `publicado_relativo`, `enlace`, `id`, `experiencia`, `contrato`, `resumen`, `nota_sueldo`, `nota_agrupacion`, `salvedad`.

El botón **Exportar CSV** de Vacantes descarga `radar-sre-devops-peru-vista.csv` con las filas que cumplen los filtros activos, en el orden visible. El botón lateral **Descargar CSV** descarga el corte completo.

## Reconstruir

Requiere Node.js (sin dependencias externas ni `npm install`):

```bash
node build.js
```

El build lee `src/dataset.js`, `src/source-meta.json`, la plantilla, los CSS/JS ordenados, las fuentes y `vendor/charts.js`; valida conteos, enlaces, etiquetas y totales; y reescribe `index.html`, `data.json` y `radar-sre-devops-peru.csv`.

Para actualizar el corte hay que editar `src/dataset.js` (y, si se cambiara la muestra, `src/source-meta.json` y las aserciones de conteo de `build.js`).

## Actualizar ofertas en tiempo real (últimas 2 semanas)

La página incluye el botón **Actualizar ofertas** (en **Vacantes** y en **Metodología**), conectado al workflow [`.github/workflows/refresh-jobs.yml`](.github/workflows/refresh-jobs.yml) y al script [`tools/refresh-jobs.cjs`](tools/refresh-jobs.cjs).

1. **Configurar el secret (una sola vez):** en GitHub ve a *Settings → Secrets and variables → Actions → New repository secret* y crea `APIFY_TOKEN` con tu token de Apify. El token nunca se guarda en el repositorio ni se pide en el navegador.
2. **Ejecutar desde GitHub Actions (sin token en el navegador):** abre el botón **Actualizar ofertas → Abrir en GitHub Actions**, elige el alcance (`ambos`, `peru`, `latam`), la ventana (`14` días por defecto = 2 semanas hasta hoy) y el máximo por consulta (`25`, `50` o `100`).
3. **Ejecutar directo desde el botón en la web (opcional):** pega un *fine-grained Personal Access Token* de GitHub con permiso `Actions: Read and write` sobre este repositorio. El modal dispara `workflow_dispatch`, muestra el progreso en vivo y ofrece un enlace de recarga sin caché al terminar.
4. **Qué actualiza el workflow:** genera `src/live-snapshot.json` (preservando la curaduría editorial de `src/dataset.js` para los IDs ya conocidos y extrayendo campos automáticamente para las ofertas nuevas), ejecuta `node build.js`, y publica `data.json`, `radar-sre-devops-peru.csv` e `index.html` en `main` para que GitHub Pages se actualice automáticamente.

También puedes probar el script localmente sin gastar créditos de Apify usando `--from-dir <carpeta-con-json>`.

## Créditos

- Tipografías **IBM Plex Sans** e **IBM Plex Mono**, © IBM Corp., bajo SIL Open Font License 1.1. Ver [`src/fonts/OFL.txt`](src/fonts/OFL.txt).
- Datos recolectados con el Actor de Apify [`valig/linkedin-jobs-scraper`](https://apify.com/valig/linkedin-jobs-scraper). LinkedIn es una marca de LinkedIn Corporation; esta página es un análisis independiente sin afiliación con LinkedIn ni con las empresas listadas.
