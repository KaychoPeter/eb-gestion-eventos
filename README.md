# EB Eventos — gestor de eventos

Aplicación web (PWA) para gestionar eventos: registro de **ventas, gastos e inventario** desde el móvil (funciona sin conexión), con **dashboard visual**, **informe post-evento** y **lista de compra sugerida** para el siguiente evento.

## Estructura del proyecto

```
01.EB-gestionEventos/
├── app/            # código de la aplicación (lo único que se publica en GitHub Pages)
├── datos/          # ⛔ PRIVADO — copia maestra de tus datos (un JSON por evento + catálogo)
├── migracion/      # ⛔ PRIVADO — material bruto exportado de ChatGPT
├── informes/       # ⛔ PRIVADO — informes descargados de la app
└── servidor.ps1    # servidor local para probar la app en el PC
```

Las carpetas privadas están en `.gitignore`: **tus cifras nunca se suben a internet**.

## Ciclo de trabajo de cada evento

1. **Antes del evento (PC o móvil):** crea el evento en la app, revisa el catálogo de productos y apunta el *stock inicial* en la pestaña **Stock**.
2. **Durante el evento (móvil):** pestaña **Vender** — un toque por venta. Los gastos que surjan, en **Gastos**. Todo funciona sin cobertura.
3. **Al cerrar:** haz el recuento final en **Stock** (la merma se calcula sola).
4. **Informe:** en **Más → Generar informe** tienes el resumen, los puntos de mejora y la lista de compra para el siguiente evento. Descárgalo y guárdalo en `informes/`.
5. **En casa (PC):** en el móvil, **Más → Exportar evento actual** (compártetelo por correo/WhatsApp). En el PC, abre la app y usa **Más → Importar archivo**. Después, **Más → Guardar todo en la carpeta** (conectando la carpeta `datos/` la primera vez) para actualizar la copia maestra.

## Instalar la app en el móvil

1. Abre la URL de GitHub Pages en el navegador del móvil (Chrome o Safari).
2. Menú → **Añadir a pantalla de inicio** (o "Instalar aplicación").
3. Ábrela una vez con internet para que se guarde; a partir de ahí funciona sin conexión.

## Probar en el PC

```powershell
powershell -ExecutionPolicy Bypass -File servidor.ps1
# → http://localhost:8123
```

## Análisis con Claude Code

Los archivos de `datos/` son JSON legibles. Abre Claude Code en esta carpeta y pídele lo que necesites: comparativas entre eventos, informes a medida, previsiones de compra, etc.

## Migración desde ChatGPT

Guarda en `migracion/` el export de ChatGPT (Ajustes → Controles de datos → Exportar datos) o el texto copiado de las conversaciones del project, y pide a Claude Code que extraiga los eventos a `datos/`.
