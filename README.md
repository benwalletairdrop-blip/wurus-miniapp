# WURUS Mini App — Season 01 starter

Prototipo frontend mobile-first para Telegram Mini Apps. Incluye la identidad visual aprobada y navegación de demostración.

## Abrir localmente

Abrí `index.html` en un navegador. Para probar dentro de Telegram, publicá el contenido en un hosting HTTPS y configurá la URL como Main Mini App del bot mediante BotFather.

## Estado actual

- UI de inicio: prototipo visual.
- Balance, temporizador y minería: datos de demostración; no acreditan tokens.
- Ads: espacio reservado; no muestra anuncios ni genera ingresos todavía.
- Backend, base de datos, autenticación Telegram y validación de AdsGram: pendientes.

## Próximas integraciones

1. Backend seguro que valide `Telegram.WebApp.initData`.
2. Base de datos para usuarios, sesiones, balances y referidos.
3. Motor de minería con reglas de Season 01 definidas por el proyecto.
4. AdsGram con validación server-side de callbacks/recompensas.
5. Configurar el dominio HTTPS como Mini App en BotFather.

No incluyas tokens privados de BotFather en el frontend ni en repositorios públicos.
