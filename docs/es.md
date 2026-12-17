# Fjordkraft / Fortum Norge

Precios spot de la electricidad más el margen de su proveedor, para contratos «spot + margen» de Fjordkraft / Fortum Norge.

## Instalación

Busque **Fjordkraft / Fortum Norge** en la tienda de integraciones externas y haga clic en **Instalar**.

## Configuración

Los precios vienen del servicio gratuito [hvakosterstrommen.no](https://www.hvakosterstrommen.no/strompris-api) (precios spot de Nord Pool): sin cuenta ni contraseña. La integración **no** inicia sesión en su cuenta de Fjordkraft.

- **Zona de precio** (NO1 a NO5): la zona de su hogar.
- **Margen (øre/kWh)**: el påslag de su contrato, sin IVA.
- **IVA**: incluido (25 %) o excluido. La zona NO4 está exenta.
- **Intervalo de actualización**: de 60 a 3600 segundos.

El botón **Probar el servicio de precios** comprueba la conexión. Solo Noruega, acceso cloud (requiere internet).

## Uso

El dispositivo _Fjordkraft / Fortum Norge (spot + margin)_ expone el precio actual, el precio spot actual, el precio siguiente y la media del día, en NOK/kWh con historial. Añádalo a su panel como cualquier dispositivo.

## Escenas y paneles

- **Disparador** _Nivel de precio cambiado_: se emite cuando el precio pasa a bajo, normal o alto respecto a la media del día (menos del 80 %, más del 120 %). Variables: `level`, `previous_level`, `price`, `average`, `area`.
- **Disparador** _Precios de mañana publicados_: una vez al día, hacia las 13 h. Variables: `date`, `average`, `min`, `max`, `area`.
- **Acción** _Actualizar los precios_: lee los precios ahora; salidas `price`, `level`, `area`.
- **Widget** _Precio de la electricidad_: precio actual, nivel, curva de hoy y botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/issues).
