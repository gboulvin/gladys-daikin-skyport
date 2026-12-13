// Texts shown by the code (action messages, widget content): the SDK picks the
// language of the user among these keys.
export const MESSAGES = {
  notConfigured: {
    en: 'Enter your Daikin Skyport email and password first.',
    fr: "Renseignez d'abord l'email et le mot de passe Daikin Skyport.",
    de: 'Geben Sie zuerst E-Mail und Passwort von Daikin Skyport ein.',
    es: 'Introduzca primero el correo y la contraseña de Daikin Skyport.',
  },
  connected: (count) => ({
    en: `Connected: ${count} thermostat(s) found.`,
    fr: `Connecté : ${count} thermostat(s) trouvé(s).`,
    de: `Verbunden: ${count} Thermostat(e) gefunden.`,
    es: `Conectado: ${count} termostato(s) encontrado(s).`,
  }),
  refreshed: (count) => ({
    en: `${count} thermostat(s) refreshed.`,
    fr: `${count} thermostat(s) rafraîchi(s).`,
    de: `${count} Thermostat(e) aktualisiert.`,
    es: `${count} termostato(s) actualizado(s).`,
  }),
  loginFailed: {
    en: 'Could not connect to Daikin Skyport, check the integration logs.',
    fr: "Connexion à Daikin Skyport impossible, consultez les logs de l'intégration.",
    de: 'Verbindung zu Daikin Skyport nicht möglich, siehe Logs der Integration.',
    es: 'No se pudo conectar con Daikin Skyport, consulte los registros de la integración.',
  },
  modes: {
    off: { en: 'Off', fr: 'Arrêt', de: 'Aus', es: 'Apagado' },
    heat: { en: 'Heat', fr: 'Chauffage', de: 'Heizen', es: 'Calefacción' },
    cool: { en: 'Cool', fr: 'Climatisation', de: 'Kühlen', es: 'Refrigeración' },
    auto: { en: 'Auto', fr: 'Auto', de: 'Auto', es: 'Auto' },
  },
  states: {
    idle: { en: 'Idle', fr: 'Au repos', de: 'Bereit', es: 'En reposo' },
    heating: { en: 'Heating', fr: 'Chauffe', de: 'Heizt', es: 'Calentando' },
    cooling: { en: 'Cooling', fr: 'Refroidit', de: 'Kühlt', es: 'Enfriando' },
    fan: { en: 'Fan', fr: 'Ventilation', de: 'Lüfter', es: 'Ventilador' },
  },
};
