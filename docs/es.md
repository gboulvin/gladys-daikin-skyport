# Daikin Skyport

Termostatos Daikin ONE+ (Skyport): temperatura, consigna, modo y ventilador

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Daikin Skyport** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**, introduzca el correo y la contraseña de su cuenta Daikin ONE y guarde. Los termostatos se controlan a través de la nube de Daikin (Skyport no tiene API local), por lo que se necesita conexión a internet. El intervalo de actualización es de 5 minutos por defecto (mínimo 1 minuto). **Probar la conexión** comprueba la cuenta.

## Uso

Abra la pestaña **Descubrimiento**: se listan todos los termostatos de la cuenta, añada los que quiera. Cada termostato expone la temperatura interior y exterior, la humedad interior, la consigna (10 a 32 °C, aplicada a la consigna de calefacción o de frío según el modo actual y mantenida sobre el programa), el modo (0 apagado, 1 calor, 2 frío, 3 auto), el estado de funcionamiento (0 reposo, 1 calentando, 2 enfriando, 3 ventilador) y el ventilador (0 auto, 1 encendido, 2 programa, más la velocidad 0 baja, 1 media, 2 alta).

## Escenas y paneles

**Disparadores**: _Modo del termostato cambiado_ y _Estado del termostato cambiado_ (calentando, enfriando, ventilador, reposo), con filtros y variables. **Acciones**: _Ajustar el modo del termostato_, _Ajustar la consigna del termostato_ y _Actualizar los termostatos_. **Widget**: _Termostatos_ muestra temperatura, consigna, modo y estado, con un botón para actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-daikin-skyport/issues).
