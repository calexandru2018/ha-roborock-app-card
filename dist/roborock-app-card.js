/**
 * Roborock App Card: a dashboard card for Home Assistant's Roborock integration, laid out like a robot vacuum app.
 * It finds every entity from the vacuum you choose and shows only what the robot offers. No scripts or helpers needed.
 * Not affiliated with Roborock. MIT licence.
 */
const VERSION = '0.1.4';

// Russian picks one of three noun forms after a number (1, 2–4, 5+).
const ruPl = (n, a, b, c) => { const d = n % 10, e = n % 100; return d === 1 && e !== 11 ? a : d >= 2 && d <= 4 && (e < 12 || e > 14) ? b : c; };
// Words Home Assistant does not provide. States and options are translated by Home Assistant itself (hass.formatEntityState).
// The card's language follows Home Assistant (hass.language); any language not here falls back to English.
const TEXT = {
  en: {
    tabs: { clean: 'Clean', dock: 'Dock', care: 'Care', more: 'More' },
    modes: { home: 'Whole home', rooms: 'Rooms', zone: 'Zone', goto: 'Go to' },
    mode: 'Cleaning mode', suction: 'Suction', water: 'Mop level', passes: 'Passes', routines: 'Routines',
    startHome: 'Clean the whole home', startRooms: (n) => `Clean ${n} room${n > 1 ? 's' : ''}`, pickRooms: 'Pick the rooms to clean', startZone: 'Clean this zone',
    drawZone: 'Draw a rectangle on the map', smallZone: 'Draw a larger rectangle', startGoto: 'Go to this spot', pickSpot: 'Tap a spot on the map',
    pause: 'Pause', resume: 'Resume', stop: 'Stop', toDock: 'Return to dock', confirm: 'Tap again to confirm', rotate: 'Rotate', noMap: 'No map available', loading: 'Loading the map…',
    busy: 'You can start another clean when this one is finished.', needDock: 'The robot has to be in its dock.', calibrate: 'Send the robot to its dock once, so the card can line up the map.',
    dockEmpty: 'Empty bin', dockWash: 'Wash mop', dockDry: 'Dry mop', left: (t) => `${t} left`, clean: 'Clean water tank', dirty: 'Dirty water tank', ok: 'OK', cleanBad: 'Empty or missing', dirtyBad: 'Full or missing',
    parts: { main: 'Main brush', side: 'Side brush', filter: 'Filter', sensors: 'Sensors', strainer: 'Dock strainer' }, hoursLeft: (h) => `About ${h} h left`, usesLeft: (h) => `About ${h} uses left`, due: 'Due now', reset: 'Reset',
    lastTime: 'Last cleaning time', lastArea: 'Last cleaning area', total: 'Total', cleans: (n) => `${n} cleans`,
    locate: 'Find the robot', volume: 'Volume', remote: 'Remote control', remoteEye: 'To prevent accidental damage, keep an eye on the robot.', drive: 'Start driving', driveEnd: 'Stop driving', driveWait: 'Getting ready…', driveHold: 'Hold a button to move. Let go to stop.',
    driveOut: 'The robot leaves the dock by itself.', driveDry: 'This stops the mop drying.', driveNo: 'Not available right now.', spot: 'Spot clean', dir: { up: 'Forward', left: 'Turn left', right: 'Turn right', round: 'Turn around' },
    sent: 'Sent to the robot', failed: 'The robot did not accept it', notFound: 'Choose a vacuum from the Roborock integration.', offline: 'Not reachable',
    form: { entity: 'Vacuum', name: 'Name', rotation: 'Map rotation', remote_control: 'Remote control (experimental)' }, formHelp: { remote_control: 'Drive the robot by hand. Tested on one model only. Stay next to the robot.' },
  },
  pt: {
    tabs: { clean: 'Limpar', dock: 'Base', care: 'Manutenção', more: 'Mais' },
    modes: { home: 'Casa toda', rooms: 'Divisões', zone: 'Zona', goto: 'Ir para' },
    mode: 'Modo de limpeza', suction: 'Sucção', water: 'Nível da mopa', passes: 'Passagens', routines: 'Rotinas',
    startHome: 'Limpar a casa toda', startRooms: (n) => `Limpar ${n} ${n > 1 ? 'divisões' : 'divisão'}`, pickRooms: 'Escolha as divisões a limpar', startZone: 'Limpar esta zona',
    drawZone: 'Desenhe um retângulo no mapa', smallZone: 'Desenhe um retângulo maior', startGoto: 'Ir para este sítio', pickSpot: 'Toque num sítio do mapa',
    pause: 'Pausa', resume: 'Continuar', stop: 'Parar', toDock: 'Voltar à base', confirm: 'Toque outra vez para confirmar', rotate: 'Rodar', noMap: 'Mapa indisponível', loading: 'A carregar o mapa…',
    busy: 'Pode começar outra limpeza quando esta terminar.', needDock: 'O robô tem de estar na base.', calibrate: 'Envie o robô à base uma vez, para o cartão alinhar o mapa.',
    dockEmpty: 'Esvaziar depósito', dockWash: 'Lavar mopa', dockDry: 'Secar mopa', left: (t) => `Faltam ${t}`, clean: 'Depósito da água limpa', dirty: 'Depósito da água suja', ok: 'OK', cleanBad: 'Vazio ou em falta', dirtyBad: 'Cheio ou em falta',
    parts: { main: 'Escova principal', side: 'Escova lateral', filter: 'Filtro', sensors: 'Sensores', strainer: 'Filtro da base' }, hoursLeft: (h) => `Faltam cerca de ${h} h`, usesLeft: (h) => `Faltam cerca de ${h} utilizações`, due: 'Está na altura', reset: 'Repor',
    lastTime: 'Duração da última limpeza', lastArea: 'Área da última limpeza', total: 'Total', cleans: (n) => `${n} limpezas`,
    locate: 'Encontrar o robô', volume: 'Volume', remote: 'Comando', remoteEye: 'Para evitar danos, mantenha o robô à vista.', drive: 'Começar a conduzir', driveEnd: 'Parar de conduzir', driveWait: 'A preparar…', driveHold: 'Mantenha um botão premido para mover. Largue para parar.',
    driveOut: 'O robô sai da base sozinho.', driveDry: 'Isto para a secagem da mopa.', driveNo: 'Não disponível neste momento.', spot: 'Limpar aqui', dir: { up: 'Avançar', left: 'Virar à esquerda', right: 'Virar à direita', round: 'Dar meia-volta' },
    sent: 'Enviado ao robô', failed: 'O robô não aceitou', notFound: 'Escolha um aspirador da integração Roborock.', offline: 'Sem ligação',
    form: { entity: 'Aspirador', name: 'Nome', rotation: 'Rotação do mapa', remote_control: 'Comando (experimental)' }, formHelp: { remote_control: 'Conduzir o robô à mão. Testado apenas num modelo. Fique junto do robô.' },
  },
  fr: {
    tabs: { clean: 'Nettoyer', dock: 'Base', care: 'Entretien', more: 'Plus' },
    modes: { home: 'Toute la maison', rooms: 'Pièces', zone: 'Zone', goto: 'Aller à' },
    mode: 'Mode de nettoyage', suction: 'Aspiration', water: 'Niveau de serpillière', passes: 'Passages', routines: 'Routines',
    startHome: 'Nettoyer toute la maison', startRooms: (n) => `Nettoyer ${n} pièce${n > 1 ? 's' : ''}`, pickRooms: 'Choisissez les pièces à nettoyer', startZone: 'Nettoyer cette zone',
    drawZone: 'Dessinez un rectangle sur la carte', smallZone: 'Dessinez un rectangle plus grand', startGoto: 'Aller à cet endroit', pickSpot: 'Touchez un endroit sur la carte',
    pause: 'Pause', resume: 'Reprendre', stop: 'Arrêter', toDock: 'Retour à la base', confirm: 'Touchez encore pour confirmer', rotate: 'Pivoter', noMap: 'Aucune carte disponible', loading: 'Chargement de la carte…',
    busy: 'Vous pourrez lancer un autre nettoyage une fois celui-ci terminé.', needDock: 'Le robot doit être sur sa base.', calibrate: 'Envoyez le robot à sa base une fois, pour que la carte puisse s’aligner.',
    dockEmpty: 'Vider le bac', dockWash: 'Laver la serpillière', dockDry: 'Sécher la serpillière', left: (t) => `${t} restant`, clean: 'Réservoir d’eau propre', dirty: 'Réservoir d’eau sale', ok: 'OK', cleanBad: 'Vide ou absent', dirtyBad: 'Plein ou absent',
    parts: { main: 'Brosse principale', side: 'Brosse latérale', filter: 'Filtre', sensors: 'Capteurs', strainer: 'Filtre de la base' }, hoursLeft: (h) => `Environ ${h} h restantes`, usesLeft: (h) => `Environ ${h} utilisations restantes`, due: 'À faire maintenant', reset: 'Réinitialiser',
    lastTime: 'Durée du dernier nettoyage', lastArea: 'Surface du dernier nettoyage', total: 'Total', cleans: (n) => `${n} nettoyages`,
    locate: 'Localiser le robot', volume: 'Volume', remote: 'Télécommande', remoteEye: 'Pour éviter tout dommage, gardez le robot à l’œil.', drive: 'Commencer à conduire', driveEnd: 'Arrêter de conduire', driveWait: 'Préparation…', driveHold: 'Maintenez un bouton pour avancer. Relâchez pour arrêter.',
    driveOut: 'Le robot quitte la base tout seul.', driveDry: 'Cela interrompt le séchage de la serpillière.', driveNo: 'Non disponible pour le moment.', spot: 'Nettoyage localisé', dir: { up: 'Avancer', left: 'Tourner à gauche', right: 'Tourner à droite', round: 'Faire demi-tour' },
    sent: 'Envoyé au robot', failed: 'Le robot ne l’a pas accepté', notFound: 'Choisissez un aspirateur de l’intégration Roborock.', offline: 'Injoignable',
    form: { entity: 'Aspirateur', name: 'Nom', rotation: 'Rotation de la carte', remote_control: 'Télécommande (expérimental)' }, formHelp: { remote_control: 'Conduire le robot à la main. Testé sur un seul modèle. Restez près du robot.' },
  },
  es: {
    tabs: { clean: 'Limpiar', dock: 'Base', care: 'Mantenimiento', more: 'Más' },
    modes: { home: 'Toda la casa', rooms: 'Habitaciones', zone: 'Zona', goto: 'Ir a' },
    mode: 'Modo de limpieza', suction: 'Succión', water: 'Nivel de fregado', passes: 'Pasadas', routines: 'Rutinas',
    startHome: 'Limpiar toda la casa', startRooms: (n) => `Limpiar ${n} ${n > 1 ? 'habitaciones' : 'habitación'}`, pickRooms: 'Elige las habitaciones a limpiar', startZone: 'Limpiar esta zona',
    drawZone: 'Dibuja un rectángulo en el mapa', smallZone: 'Dibuja un rectángulo más grande', startGoto: 'Ir a este punto', pickSpot: 'Toca un punto del mapa',
    pause: 'Pausa', resume: 'Reanudar', stop: 'Detener', toDock: 'Volver a la base', confirm: 'Toca otra vez para confirmar', rotate: 'Girar', noMap: 'Mapa no disponible', loading: 'Cargando el mapa…',
    busy: 'Podrás iniciar otra limpieza cuando esta termine.', needDock: 'El robot debe estar en su base.', calibrate: 'Envía el robot a su base una vez, para que la tarjeta alinee el mapa.',
    dockEmpty: 'Vaciar depósito', dockWash: 'Lavar mopa', dockDry: 'Secar mopa', left: (t) => `Queda ${t}`, clean: 'Depósito de agua limpia', dirty: 'Depósito de agua sucia', ok: 'OK', cleanBad: 'Vacío o ausente', dirtyBad: 'Lleno o ausente',
    parts: { main: 'Cepillo principal', side: 'Cepillo lateral', filter: 'Filtro', sensors: 'Sensores', strainer: 'Filtro de la base' }, hoursLeft: (h) => `Quedan unas ${h} h`, usesLeft: (h) => `Quedan unos ${h} usos`, due: 'Toca ya', reset: 'Restablecer',
    lastTime: 'Duración de la última limpieza', lastArea: 'Área de la última limpieza', total: 'Total', cleans: (n) => `${n} limpiezas`,
    locate: 'Encontrar el robot', volume: 'Volumen', remote: 'Mando', remoteEye: 'Para evitar daños, no pierdas de vista el robot.', drive: 'Empezar a conducir', driveEnd: 'Dejar de conducir', driveWait: 'Preparando…', driveHold: 'Mantén pulsado un botón para mover. Suelta para parar.',
    driveOut: 'El robot sale de la base solo.', driveDry: 'Esto detiene el secado de la mopa.', driveNo: 'No disponible ahora mismo.', spot: 'Limpieza localizada', dir: { up: 'Avanzar', left: 'Girar a la izquierda', right: 'Girar a la derecha', round: 'Dar la vuelta' },
    sent: 'Enviado al robot', failed: 'El robot no lo aceptó', notFound: 'Elige un aspirador de la integración Roborock.', offline: 'Sin conexión',
    form: { entity: 'Aspirador', name: 'Nombre', rotation: 'Rotación del mapa', remote_control: 'Mando (experimental)' }, formHelp: { remote_control: 'Conducir el robot a mano. Probado en un solo modelo. Quédate junto al robot.' },
  },
  de: {
    tabs: { clean: 'Reinigen', dock: 'Station', care: 'Wartung', more: 'Mehr' },
    modes: { home: 'Ganze Wohnung', rooms: 'Räume', zone: 'Zone', goto: 'Gehe zu' },
    mode: 'Reinigungsmodus', suction: 'Saugkraft', water: 'Wischstufe', passes: 'Durchgänge', routines: 'Routinen',
    startHome: 'Ganze Wohnung reinigen', startRooms: (n) => `${n} ${n > 1 ? 'Räume' : 'Raum'} reinigen`, pickRooms: 'Räume zum Reinigen wählen', startZone: 'Diese Zone reinigen',
    drawZone: 'Zeichne ein Rechteck auf die Karte', smallZone: 'Zeichne ein größeres Rechteck', startGoto: 'Zu dieser Stelle fahren', pickSpot: 'Tippe auf eine Stelle der Karte',
    pause: 'Pause', resume: 'Fortsetzen', stop: 'Stopp', toDock: 'Zur Station', confirm: 'Zum Bestätigen nochmal tippen', rotate: 'Drehen', noMap: 'Keine Karte verfügbar', loading: 'Karte wird geladen…',
    busy: 'Du kannst eine weitere Reinigung starten, wenn diese fertig ist.', needDock: 'Der Roboter muss in seiner Station sein.', calibrate: 'Schicke den Roboter einmal zu seiner Station, damit die Karte ausgerichtet wird.',
    dockEmpty: 'Behälter leeren', dockWash: 'Wischmopp waschen', dockDry: 'Wischmopp trocknen', left: (t) => `noch ${t}`, clean: 'Frischwassertank', dirty: 'Schmutzwassertank', ok: 'OK', cleanBad: 'Leer oder fehlt', dirtyBad: 'Voll oder fehlt',
    parts: { main: 'Hauptbürste', side: 'Seitenbürste', filter: 'Filter', sensors: 'Sensoren', strainer: 'Sieb der Station' }, hoursLeft: (h) => `noch etwa ${h} h`, usesLeft: (h) => `noch etwa ${h} Einsätze`, due: 'Jetzt fällig', reset: 'Zurücksetzen',
    lastTime: 'Dauer der letzten Reinigung', lastArea: 'Fläche der letzten Reinigung', total: 'Gesamt', cleans: (n) => `${n} Reinigungen`,
    locate: 'Roboter finden', volume: 'Lautstärke', remote: 'Fernsteuerung', remoteEye: 'Um Schäden zu vermeiden, behalte den Roboter im Auge.', drive: 'Steuern starten', driveEnd: 'Steuern beenden', driveWait: 'Wird vorbereitet…', driveHold: 'Halte eine Taste zum Fahren. Loslassen zum Stoppen.',
    driveOut: 'Der Roboter verlässt die Station von selbst.', driveDry: 'Das stoppt die Mopp-Trocknung.', driveNo: 'Gerade nicht verfügbar.', spot: 'Punktreinigung', dir: { up: 'Vorwärts', left: 'Links drehen', right: 'Rechts drehen', round: 'Umdrehen' },
    sent: 'An den Roboter gesendet', failed: 'Der Roboter hat es nicht angenommen', notFound: 'Wähle einen Sauger aus der Roborock-Integration.', offline: 'Nicht erreichbar',
    form: { entity: 'Sauger', name: 'Name', rotation: 'Kartendrehung', remote_control: 'Fernsteuerung (experimentell)' }, formHelp: { remote_control: 'Den Roboter von Hand steuern. Nur an einem Modell getestet. Bleib neben dem Roboter.' },
  },
  nb: {
    tabs: { clean: 'Rengjør', dock: 'Stasjon', care: 'Vedlikehold', more: 'Mer' },
    modes: { home: 'Hele hjemmet', rooms: 'Rom', zone: 'Sone', goto: 'Gå til' },
    mode: 'Rengjøringsmodus', suction: 'Sugekraft', water: 'Moppenivå', passes: 'Antall ganger', routines: 'Rutiner',
    startHome: 'Rengjør hele hjemmet', startRooms: (n) => `Rengjør ${n} rom`, pickRooms: 'Velg rommene som skal rengjøres', startZone: 'Rengjør denne sonen',
    drawZone: 'Tegn et rektangel på kartet', smallZone: 'Tegn et større rektangel', startGoto: 'Gå til dette stedet', pickSpot: 'Trykk på et sted på kartet',
    pause: 'Pause', resume: 'Fortsett', stop: 'Stopp', toDock: 'Tilbake til stasjonen', confirm: 'Trykk igjen for å bekrefte', rotate: 'Roter', noMap: 'Ingen kart tilgjengelig', loading: 'Laster kartet…',
    busy: 'Du kan starte en ny rengjøring når denne er ferdig.', needDock: 'Roboten må stå i stasjonen.', calibrate: 'Send roboten til stasjonen én gang, så kortet kan justere kartet.',
    dockEmpty: 'Tøm beholderen', dockWash: 'Vask moppen', dockDry: 'Tørk moppen', left: (t) => `${t} igjen`, clean: 'Rentvannstank', dirty: 'Skittenvannstank', ok: 'OK', cleanBad: 'Tom eller mangler', dirtyBad: 'Full eller mangler',
    parts: { main: 'Hovedbørste', side: 'Sidebørste', filter: 'Filter', sensors: 'Sensorer', strainer: 'Sil i stasjonen' }, hoursLeft: (h) => `Omtrent ${h} t igjen`, usesLeft: (h) => `Omtrent ${h} bruk igjen`, due: 'På tide nå', reset: 'Nullstill',
    lastTime: 'Varighet på siste rengjøring', lastArea: 'Areal på siste rengjøring', total: 'Totalt', cleans: (n) => `${n} rengjøringer`,
    locate: 'Finn roboten', volume: 'Volum', remote: 'Fjernstyring', remoteEye: 'For å unngå skader, hold øye med roboten.', drive: 'Start kjøring', driveEnd: 'Stopp kjøring', driveWait: 'Gjør klar…', driveHold: 'Hold en knapp for å kjøre. Slipp for å stoppe.',
    driveOut: 'Roboten kjører ut av stasjonen selv.', driveDry: 'Dette stopper tørkingen av moppen.', driveNo: 'Ikke tilgjengelig akkurat nå.', spot: 'Punktrengjøring', dir: { up: 'Framover', left: 'Sving til venstre', right: 'Sving til høyre', round: 'Snu' },
    sent: 'Sendt til roboten', failed: 'Roboten godtok det ikke', notFound: 'Velg en støvsuger fra Roborock-integrasjonen.', offline: 'Ikke tilgjengelig',
    form: { entity: 'Støvsuger', name: 'Navn', rotation: 'Kartrotasjon', remote_control: 'Fjernstyring (eksperimentell)' }, formHelp: { remote_control: 'Kjør roboten for hånd. Testet på kun én modell. Hold deg ved roboten.' },
  },
  sv: {
    tabs: { clean: 'Städa', dock: 'Docka', care: 'Underhåll', more: 'Mer' },
    modes: { home: 'Hela hemmet', rooms: 'Rum', zone: 'Zon', goto: 'Gå till' },
    mode: 'Städläge', suction: 'Sugeffekt', water: 'Moppnivå', passes: 'Antal gånger', routines: 'Rutiner',
    startHome: 'Städa hela hemmet', startRooms: (n) => `Städa ${n} rum`, pickRooms: 'Välj rummen som ska städas', startZone: 'Städa den här zonen',
    drawZone: 'Rita en rektangel på kartan', smallZone: 'Rita en större rektangel', startGoto: 'Gå till den här platsen', pickSpot: 'Tryck på en plats på kartan',
    pause: 'Paus', resume: 'Fortsätt', stop: 'Stoppa', toDock: 'Tillbaka till dockan', confirm: 'Tryck igen för att bekräfta', rotate: 'Rotera', noMap: 'Ingen karta tillgänglig', loading: 'Laddar kartan…',
    busy: 'Du kan starta en ny städning när den här är klar.', needDock: 'Roboten måste stå i dockan.', calibrate: 'Skicka roboten till dockan en gång, så att kortet kan rikta in kartan.',
    dockEmpty: 'Töm behållaren', dockWash: 'Tvätta moppen', dockDry: 'Torka moppen', left: (t) => `${t} kvar`, clean: 'Renvattentank', dirty: 'Smutsvattentank', ok: 'OK', cleanBad: 'Tom eller saknas', dirtyBad: 'Full eller saknas',
    parts: { main: 'Huvudborste', side: 'Sidoborste', filter: 'Filter', sensors: 'Sensorer', strainer: 'Sil i dockan' }, hoursLeft: (h) => `Ungefär ${h} h kvar`, usesLeft: (h) => `Ungefär ${h} användningar kvar`, due: 'Dags nu', reset: 'Återställ',
    lastTime: 'Senaste städningens tid', lastArea: 'Senaste städningens yta', total: 'Totalt', cleans: (n) => `${n} städningar`,
    locate: 'Hitta roboten', volume: 'Volym', remote: 'Fjärrkontroll', remoteEye: 'Håll ett öga på roboten för att undvika skador.', drive: 'Börja köra', driveEnd: 'Sluta köra', driveWait: 'Förbereder…', driveHold: 'Håll en knapp intryckt för att köra. Släpp för att stanna.',
    driveOut: 'Roboten kör ut ur dockan själv.', driveDry: 'Detta stoppar torkningen av moppen.', driveNo: 'Inte tillgängligt just nu.', spot: 'Punktstädning', dir: { up: 'Framåt', left: 'Sväng vänster', right: 'Sväng höger', round: 'Vänd' },
    sent: 'Skickat till roboten', failed: 'Roboten accepterade det inte', notFound: 'Välj en dammsugare från Roborock-integrationen.', offline: 'Inte nåbar',
    form: { entity: 'Dammsugare', name: 'Namn', rotation: 'Kartrotation', remote_control: 'Fjärrkontroll (experimentell)' }, formHelp: { remote_control: 'Kör roboten för hand. Testad på endast en modell. Håll dig nära roboten.' },
  },
  da: {
    tabs: { clean: 'Rengør', dock: 'Dok', care: 'Vedligehold', more: 'Mere' },
    modes: { home: 'Hele hjemmet', rooms: 'Rum', zone: 'Zone', goto: 'Gå til' },
    mode: 'Rengøringstilstand', suction: 'Sugeeffekt', water: 'Moppeniveau', passes: 'Antal gange', routines: 'Rutiner',
    startHome: 'Rengør hele hjemmet', startRooms: (n) => `Rengør ${n} rum`, pickRooms: 'Vælg de rum, der skal rengøres', startZone: 'Rengør denne zone',
    drawZone: 'Tegn et rektangel på kortet', smallZone: 'Tegn et større rektangel', startGoto: 'Gå til dette sted', pickSpot: 'Tryk på et sted på kortet',
    pause: 'Pause', resume: 'Fortsæt', stop: 'Stop', toDock: 'Tilbage til dokken', confirm: 'Tryk igen for at bekræfte', rotate: 'Rotér', noMap: 'Intet kort tilgængeligt', loading: 'Indlæser kortet…',
    busy: 'Du kan starte en ny rengøring, når denne er færdig.', needDock: 'Robotten skal stå i dokken.', calibrate: 'Send robotten til dokken én gang, så kortet kan rettes ind.',
    dockEmpty: 'Tøm beholderen', dockWash: 'Vask moppen', dockDry: 'Tør moppen', left: (t) => `${t} tilbage`, clean: 'Rentvandstank', dirty: 'Snavsetvandstank', ok: 'OK', cleanBad: 'Tom eller mangler', dirtyBad: 'Fuld eller mangler',
    parts: { main: 'Hovedbørste', side: 'Sidebørste', filter: 'Filter', sensors: 'Sensorer', strainer: 'Si i dokken' }, hoursLeft: (h) => `Cirka ${h} t tilbage`, usesLeft: (h) => `Cirka ${h} anvendelser tilbage`, due: 'På tide nu', reset: 'Nulstil',
    lastTime: 'Seneste rengørings varighed', lastArea: 'Seneste rengørings areal', total: 'I alt', cleans: (n) => `${n} rengøringer`,
    locate: 'Find robotten', volume: 'Lydstyrke', remote: 'Fjernbetjening', remoteEye: 'Hold øje med robotten for at undgå skader.', drive: 'Start kørsel', driveEnd: 'Stop kørsel', driveWait: 'Gør klar…', driveHold: 'Hold en knap nede for at køre. Slip for at stoppe.',
    driveOut: 'Robotten kører selv ud af dokken.', driveDry: 'Dette stopper tørringen af moppen.', driveNo: 'Ikke tilgængelig lige nu.', spot: 'Punktrengøring', dir: { up: 'Fremad', left: 'Drej til venstre', right: 'Drej til højre', round: 'Vend om' },
    sent: 'Sendt til robotten', failed: 'Robotten accepterede det ikke', notFound: 'Vælg en støvsuger fra Roborock-integrationen.', offline: 'Kan ikke nås',
    form: { entity: 'Støvsuger', name: 'Navn', rotation: 'Kortrotation', remote_control: 'Fjernbetjening (eksperimentel)' }, formHelp: { remote_control: 'Styr robotten manuelt. Testet på kun én model. Bliv ved robotten.' },
  },
  ru: {
    tabs: { clean: 'Уборка', dock: 'База', care: 'Обслуживание', more: 'Ещё' },
    modes: { home: 'Весь дом', rooms: 'Комнаты', zone: 'Зона', goto: 'Перейти' },
    mode: 'Режим уборки', suction: 'Всасывание', water: 'Уровень мойки', passes: 'Проходы', routines: 'Сценарии',
    startHome: 'Убрать весь дом', startRooms: (n) => `Убрать ${n} ${ruPl(n, 'комнату', 'комнаты', 'комнат')}`, pickRooms: 'Выберите комнаты для уборки', startZone: 'Убрать эту зону',
    drawZone: 'Нарисуйте прямоугольник на карте', smallZone: 'Нарисуйте прямоугольник побольше', startGoto: 'Перейти в эту точку', pickSpot: 'Коснитесь точки на карте',
    pause: 'Пауза', resume: 'Продолжить', stop: 'Стоп', toDock: 'Вернуться на базу', confirm: 'Нажмите ещё раз для подтверждения', rotate: 'Повернуть', noMap: 'Карта недоступна', loading: 'Загрузка карты…',
    busy: 'Вы сможете начать новую уборку, когда эта закончится.', needDock: 'Робот должен быть на базе.', calibrate: 'Отправьте робота на базу один раз, чтобы карточка выровняла карту.',
    dockEmpty: 'Опустошить контейнер', dockWash: 'Помыть швабру', dockDry: 'Высушить швабру', left: (t) => `Осталось ${t}`, clean: 'Бак чистой воды', dirty: 'Бак грязной воды', ok: 'OK', cleanBad: 'Пуст или отсутствует', dirtyBad: 'Полон или отсутствует',
    parts: { main: 'Основная щётка', side: 'Боковая щётка', filter: 'Фильтр', sensors: 'Датчики', strainer: 'Фильтр базы' }, hoursLeft: (h) => `Осталось примерно ${h} ч`, usesLeft: (h) => `Осталось примерно ${h} ${ruPl(h, 'использование', 'использования', 'использований')}`, due: 'Пора', reset: 'Сбросить',
    lastTime: 'Длительность последней уборки', lastArea: 'Площадь последней уборки', total: 'Всего', cleans: (n) => `${n} ${ruPl(n, 'уборка', 'уборки', 'уборок')}`,
    locate: 'Найти робота', volume: 'Громкость', remote: 'Пульт', remoteEye: 'Чтобы избежать повреждений, следите за роботом.', drive: 'Начать управление', driveEnd: 'Остановить управление', driveWait: 'Подготовка…', driveHold: 'Удерживайте кнопку для движения. Отпустите, чтобы остановить.',
    driveOut: 'Робот сам выезжает с базы.', driveDry: 'Это прекращает сушку швабры.', driveNo: 'Сейчас недоступно.', spot: 'Точечная уборка', dir: { up: 'Вперёд', left: 'Налево', right: 'Направо', round: 'Развернуться' },
    sent: 'Отправлено роботу', failed: 'Робот не принял команду', notFound: 'Выберите пылесос из интеграции Roborock.', offline: 'Недоступен',
    form: { entity: 'Пылесос', name: 'Имя', rotation: 'Поворот карты', remote_control: 'Пульт (экспериментально)' }, formHelp: { remote_control: 'Управлять роботом вручную. Протестировано на одной модели. Будьте рядом с роботом.' },
  },
  ja: {
    tabs: { clean: '掃除', dock: 'ドック', care: 'メンテナンス', more: 'その他' },
    modes: { home: '家全体', rooms: '部屋', zone: 'ゾーン', goto: '移動' },
    mode: '掃除モード', suction: '吸引力', water: '水量', passes: '回数', routines: 'ルーティン',
    startHome: '家全体を掃除', startRooms: (n) => `${n}部屋を掃除`, pickRooms: '掃除する部屋を選択', startZone: 'このゾーンを掃除',
    drawZone: 'マップ上に長方形を描く', smallZone: 'もっと大きい長方形を描く', startGoto: 'この地点へ移動', pickSpot: 'マップ上の地点をタップ',
    pause: '一時停止', resume: '再開', stop: '停止', toDock: 'ドックに戻る', confirm: 'もう一度タップして確定', rotate: '回転', noMap: 'マップがありません', loading: 'マップを読み込み中…',
    busy: 'この掃除が終わると、次の掃除を開始できます。', needDock: 'ロボットはドックにある必要があります。', calibrate: '一度ロボットをドックに戻すと、カードがマップを合わせられます。',
    dockEmpty: 'ゴミを排出', dockWash: 'モップを洗浄', dockDry: 'モップを乾燥', left: (t) => `残り${t}`, clean: 'きれいな水タンク', dirty: '汚れた水タンク', ok: 'OK', cleanBad: '空または未装着', dirtyBad: '満タンまたは未装着',
    parts: { main: 'メインブラシ', side: 'サイドブラシ', filter: 'フィルター', sensors: 'センサー', strainer: 'ドックのフィルター' }, hoursLeft: (h) => `残り約${h}時間`, usesLeft: (h) => `残り約${h}回`, due: '交換時期', reset: 'リセット',
    lastTime: '前回の掃除時間', lastArea: '前回の掃除面積', total: '合計', cleans: (n) => `${n}回`,
    locate: 'ロボットを探す', volume: '音量', remote: 'リモコン', remoteEye: '破損を防ぐため、ロボットから目を離さないでください。', drive: '操作を開始', driveEnd: '操作を終了', driveWait: '準備中…', driveHold: 'ボタンを押している間だけ動きます。離すと停止します。',
    driveOut: 'ロボットは自動でドックから出ます。', driveDry: 'モップの乾燥が停止します。', driveNo: '現在は利用できません。', spot: 'スポット掃除', dir: { up: '前進', left: '左に回転', right: '右に回転', round: '方向転換' },
    sent: 'ロボットに送信しました', failed: 'ロボットが受け付けませんでした', notFound: 'Roborock統合から掃除機を選択してください。', offline: '接続できません',
    form: { entity: '掃除機', name: '名前', rotation: 'マップの回転', remote_control: 'リモコン（実験的）' }, formHelp: { remote_control: 'ロボットを手動で操作します。1機種のみでテスト済み。ロボットのそばにいてください。' },
  },
};
TEXT.no = TEXT.nn = TEXT.nb; // Home Assistant uses nb for Norwegian; accept no/nn too
const texts = (hass) => TEXT[(hass?.language || 'en').slice(0, 2)] || TEXT.en;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NONE = ['unknown', 'unavailable', undefined, null, ''];
const OFFLINE = ['unavailable', 'unknown', undefined];

// What is looked up, as <domain>.<translation key>: the integration gives every entity such a key, the same in every language and home.
const KEYS = {
  status: 'sensor.status', error: 'sensor.vacuum_error', dockError: 'sensor.dock_error', progress: 'sensor.clean_percent', room: 'sensor.current_room', area: 'sensor.cleaning_area', time: 'sensor.cleaning_time',
  totalArea: 'sensor.total_cleaning_area', totalTime: 'sensor.total_cleaning_time', totalCount: 'sensor.total_cleaning_count', job: 'binary_sensor.in_cleaning', map: 'select.selected_map',
  mode: 'select.cleaning_mode', water: 'select.mop_intensity', volume: 'number.volume', dockEmpty: 'switch.dust_emptying', dockWash: 'switch.mop_washing', dockDry: 'switch.mop_drying', dryLeft: 'sensor.mop_drying_remaining_time',
  cleanTank: 'binary_sensor.clean_box_empty', dirtyTank: 'binary_sensor.dirty_box_full', childLock: 'switch.child_lock', dnd: 'switch.dnd_switch', offPeak: 'switch.off_peak_switch', emptyMode: 'select.dust_collection_mode',
};
// Part: what is left, its reset button and its full life in hours (the strainer counts uses).
const PARTS = [
  ['main', 'sensor.main_brush_time_left', 'button.reset_main_brush_consumable', 300], ['side', 'sensor.side_brush_time_left', 'button.reset_side_brush_consumable', 200], ['filter', 'sensor.filter_time_left', 'button.reset_air_filter_consumable', 150],
  ['sensors', 'sensor.sensor_time_left', 'button.reset_sensor_consumable', 30], ['strainer', 'sensor.strainer_time_left', 'button.reset_dock_strainer_consumable', 150],
];
const SPEED_ICON = { silent: 101, quiet: 101, gentle: 101, balanced: 102, standard: 102, turbo: 103, medium: 103, max: 104, strong: 104, max_plus: 108 };
const NOT_A_SPEED = ['off', 'custom', 'smart_mode'];

// The map picture: the integration draws 50 mm as 4 pixels, north up, and room N always in the same colour (vacuum-map-parser-base).
const MM = 50, PX = 4;
const rgb = (r, g, b) => (r << 16) | (g << 8) | b;
const ROOM_RGB = [[240, 178, 122], [133, 193, 233], [217, 136, 128], [52, 152, 219], [205, 97, 85], [243, 156, 18], [88, 214, 141], [245, 176, 65], [252, 212, 81], [72, 201, 176], [84, 153, 199], [133, 193, 233], [245, 176, 65], [82, 190, 128], [72, 201, 176], [165, 105, 189]];
const WALLS = new Set([rgb(93, 109, 126), rgb(100, 196, 254)]), CARPET = rgb(169, 247, 169);
const PALETTE = [[98, 155, 227], [193, 113, 89], [13, 180, 176], [223, 171, 75], [140, 118, 189], [112, 170, 98], [221, 120, 159], [152, 177, 62], [62, 168, 122], [155, 72, 168]];
// Give each room a palette colour so that no two touching rooms share one. Builds the adjacency graph from the
// map pixels, then greedily colours high-degree rooms first: a colour no neighbour uses and, while they last, one
// not yet used anywhere (so up to ten rooms stay all-distinct); failing that, the one furthest from its neighbours'.
const pdist = (i, j) => { const a = PALETTE[i], b = PALETTE[j]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; };
function roomColours(m, rooms) {
  const { w, h, id } = m, ids = rooms.map(([n]) => n), adj = new Map(ids.map((n) => [n, new Set()]));
  for (let y = 0, n = 0; y < h; y++) for (let k = 0; k < w; k++, n++) {
    const a = id[n]; if (!a || !adj.has(a)) continue;
    const b = k + 1 < w ? id[n + 1] : 0, d = y + 1 < h ? id[n + w] : 0;
    if (b && b !== a && adj.has(b)) { adj.get(a).add(b); adj.get(b).add(a); }
    if (d && d !== a && adj.has(d)) { adj.get(a).add(d); adj.get(d).add(a); }
  }
  const order = [...ids].sort((p, q) => adj.get(q).size - adj.get(p).size), chosen = new Map(), usedGlobal = new Set();
  for (const n of order) {
    const nb = new Set([...adj.get(n)].map((o) => chosen.get(o)).filter((x) => x !== undefined));
    let pick = -1;
    for (let i = 0; i < PALETTE.length && pick < 0; i++) if (!usedGlobal.has(i) && !nb.has(i)) pick = i;
    if (pick < 0) { let far = -1; for (let i = 0; i < PALETTE.length; i++) { if (nb.has(i)) continue; let near = Infinity; for (const c of nb) near = Math.min(near, pdist(i, c)); if (near > far) { far = near; pick = i; } } }
    if (pick < 0) { let far = -1; for (let i = 0; i < PALETTE.length; i++) { let near = Infinity; for (const c of nb) near = Math.min(near, pdist(i, c)); if (near > far) { far = near; pick = i; } } }
    chosen.set(n, pick); usedGlobal.add(pick);
  }
  const cmap = {}; for (const n of ids) cmap[n] = PALETTE[chosen.has(n) ? chosen.get(n) : ids.indexOf(n) % PALETTE.length]; return cmap;
}
// `colors:` config override. Key: a room number, or a room's name (as the Roborock app shows it), case/accents ignored.
// Value: a hex string ("#rgb"/"#rrggbb"), [r,g,b], or a palette name (blue coral teal gold purple green rose olive jade plum).
const NAMED = { blue: PALETTE[0], coral: PALETTE[1], teal: PALETTE[2], gold: PALETTE[3], purple: PALETTE[4], green: PALETTE[5], rose: PALETTE[6], olive: PALETTE[7], jade: PALETTE[8], plum: PALETTE[9] };
const hexRGB = (s) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s).trim()); if (!m) return null; let h = m[1]; if (h.length === 3) h = h.split('').map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const toRGB = (v) => (Array.isArray(v) && v.length === 3 && v.every((n) => n >= 0 && n <= 255)) ? v : (NAMED[String(v).trim().toLowerCase()] || hexRGB(v));
const norm = (s) => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function applyOverrides(cmap, rooms, colors) {
  if (!colors) return cmap; const byName = {}; for (const [n, name] of rooms) byName[norm(name)] = n;
  for (const key of Object.keys(colors)) { const num = /^\d+$/.test(String(key).trim()) ? +key : byName[norm(key)], c = toRGB(colors[key]); if (num && c) cmap[num] = c; }
  return cmap;
}
const toHex = (c) => '#' + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
// Words for the in-card colour picker (More tab), kept apart from TEXT; falls back to English.
const COL = { en: { t: 'Map colours', r: 'Reset colours' }, pt: { t: 'Cores do mapa', r: 'Repor cores' }, fr: { t: 'Couleurs de la carte', r: 'Réinitialiser les couleurs' }, es: { t: 'Colores del mapa', r: 'Restablecer colores' }, de: { t: 'Kartenfarben', r: 'Farben zurücksetzen' }, nb: { t: 'Kartfarger', r: 'Nullstill farger' }, sv: { t: 'Kartfärger', r: 'Återställ färger' }, da: { t: 'Kortfarver', r: 'Nulstil farver' }, ru: { t: 'Цвета карты', r: 'Сбросить цвета' }, ja: { t: 'マップの色', r: '色をリセット' } };
COL.no = COL.nn = COL.nb;

// Remote control: metres per second forwards, radians per second (positive = left) and the longest one press lasts in ms. Each command lasts STEP ms
// and is repeated every BEAT ms while the button is held, so the robot stops by itself soon after the last one, also when the connection drops.
const DRIVE = { up: [0.2, 0, 15000], left: [0, 0.8, 8000], right: [0, -0.8, 8000], round: [0, 1.5, 2100] }, STEP = 900, BEAT = 450, IDLE = 120000;

// Icons
const svg = (b) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const swirl = (n) => svg(Array.from({ length: n }, (_, i) => `<path d="M12 12C11 8.5 13 5 17 4.6" transform="rotate(${(360 / n) * i} 12 12)"/>`).join(''));
const big = (b) => `<svg class="big" viewBox="0 0 44 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const PIC = {
  filter: big('<rect x="6" y="8" width="32" height="16" rx="2"/><path d="M6 13.300h32M6 18.700h32M12.400 8v16M18.800 8v16M25.200 8v16M31.600 8v16"/>'),
  main: big('<rect x="7" y="7" width="30" height="7.500" rx="3.700"/><rect x="7" y="17.500" width="30" height="7.500" rx="3.700"/><path d="M4 10.700h3M37 10.700h3M4 21.200h3M37 21.200h3M13 14.500l4-7.500M21 14.500l4-7.500M29 14.500l4-7.500M13 17.500l4 7.500M21 17.500l4 7.500M29 17.500l4 7.500"/>'),
  side: big('<circle cx="22" cy="16" r="2.800"/>' + [0, 120, 240].map((a) => `<path d="M22 13.200V4M20.600 13.400 18.800 4.600M23.400 13.400 25.200 4.600" transform="rotate(${a} 22 16)"/>`).join('')),
  sensors: big('<rect x="7" y="8" width="30" height="16" rx="4"/><rect x="11" y="12" width="9" height="8" rx="2"/><rect x="24" y="12" width="9" height="8" rx="2"/>'),
  strainer: big('<path d="M10 8h24l-3 16H13zM7 8h30M12 13.300h20M13 18.700h18M18 8l1 16M26 8l-1 16"/>'),
  mop: big('<path d="M5 13c8-4 26-4 34 0-2 7-8 10-17 10S7 20 5 13ZM5 13c8 3.500 26 3.500 34 0"/>'),
};
const ICON = { 101: svg('<path d="M19.5 14.2A8 8 0 1 1 10 4.4a6.4 6.4 0 0 0 9.5 9.8Z"/>'), 102: swirl(3), 103: swirl(4), 104: swirl(6),
  108: svg(Array.from({ length: 5 }, (_, i) => `<path d="M10 13C9.3 10.2 10.8 7.2 14 6.8" transform="rotate(${72 * i} 10 13)"/>`).join('') + '<path d="M19.5 2.5v5M17 5h5"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z"/></svg>',
  clean: svg('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="9.500" r="2.500"/><path d="M8 16.500h8"/>'), care: svg('<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1.500 1.500L21 7a4 4 0 0 1-5.500 5L8 19.500A2.100 2.100 0 0 1 5 16.500L12.500 9a4 4 0 0 1 2-2.500Z"/>'),
  set: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), cal: svg('<path d="M5 6h14v14H5zM5 10h14M9 3.500V7M15 3.500V7"/>'), next: svg('<path d="m9 5 7 7-7 7"/>'),
  home: svg('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'), rooms: svg('<path d="M4 4h16v16H4zM12 4v7M4 11h8M12 15v5M12 15h8"/>'), zone: svg('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><rect x="8.500" y="8.500" width="7" height="7" rx="1"/>'), rout: svg('<path d="M5 6h9M5 12h9M5 18h5M17 13v7l4-3.500z"/>'), warn: svg('<path d="M12 4 3 19.500h18zM12 10v4.500M12 17v.200"/>'),
  back: svg('<path d="m15 5-7 7 7 7"/>'), hist: svg('<path d="M4 11 12 4l8 7v9H4zM8 13h8M8 16.500h8"/>'), carpet: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 9.500v5M10.300 9.500v5M13.700 9.500v5M17 9.500v5"/>'), floor: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 12 8-8M4 20 20 4M12 20l8-8"/>'), dockS: svg('<path d="M7 3h10v12H7zM5 21h14l-2-6H7z"/>'), obst: svg('<circle cx="12" cy="12" r="9"/><path d="m7.500 15.500 2.700-7 2.700 7M8.400 13.300h3.600M16 8.500v7"/>'),
  remote: svg('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.800"/><path d="M12 5.800v.2M12 18v.2M5.800 12h.2M18 12h.2"/>'), spot: svg('<path d="M12 4a8 8 0 1 0 8 8h-8z"/><path d="M15.500 3.800a8 8 0 0 1 4.700 4.700h-4.700z"/>'),
  map: svg('<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>'), sound: svg('<path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), more: svg('<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><circle cx="12" cy="12" r="2.500"/>'), pin: svg('<path d="M12 21c4-4.500 6-7.800 6-11a6 6 0 0 0-12 0c0 3.200 2 6.500 6 11Z"/><circle cx="12" cy="10" r="2"/>'), locate: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="7"/>'),
  found: svg('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500M11 8v3.500M11 14v.2"/>'), rot: svg('<path d="M19 12a7 7 0 1 1-2.500-5.400M19 3v4.500h-4.500"/>'), dock: svg('<path d="M4 11 12 4l8 7v9H4zM12 9l-2 4h4l-2 4"/>'), empty: svg('<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'), wash: svg('<path d="M12 3C8.500 7 6 10.200 6 13.800a6 6 0 0 0 12 0C18 10.200 15.500 7 12 3Z"/>'), dry: svg('<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>') };

const CSS = `
:host{display:block;-webkit-tap-highlight-color:transparent}
ha-card{display:block;container-type:inline-size;padding:14px;color:var(--primary-text-color);--soft:color-mix(in srgb,var(--primary-text-color) 8%,transparent);--line:color-mix(in srgb,var(--primary-text-color) 10%,transparent);--on:var(--primary-color,#0a84ff);--on-text:var(--text-primary-color,#fff);--bad:var(--error-color,#e5533d)}
*{box-sizing:border-box}svg{width:22px;height:22px;display:block;flex:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}button:disabled{opacity:.4;cursor:default}
button:focus-visible,input:focus-visible,.wheel g:focus-visible .pad{outline:2px solid var(--on);outline-offset:2px}
.wrap{display:grid;gap:12px;grid-template:"head" "tabs" "map" "panel"/minmax(0,1fr)}.wrap>*{min-width:0}.head{grid-area:head}.tabs{grid-area:tabs}.map{grid-area:map}.panel{grid-area:panel;display:grid;gap:12px;align-content:start}
.wrap:not(.with-map){grid-template:"head" "tabs" "panel"/minmax(0,1fr)}.wrap:not(.with-map) .map{display:none}
.top{display:flex;align-items:baseline;gap:10px;font-size:18px;font-weight:600}.top small{margin-left:auto;font-size:14px;font-weight:500;opacity:.75}.top b{font-size:14px;font-weight:500}.sub{font-size:13px;opacity:.75;margin-top:2px}
.bar{height:5px;border-radius:3px;background:var(--soft);overflow:hidden;margin-top:8px}.bar i{display:block;height:100%;background:var(--on)}.bar.low i{background:var(--bad)}
.warn{border-radius:12px;padding:10px 12px;font-size:14px;background:color-mix(in srgb,var(--bad) 16%,transparent)}.head .warn{margin-top:10px}
.tabs{display:flex;border-bottom:1px solid var(--line)}.tabs button{flex:1;min-width:0;min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12.5px;font-weight:600;opacity:.65;border-bottom:2px solid transparent;margin-bottom:-1px}.tabs .on{opacity:1;color:var(--on);border-color:var(--on)}
.map{align-self:start;position:relative;background:var(--soft);border-radius:16px;padding:10px}canvas{display:block;max-width:100%;max-height:56vh;margin:0 auto;cursor:pointer;touch-action:manipulation}canvas.draw{touch-action:none;cursor:crosshair}.empty{min-height:120px;display:grid;place-items:center;font-size:14px;opacity:.7}
.mini{min-height:36px;padding:0 13px;border-radius:18px;background:var(--soft);font-size:13px;font-weight:600}.rot{display:flex;align-items:center;gap:6px;margin:8px 0 0 auto}.rot svg{width:17px;height:17px}
.seg{display:flex;background:var(--soft);border-radius:22px;padding:3px}.seg button{flex:1;min-height:38px;border-radius:19px;font-weight:600;font-size:13.5px;padding:0 4px}.on.fill,.seg .on,.chips .on,.opt.on .ic{background:var(--on);color:var(--on-text)}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:40px;padding:0 14px;border-radius:20px;background:var(--soft);font-size:14px}.chips em{font-style:normal;font-weight:700;margin-right:6px}
.box{background:var(--soft);border-radius:16px;padding:12px 14px}.lab{font-size:13.5px;opacity:.75;margin:14px 2px 8px}.lab:first-child{margin-top:0}.box .seg,.box .chips button{background:var(--soft)}.box .chips .on{background:var(--on)}
.opts{display:flex;gap:4px}.opt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;text-align:center}.ic{width:46px;height:46px;border-radius:50%;background:var(--soft);display:grid;place-items:center}
.go{display:flex;gap:8px}.go button{flex:1;min-height:52px;border-radius:26px;background:var(--soft);font-weight:600;font-size:15.5px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 10px}.go .main{background:var(--on);color:var(--on-text)}.head .go{margin-top:12px}
.sure{background:var(--bad)!important;color:#fff!important}.note{font-size:13px;opacity:.7;line-height:1.4;margin:0 4px}
.row{display:flex;align-items:center;gap:12px;min-height:50px;width:100%;font-size:14.5px;text-align:left}.row+.row{border-top:1px solid var(--line)}.row>span{flex:1;min-width:0}.row:has(.bar){padding:10px 0}.row .bar{margin:6px 0 4px}.row small{display:block;font-size:12.5px;opacity:.7}.row em{font-style:normal;font-size:13px;opacity:.8}.row.bad em{color:var(--bad);opacity:1}.box.rows{padding:0 14px}
.sw{flex:none;width:50px;height:30px;border-radius:15px;background:color-mix(in srgb,var(--primary-text-color) 25%,transparent);position:relative}.sw::after{content:"";position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:50%;background:#fff;transition:left .15s}.sw.on{background:var(--on)}.sw.on::after{left:22px}
.big{width:40px;height:30px;opacity:.75}.nums{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nums div{background:var(--soft);border-radius:12px;padding:12px;font-size:12.5px}.nums b{display:block;font-size:22px;font-weight:600}
.crow input[type=color]{flex:none;width:46px;height:30px;padding:0;border:none;border-radius:8px;background:none;cursor:pointer}.crow input[type=color]::-webkit-color-swatch{border:none;border-radius:8px}.crow input[type=color]::-webkit-color-swatch-wrapper{padding:0}.crow input[type=color]::-moz-color-swatch{border:none;border-radius:8px}.colreset{justify-content:center;color:var(--on);font-weight:600}
input[type=range]{width:100%;height:32px;accent-color:var(--on);margin:0}
.wheel{display:block;width:min(100%,300px);height:auto;margin:6px auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.wheel g{cursor:pointer;outline:none}.pad{fill:color-mix(in srgb,var(--primary-text-color) 14%,transparent)}.held .pad{fill:var(--on)}.wheel.dis{opacity:.35}.wheel.dis g{cursor:default}
.toast{position:sticky;bottom:16px;height:0;z-index:2;pointer-events:none}.toast span{position:absolute;bottom:0;left:50%;transform:translateX(-50%);max-width:100%;padding:10px 16px;border-radius:20px;background:var(--primary-text-color);color:var(--card-background-color,#fff);font-size:13.5px;text-align:center}.toast.bad span{background:var(--bad);color:#fff}
@container (min-width:720px){.wrap.with-map{grid-template:"head tabs" auto "map panel" 1fr/minmax(0,1.1fr) minmax(0,1fr);gap:16px 20px}canvas{max-height:70vh}}
`;

class RoborockAppCard extends HTMLElement {
  static getStubConfig(hass) {
    const id = Object.keys(hass?.states || {}).find((e) => e.startsWith('vacuum.') && hass.entities?.[e]?.platform === 'roborock');
    return { entity: id || '' };
  }
  static getConfigForm() {
    const words = () => texts(document.querySelector('home-assistant')?.hass);
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { filter: [{ integration: 'roborock', domain: 'vacuum' }] } } },
        { name: 'name', selector: { text: {} } },
        { name: 'rotation', selector: { select: { mode: 'dropdown', options: ['0', '90', '180', '270'].map((v) => ({ value: v, label: `${v}°` })) } } },
        { name: 'remote_control', selector: { boolean: {} } },
      ],
      computeLabel: (s) => words().form[s.name], computeHelper: (s) => words().formHelp[s.name],
    };
  }
  setConfig(config) {
    if (config.entity && !String(config.entity).startsWith('vacuum.')) throw new Error('entity must be a vacuum');
    if (this._drive) this._driveEnd();
    this._config = config;
    Object.assign(this, { _tab: 'clean', _kind: 'home', _picked: [], _zone: null, _spot: null, _passes: 1, _remote: false, _maps: null, _base: null, _map: null, _url: null, _found: null, _sig: null });
    let kept = {}; try { kept = JSON.parse(localStorage.getItem(this._store) || '{}'); } catch { /* private mode */ }
    this._turns = kept.turns ?? (Number(config.rotation) || 0) / 90; this._origin = kept.origin || null;
    this._colors = kept.colors && typeof kept.colors === 'object' ? kept.colors : {}; // per-device room colour picks
    if (!this.shadowRoot) this._setUp();
    if (this._hass) this.hass = this._hass;
  }
  get _store() { return `roborock-app-card:${this._config.entity}`; }
  _keep() { try { localStorage.setItem(this._store, JSON.stringify({ turns: this._turns, origin: this._origin, colors: this._colors })); } catch { /* private mode */ } }
  // Map-colour picker. Live preview recolours only the canvas (no DOM rebuild, so the open picker stays put); commit saves.
  _pickColor(room, hex) { const c = toRGB(hex); if (!c || !room) return; this._colors[room] = hex; if (this._map?.cmap) { this._map.cmap[room] = c; this._paint(); } }
  _saveColor(room, hex) { this._pickColor(room, hex); this._keep(); this.shadowRoot?.querySelector('button[data-a="colreset"]')?.removeAttribute('disabled'); }
  _resetColors() { this._colors = {}; this._keep(); this._turn(); this._render(); }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  _setUp() {
    const root = this.attachShadow({ mode: 'open' }), driving = (e) => e.target.closest?.('[data-dir]');
    root.addEventListener('click', (e) => this._click(e));
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(ev, (e) => { if (e.target.tagName === 'CANVAS') this._draw(ev, e); });
    root.addEventListener('input', (e) => { if (e.target.type === 'range') { this._drag = true; root.querySelector('.vol').textContent = e.target.value; } else if (e.target.type === 'color') { this._pick = true; this._pickColor(Number(e.target.dataset.room), e.target.value); } });
    root.addEventListener('change', (e) => { if (e.target.type === 'range') { this._drag = false; this._call('number', 'set_value', { entity_id: this._id('volume'), value: Number(e.target.value) }); } else if (e.target.type === 'color') this._saveColor(Number(e.target.dataset.room), e.target.value); });
    root.addEventListener('focusout', (e) => { if (e.target.type === 'color') { this._pick = false; if (this._late) { this._late = false; this._render(); } } });
    root.addEventListener('pointerdown', (e) => { const g = driving(e); if (g && (e.pointerType !== 'mouse' || e.button === 0)) { e.preventDefault(); this._press(g.dataset.dir); } });
    root.addEventListener('keydown', (e) => { const g = driving(e); if (g && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) this._press(g.dataset.dir); } });
    root.addEventListener('contextmenu', (e) => { if (e.target.closest?.('.wheel')) e.preventDefault(); });
    // Letting go is listened for on the whole window, so sliding off a button also stops the robot.
    this._up = () => this._release(); this._quit = () => this._driveEnd(); this._hide = () => { if (document.hidden) this._driveEnd(); };
    this._size = new ResizeObserver(([x]) => { const w = Math.round(x.contentRect.width); if (w !== this._width) { this._width = w; this._paint(); } });
    if (this.isConnected) this.connectedCallback();
  }
  connectedCallback() { if (this._up) { this._listen(true); this._size.observe(this); } }
  disconnectedCallback() { if (this._up) { this._driveEnd(); this._listen(false); this._size.disconnect(); } }
  _listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    for (const ev of ['pointerup', 'pointercancel', 'keyup', 'blur']) window[f](ev, this._up);
    window[f]('pagehide', this._quit); document[f]('visibilitychange', this._hide);
  }

  // ---- Entities ----
  set hass(hass) {
    this._hass = hass; if (!this._config) return;
    if (this._registry !== hass.entities || !this._found) { this._registry = hass.entities; this._found = this._find(); }
    const pic = hass.states[this._found?.image]?.attributes.entity_picture;
    if (pic) {
      const path = `${pic}${pic.includes('?') ? '&' : '?'}state=${encodeURIComponent(hass.states[this._found.image].state)}`, url = hass.hassUrl ? hass.hassUrl(path) : path;
      if (url !== this._url) { this._url = url; this._load(url); }
    }
    if (this._found && !this._maps && !this._asking && !OFFLINE.includes(this._state())) this._askMaps();
    const sig = [hass.language, ...(this._found?.watch || []).map((e) => `${hass.states[e]?.state}`), hass.states[this._config.entity]?.attributes.fan_speed].join('|');
    if (sig !== this._sig && !this._drag && !this._pick) { this._sig = sig; this._render(); } else if (sig !== this._sig) { this._sig = sig; if (this._pick) this._late = true; }
  }
  // The vacuum's own device and its dock, a second device whose identifier is the vacuum's plus "_dock".
  _find() {
    const { entities, devices, states } = this._hass, me = entities?.[this._config.entity]; if (!me || me.platform !== 'roborock') return null;
    const ids = (d) => (devices?.[d]?.identifiers || []).map((i) => i[1]), docks = new Set(ids(me.device_id).map((i) => `${i}_dock`));
    const dock = Object.keys(devices || {}).find((d) => ids(d).some((i) => docks.has(i)));
    const mine = Object.values(entities).filter((e) => e.platform === 'roborock' && (e.device_id === me.device_id || (dock && e.device_id === dock)) && states[e.entity_id]);
    const by = {}; for (const e of mine) if (e.translation_key) by[`${e.entity_id.split('.')[0]}.${e.translation_key}`] = e.entity_id;
    const device = devices?.[me.device_id], name = device?.name_by_user || device?.name || '', short = (id) => { const n = states[id].attributes.friendly_name || id; return n.startsWith(`${name} `) ? n.slice(name.length + 1) : n; };
    const images = mine.filter((e) => e.entity_id.startsWith('image.')).map((e) => ({ id: e.entity_id, name: short(e.entity_id) })), chosen = states[by[KEYS.map]]?.state;
    return {
      by, name, images, image: (images.find((i) => i.name === chosen) || images[0])?.id,
      battery: mine.find((e) => e.entity_id.startsWith('sensor.') && states[e.entity_id].attributes.device_class === 'battery')?.entity_id,
      routines: mine.filter((e) => e.entity_id.startsWith('button.') && !e.translation_key).map((e) => ({ id: e.entity_id, name: short(e.entity_id) })),
      watch: mine.map((e) => e.entity_id),
    };
  }
  _id(key) { return this._found?.by[KEYS[key] || key]; }
  _s(key) { return this._hass.states[this._id(key)]?.state; }
  _num(key) { const n = parseFloat(this._s(key)); return Number.isFinite(n) ? n : null; }
  _state() { return this._hass.states[this._config.entity]?.state; }
  _say(id, value) { const s = this._hass.states[id]; if (!s) return ''; return this._hass.formatEntityState ? this._hass.formatEntityState(s, value) : (value ?? s.state).replaceAll('_', ' '); }
  async _ask(service) { return (await this._hass.callService('roborock', service, {}, { entity_id: this._config.entity }, false, true))?.response?.[this._config.entity]; }
  async _askMaps() { this._asking = true; try { this._maps = (await this._ask('get_maps'))?.maps || []; } catch { this._maps = []; } this._asking = false; this._turn(); this._render(); }
  // Rooms of the map in use: [number, name].
  get _rooms() {
    const maps = this._maps || [], map = maps.find((m) => m.name === this._s('map')) || maps[0];
    return Object.entries(map?.rooms || {}).map(([n, name]) => [Number(n), name]);
  }

  // ---- Map ----
  _load(url) {
    const img = new Image();
    img.onload = () => { if (url !== this._url) return; try { this._base = this._read(img); } catch { this._base = null; } this._picture = img; this._turn(); this._calibrate(); this._render(); };
    img.onerror = () => { if (url === this._url) this._url = null; };
    img.src = url;
  }
  // Works out which room each pixel belongs to; the robot, its path and the zones stay as they were drawn.
  _read(img) {
    const c = document.createElement('canvas'), W = (c.width = img.naturalWidth), H = (c.height = img.naturalHeight), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, W, H).data, white = (i) => d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250; let x0 = W, y0 = H, x1 = 0, y1 = 0, a0 = W, a1 = -1, b0 = H, b1 = -1;
    for (let y = 0, i = 0; y < H; y++) for (let k = 0; k < W; k++, i += 4) if (d[i + 3] > 10) {
      if (white(i)) { a0 = Math.min(a0, k); a1 = Math.max(a1, k); b0 = Math.min(b0, y); b1 = Math.max(b1, y); } else { x0 = Math.min(x0, k); x1 = Math.max(x1, k); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    if (x1 <= x0) return null;
    // The robot is the only white shape: its middle ties the picture to the robot's own coordinates.
    const bot = a1 > a0 && a1 - a0 < 80 && b1 - b0 < 80 ? [(a0 + a1) / 2, (b0 + b1) / 2] : null;
    return { w: x1 - x0 + 1, h: y1 - y0 + 1, x0, y0, W, H, bot, px: x.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1).data };
  }
  _turn() {
    let m = this._base; if (!m) { this._map = null; return; }
    // Colours repeat after ten rooms. One shared by two rooms of this map can't be told apart, so those rooms are picked by name only.
    const src = new Map(), twice = new Set();
    for (const [n] of this._rooms) { const c = ROOM_RGB[(n - 1) % 16]; if (n < 1 || n > 32) continue; const q = rgb(...c); if (src.has(q)) twice.add(q); src.set(q, n); }
    for (const q of twice) src.delete(q);
    const { w, h, px } = m, id = new Uint8Array(w * h), kind = new Uint8Array(w * h), sum = {};
    for (let y = 0, n = 0; y < h; y++) for (let k = 0, last = 0; k < w; k++, n++) {
      const i = n * 4; if (px[i + 3] <= 10) { last = 0; continue; }
      const q = rgb(px[i], px[i + 1], px[i + 2]), r = src.get(q);
      if (r) { last = id[n] = r; kind[n] = 1; const s = (sum[r] ||= [0, 0, 0]); s[0] += k; s[1] += y; s[2]++; }
      else if (WALLS.has(q)) { kind[n] = 2; last = 0; }
      else { id[n] = last || (y ? id[n - w] : 0); kind[n] = q === CARPET && id[n] ? 3 : 4; }
    }
    const lab = {};
    for (const r of Object.keys(sum).map(Number)) {
      const [sx, sy, count] = sum[r], cx = Math.round(sx / count), cy = Math.round(sy / count); let best = [cx, cy], near = Infinity;
      if (id[cy * w + cx] !== r) for (let n = 0; n < id.length; n += 7) if (id[n] === r) { const a = n % w, b = (n - a) / w, e = (a - cx) ** 2 + (b - cy) ** 2; if (e < near) { near = e; best = [a, b]; } }
      lab[r] = best;
    }
    m = { w, h, id, kind, px, lab };
    for (let t = 0; t < this._turns % 4; t++) {
      const { w: a, h: b } = m, next = { w: b, h: a, id: new Uint8Array(a * b), kind: new Uint8Array(a * b), px: new Uint8ClampedArray(a * b * 4), lab: {} }, from = new Uint32Array(m.px.buffer), to = new Uint32Array(next.px.buffer);
      for (let y = 0, n = 0; y < b; y++) for (let k = 0; k < a; k++, n++) { const q = k * b + b - 1 - y; next.id[q] = m.id[n]; next.kind[q] = m.kind[n]; to[q] = from[n]; }
      for (const r of Object.keys(m.lab)) next.lab[r] = [b - 1 - m.lab[r][1], m.lab[r][0]];
      m = next;
    }
    if (this._map && (this._map.w !== m.w || this._map.h !== m.h)) this._zone = this._spot = null;
    m.cmap = applyOverrides(roomColours(m, this._rooms), this._rooms, this._config.colors);
    for (const n in this._colors) { const c = toRGB(this._colors[n]); if (c) m.cmap[n] = c; } // per-device picks win
    this._map = m;
  }
  _paint() {
    const cv = this.shadowRoot?.querySelector('canvas'), m = this._map; if (!cv || !m) return;
    cv.width = m.w; cv.height = m.h; const x = cv.getContext('2d'), im = x.createImageData(m.w, m.h), o = im.data, rooms = this._rooms, order = new Map(rooms.map(([n], i) => [n, i])), pick = this._kind === 'rooms' && this._picked.length;
    for (let n = 0, i = 0; n < m.id.length; n++, i += 4) {
      const k = m.kind[n]; if (!k) continue; o[i + 3] = 255;
      if (k === 2) { o[i] = 90; o[i + 1] = 88; o[i + 2] = 88; continue; }
      if (k === 4) { o[i] = m.px[i]; o[i + 1] = m.px[i + 1]; o[i + 2] = m.px[i + 2]; o[i + 3] = m.px[i + 3]; continue; }
      const c = (m.cmap && m.cmap[m.id[n]]) || PALETTE[order.get(m.id[n]) % PALETTE.length], dim = pick && !this._picked.includes(m.id[n]) ? 0.45 : 1; for (let j = 0; j < 3; j++) o[i + j] = (c[j] - (k === 3 ? 44 : 0)) * dim;
    }
    x.putImageData(im, 0, 0);
    const shown = cv.clientWidth || m.w, unit = m.w / shown, f = 12 * unit; this._labels = [];
    x.font = `600 ${f}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [r, name] of rooms) if (m.lab[r]) {
      const [a, b] = m.lab[r], at = this._kind === 'rooms' ? this._picked.indexOf(r) : -1, s = (at >= 0 ? `${at + 1}  ` : '') + name, tw = x.measureText(s).width + f, px = Math.max(tw / 2, Math.min(m.w - tw / 2, a)), py = Math.max(f * 0.8, Math.min(m.h - f * 0.8, b));
      x.fillStyle = at >= 0 ? getComputedStyle(this).getPropertyValue('--primary-color').trim() || '#0a84ff' : 'rgba(20,16,14,.72)'; x.beginPath(); x.roundRect(px - tw / 2, py - f * 0.8, tw, f * 1.6, f * 0.8); x.fill(); x.fillStyle = '#fff'; x.fillText(s, px, py + 1); this._labels.push([r, px, py, tw / 2, f * 0.8]);
    }
    x.strokeStyle = '#fff'; x.lineWidth = 2.5 * unit;
    if (this._kind === 'zone' && this._zone) { const [a, b, c, d] = this._zone, q = [Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)]; x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(...q); x.strokeRect(...q); }
    if (this._kind === 'goto' && this._spot) { x.fillStyle = '#ff7752'; x.beginPath(); x.arc(...this._spot, 9 * unit, 0, 7); x.fill(); x.stroke(); }
  }
  _at(e) { const m = this._map, b = e.target.getBoundingClientRect(), c = (v, n) => Math.max(0, Math.min(n - 1, v)); return [c(((e.clientX - b.left) / b.width) * m.w, m.w), c(((e.clientY - b.top) / b.height) * m.h, m.h)]; }
  _draw(ev, e) {
    if (this._kind !== 'zone' || !this._map || this._tab !== 'clean' || this._active()) return;
    if (ev === 'pointerdown') { this._drag = true; this._from = this._at(e); try { e.target.setPointerCapture(e.pointerId); } catch { /* not a real pointer */ } } else if (!this._from) return;
    this._zone = ev === 'pointercancel' ? null : [...this._from, ...this._at(e)];
    if (ev === 'pointerup' || ev === 'pointercancel') { this._from = null; this._drag = false; this._render(); } else { e.preventDefault(); this._paint(); }
  }
  // Where the picture's top left corner is in the robot's millimetres. Measured only in the dock, where the picture and the reported position surely
  // agree, and kept for as long as the picture has the same size: while the robot moves, the picture is older than its position.
  async _calibrate() {
    const b = this._base; if (!b?.bot || this._state() !== 'docked' || this._measuring) return;
    this._measuring = true;
    try { const p = await this._ask('get_vacuum_current_position'); if (p && this._state() === 'docked' && this._base === b) { this._origin = { map: this._found.image, W: b.W, H: b.H, x: p.x - (b.bot[0] / PX) * MM, y: p.y + (b.bot[1] / PX) * MM }; this._keep(); this._render(); } } catch { /* zones stay off */ }
    this._measuring = false;
  }
  get _lined() { const o = this._origin, b = this._base; return !!o && !!b && o.map === this._found?.image && o.W === b.W && o.H === b.H; }
  _mm([x, y]) {
    let { w, h } = this._map; for (let t = 0; t < this._turns % 4; t++) { [x, y] = [y, w - 1 - x]; [w, h] = [h, w]; }
    const b = this._base, o = this._origin; return [Math.round(o.x + ((x + b.x0) / PX) * MM), Math.round(o.y - ((y + b.y0) / PX) * MM)];
  }
  _zoneSize() { const z = this._zone; return z ? (Math.min(Math.abs(z[2] - z[0]), Math.abs(z[3] - z[1])) / PX) * MM : 0; }

  // ---- Actions ----
  _manual() { return ['manual_mode', 'remote_control_active'].includes(this._s('status')); }
  _paused() { return this._state() === 'paused' || (this._state() === 'idle' && this._s('job') === 'on'); }
  _active() { return !this._manual() && (this._state() === 'cleaning' || this._paused()); }
  _toastFor(kind, text = '') { this._toast = [kind, text]; clearTimeout(this._toastTimer); this._toastTimer = setTimeout(() => { this._toast = null; this._render(); }, kind === 'bad' ? 7000 : 3000); }
  async _call(domain, service, data) {
    if (this._busy) return; this._busy = true; this._render();
    try { await this._hass.callService(domain, service, data, undefined, false); this._toastFor('sent'); } catch (e) { this._toastFor('bad', e?.message); }
    this._busy = false; this._render();
  }
  _command(command, params) { return { entity_id: this._config.entity, command, ...(params ? { params } : {}) }; }
  _sureOf(id) {
    clearTimeout(this._sureTimer); if (this._sure === id) { this._sure = null; return true; }
    this._sure = id; this._sureTimer = setTimeout(() => { this._sure = null; this._render(); }, 4000); this._render(); return false;
  }
  _toggleRoom(r) { this._kind = 'rooms'; this._picked = this._picked.includes(r) ? this._picked.filter((q) => q !== r) : [...this._picked, r]; this._render(); }
  _click(e) {
    if (e.target.tagName === 'CANVAS') {
      if (!this._map || this._active() || this._kind === 'zone') return; const [x, y] = this._at(e);
      if (this._kind === 'goto') { this._spot = [x, y]; return this._render(); }
      const hit = (this._labels || []).find(([, a, b, w, h]) => Math.abs(a - x) <= w && Math.abs(b - y) <= h)?.[0] || this._map.id[Math.floor(y) * this._map.w + Math.floor(x)]; if (hit) this._toggleRoom(hit); return;
    }
    const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const { a, v } = b.dataset, me = { entity_id: this._config.entity };
    const run = {
      tab: () => { this._driveEnd(); this._remote = false; this._tab = v; this._render(); },
      kind: () => { this._kind = v; this._zone = this._spot = null; this._render(); },
      room: () => this._toggleRoom(Number(v)),
      passes: () => { this._passes = Number(v); this._render(); },
      rotate: () => { this._turns = (this._turns + 1) % 4; this._zone = this._spot = null; this._keep(); this._turn(); this._render(); },
      option: () => this._call('select', 'select_option', { entity_id: b.dataset.e, option: v }),
      speed: () => this._call('vacuum', 'set_fan_speed', { ...me, fan_speed: v }),
      flip: () => this._call('switch', this._hass.states[v]?.state === 'on' ? 'turn_off' : 'turn_on', { entity_id: v }),
      press: () => this._sureOf(v) && this._call('button', 'press', { entity_id: v }),
      home: () => this._sureOf('home') && this._call('vacuum', 'start', me),
      rooms: () => this._call('vacuum', 'send_command', this._command('app_segment_clean', [{ segments: this._picked, repeat: this._passes }])),
      zone: () => { const [p, q] = [this._mm(this._zone.slice(0, 2)), this._mm(this._zone.slice(2))]; this._call('roborock', 'set_vacuum_zoned_cleaning', { ...me, x1: Math.min(p[0], q[0]), y1: Math.min(p[1], q[1]), x2: Math.max(p[0], q[0]), y2: Math.max(p[1], q[1]), repeats: this._passes }); },
      goto: () => { const [x, y] = this._mm(this._spot); this._spot = null; this._call('roborock', 'set_vacuum_goto_position', { ...me, x, y }); },
      pause: () => this._call('vacuum', 'pause', me), resume: () => this._call('vacuum', 'start', me), locate: () => this._call('vacuum', 'locate', me),
      stop: () => this._sureOf('stop') && this._call('vacuum', 'stop', me),
      dock: () => this._driveEnd().then(() => this._call('vacuum', 'return_to_base', me)), spot: () => this._driveEnd().then(() => this._call('vacuum', 'clean_spot', me)),
      remote: () => { this._remote = !this._remote; if (!this._remote) this._driveEnd(); this._render(); },
      drive: () => this._driveStart(), driveEnd: () => this._driveEnd(),
      colreset: () => this._resetColors(),
    }[a]; run?.();
  }

  // ---- Remote control ----
  _send(command, params) { return this._hass.callService('vacuum', 'send_command', this._command(command, params), undefined, false); }
  _ready() { return !!this._drive && !this._drive.wait && this._manual(); }
  _idle() { clearTimeout(this._driveTimer); this._driveTimer = setTimeout(() => this._driveEnd(), IDLE); }
  async _driveStart() {
    if (this._drive || this._busy) return; const d = (this._drive = { wait: true, seq: 0, fly: 0 }); this._toast = null; this._render(); let ok = true, why;
    try { await this._send('app_rc_start'); } catch (e) { ok = false; why = e?.message; }
    for (let i = 0; ok && this._drive === d && !this._manual(); i++) { if (i >= 80) ok = false; else await new Promise((r) => setTimeout(r, 250)); }
    if (this._drive !== d) return;
    if (!ok) { this._toastFor('bad', why); return void this._driveEnd(); }
    d.wait = false; this._idle(); this._render();
  }
  _press(dir) {
    const d = this._drive; if (!this._ready() || this._busy || d.dir) return;
    clearTimeout(this._driveTimer); d.dir = dir; d.till = Date.now() + DRIVE[dir][2]; this.shadowRoot.querySelector(`[data-dir="${dir}"]`)?.classList.add('held'); this._step(); d.beat = setInterval(() => this._step(), BEAT);
  }
  // At most two commands wait for an answer: on a slow connection more would pile up and arrive after the button was let go.
  _step() {
    const d = this._drive; if (!d?.dir) return; const left = d.till - Date.now(); if (left <= 50 || !this._ready()) return this._release();
    if (d.fly < 2) this._move(DRIVE[d.dir][0], DRIVE[d.dir][1], Math.min(STEP, left));
  }
  async _move(velocity, omega, duration) {
    const d = this._drive; d.fly++;
    try { await this._send('app_rc_move', [{ omega, velocity, duration: Math.round(duration), seqnum: ++d.seq }]); } catch (e) { if (this._drive === d && d.dir) { this._toastFor('bad', e?.message); this._release(); } }
    d.fly--;
  }
  _release() { const d = this._drive; if (!d?.dir) return; clearInterval(d.beat); d.dir = null; this._move(0, 0, 100); this._idle(); this._render(); }
  async _driveEnd() {
    const d = this._drive; if (!d) return; clearInterval(d.beat); clearTimeout(this._driveTimer); d.dir = null; this._drive = null; this._render();
    try { await this._send('app_rc_end'); } catch (e) { this._toastFor('bad', e?.message); this._render(); }
    for (let i = 0; i < 20 && this._manual(); i++) await new Promise((r) => setTimeout(r, 250)); // the next command waits until the robot has left it
  }

  // ---- Drawing the card ----
  _render() {
    if (!this._hass || !this.shadowRoot || this._drive?.dir) return; // a button being held must stay in place
    const t = texts(this._hass), f = this._found, root = this.shadowRoot;
    if (!f) { root.innerHTML = `<style>${CSS}</style><ha-card><div class="warn">${t.notFound}</div></ha-card>`; return; }
    const was = root.activeElement?.dataset, state = this._state(), off = OFFLINE.includes(state), active = this._active(), paused = this._paused(), docked = state === 'docked', dead = off || this._busy ? 'disabled' : '';
    const sure = (id, s) => (this._sure === id ? t.confirm : s), cls = (id) => (this._sure === id ? 'sure' : ''), has = (k) => !!this._id(k) && !OFFLINE.includes(this._s(k)), lang = this._hass.language, n1 = (v, d = 1) => v.toLocaleString(lang, { maximumFractionDigits: d });
    const mins = (m) => (m >= 90 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`), tile = (id, icon, name, on, extra = '', no = '') => `<button class="opt ${on ? 'on' : ''}" data-a="${id[0]}" data-v="${esc(id[1])}" aria-pressed="${!!on}" ${no || dead}><span class="ic">${icon}</span>${name}${extra}</button>`;
    const chips = (key, skip = []) => { const id = this._id(key), s = this._hass.states[id]; return s ? `<div class="chips">${(s.attributes.options || []).filter((o) => !skip.includes(o)).map((o) => `<button data-a="option" data-e="${id}" data-v="${esc(o)}" class="${s.state === o ? 'on' : ''}" aria-pressed="${s.state === o}" ${dead}>${esc(this._say(id, o))}</button>`).join('')}</div>` : ''; };
    const flip = (key) => { const id = this._id(key), s = this._hass.states[id]; if (!s || OFFLINE.includes(s.state)) return ''; const on = s.state === 'on', name = esc((s.attributes.friendly_name || id).replace(`${f.name} `, '')); return `<div class="row"><span>${name}</span><button class="sw ${on ? 'on' : ''}" data-a="flip" data-v="${id}" role="switch" aria-checked="${on}" aria-label="${name}" ${dead}></button></div>`; };
    const settings = (passes) => {
      const v = this._hass.states[this._config.entity], speeds = (v.attributes.fan_speed_list || []).filter((s) => !NOT_A_SPEED.includes(s)), parts = [];
      if (this._id('mode')) parts.push(`<div class="lab">${t.mode}</div>${chips('mode')}`);
      if (speeds.length) parts.push(`<div class="lab">${t.suction}</div><div class="opts">${speeds.map((s) => tile(['speed', s], ICON[SPEED_ICON[s]] || ICON[102], esc(this._hass.formatEntityAttributeValue ? this._hass.formatEntityAttributeValue(v, 'fan_speed', s) : s.replaceAll('_', ' ')), v.attributes.fan_speed === s)).join('')}</div>`);
      if (this._id('water') && this._s('mode') !== 'vacuum') parts.push(`<div class="lab">${t.water}</div>${chips('water', ['custom', 'smart_mode'])}`);
      if (passes) parts.push(`<div class="lab">${t.passes}</div><div class="seg">${[1, 2].map((p) => `<button data-a="passes" data-v="${p}" class="${this._passes === p ? 'on' : ''}" aria-pressed="${this._passes === p}">×${p}</button>`).join('')}</div>`);
      return parts.length ? `<div class="box">${parts.join('')}</div>` : '';
    };
    const main = (a, icon, text, no) => `<div class="go"><button class="main ${cls(a)}" data-a="${a}" ${no || dead ? 'disabled' : ''}>${no ? '' : icon}${sure(a, text)}</button>${docked || off || active ? '' : `<button data-a="dock" ${dead}>${ICON.dock}${t.toDock}</button>`}</div>`;
    const clean = () => {
      if (active) return `<div class="note">${t.busy}</div>`;
      const rooms = this._rooms, kinds = ['home', ...(rooms.length ? ['rooms'] : []), ...(this._base ? ['zone', 'goto'] : [])], k = kinds.includes(this._kind) ? this._kind : 'home', size = this._zoneSize(), small = size < 350;
      const body = {
        home: () => settings(false) + main('home', ICON.play, t.startHome),
        rooms: () => `<div class="chips">${rooms.map(([r, name]) => { const at = this._picked.indexOf(r); return `<button data-a="room" data-v="${r}" class="${at >= 0 ? 'on' : ''}" aria-pressed="${at >= 0}">${at >= 0 ? `<em>${at + 1}</em>` : ''}${esc(name)}</button>`; }).join('')}</div>${settings(true)}${main('rooms', ICON.play, this._picked.length ? t.startRooms(this._picked.length) : t.pickRooms, !this._picked.length)}`,
        zone: () => (this._lined ? settings(true) + main('zone', ICON.play, !this._zone ? t.drawZone : small ? t.smallZone : t.startZone, !this._zone || small) : `<div class="note">${t.calibrate}</div>`),
        goto: () => (this._lined ? main('goto', ICON.pin, this._spot ? t.startGoto : t.pickSpot, !this._spot) : `<div class="note">${t.calibrate}</div>`),
      }[k]();
      return `${kinds.length > 1 ? `<div class="seg">${kinds.map((q) => `<button data-a="kind" data-v="${q}" class="${k === q ? 'on' : ''}" aria-pressed="${k === q}">${t.modes[q]}</button>`).join('')}</div>` : ''}${body}${k === 'home' && f.routines.length ? `<div class="box rows">${f.routines.map((r) => `<button class="row ${cls(r.id)}" data-a="press" data-v="${r.id}" ${dead}>${ICON.play}<span>${sure(r.id, esc(r.name))}</span></button>`).join('')}</div>` : ''}`;
    };
    const st = this._s('status'), washing = this._s('dockWash') === 'on' || st === 'washing_the_mop', emptying = this._s('dockEmpty') === 'on' || st === 'emptying_the_bin', drying = this._s('dockDry') === 'on', dryLeft = this._num('dryLeft');
    const tank = (key, name, bad) => (has(key) ? `<div class="row ${this._s(key) === 'on' ? 'bad' : ''}"><span>${name}</span><em>${this._s(key) === 'on' ? bad : t.ok}</em></div>` : '');
    const dock = () => {
      const tiles = [['dockEmpty', ICON.empty, t.dockEmpty, emptying], ['dockWash', ICON.wash, t.dockWash, washing], ['dockDry', ICON.dry, t.dockDry, drying]].filter(([k]) => this._id(k)).map(([k, i, name, on]) => tile(['flip', this._id(k)], i, name, on, k === 'dockDry' && on && dryLeft > 0 ? `<small>${t.left(mins(dryLeft * 60))}</small>` : '', docked ? '' : 'disabled')).join('');
      const tanks = tank('cleanTank', t.clean, t.cleanBad) + tank('dirtyTank', t.dirty, t.dirtyBad), rows = flip('childLock'), mode = this._id('emptyMode');
      return `${tiles ? `<div class="box"><div class="opts">${tiles}</div>${docked ? '' : `<div class="note" style="margin-top:10px">${t.needDock}</div>`}</div>` : ''}${tanks ? `<div class="box rows">${tanks}</div>` : ''}${mode ? `<div class="box"><div class="lab">${esc((this._hass.states[mode].attributes.friendly_name || '').replace(`${f.name} `, ''))}</div>${chips('emptyMode')}</div>` : ''}${rows ? `<div class="box rows">${rows}</div>` : ''}`;
    };
    const parts = PARTS.filter(([, k]) => this._num(k) !== null), care = () => {
      const time = this._num('time'), area = this._num('area'), count = this._num('totalCount'), hours = this._num('totalTime'), sq = this._num('totalArea');
      return `${parts.length ? `<div class="box rows">${parts.map(([k, e, b, life]) => { const h = this._num(e), pc = Math.round(Math.max(0, Math.min(1, h / life)) * 100), id = this._id(b); return `<div class="row">${PIC[k]}<span>${t.parts[k]}<div class="bar ${pc < 10 ? 'low' : ''}"><i style="width:${pc}%"></i></div><small>${h <= 0 ? t.due : (k === 'strainer' ? t.usesLeft : t.hoursLeft)(Math.round(h))}</small></span>${id ? `<button class="mini ${cls(id)}" data-a="press" data-v="${id}" ${dead}>${sure(id, t.reset)}</button>` : ''}</div>`; }).join('')}</div>` : ''}
        ${time !== null || area !== null ? `<div class="nums"><div><b>${time === null ? '–' : mins(time)}</b>${t.lastTime}</div><div><b>${area === null ? '–' : `${n1(area)} m²`}</b>${t.lastArea}</div></div>` : ''}${count !== null ? `<div class="note">${t.total}: ${[t.cleans(count), hours === null ? '' : `${n1(hours, 0)} h`, sq === null ? '' : `${n1(sq, 0)} m²`].filter(Boolean).join(' · ')}</div>` : ''}`;
    };
    const remote = () => {
      const on = this._ready(), wait = !!this._drive && !on, no = active || washing || emptying || off, arc = (d, r) => { const q = (d * Math.PI) / 180; return [(100 + r * Math.sin(q)).toFixed(1), (100 - r * Math.cos(q)).toFixed(1)]; };
      const pad = (dir, mid, icon) => { const [ix, iy] = arc(mid, 68); return `<g data-dir="${dir}" role="button" tabindex="${on ? 0 : -1}" aria-label="${t.dir[dir]}" aria-disabled="${!on}"><path class="pad" d="M${arc(mid - 43, 96).join(' ')}A96 96 0 0 1 ${arc(mid + 43, 96).join(' ')}L${arc(mid + 40, 38).join(' ')}A38 38 0 0 0 ${arc(mid - 40, 38).join(' ')}Z"/><path transform="translate(${ix - 12} ${iy - 12})" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${icon}"/></g>`; };
      const note = no ? t.driveNo : on ? t.driveHold : wait ? t.driveWait : [docked ? t.driveOut : '', drying ? t.driveDry : ''].filter(Boolean).join(' ') || t.driveHold;
      return `<div class="warn">${t.remoteEye}</div><div class="box"><svg class="wheel ${on ? '' : 'dis'}" viewBox="0 0 200 200">${pad('up', 0, 'm6 15 6-6 6 6')}${pad('right', 90, 'M5 18c0-6 4-9 13-9M14 5l4 4-4 4')}${pad('round', 180, 'M12 5a7 7 0 1 0 7 7M12 5h5M12 5l3-3M12 5l3 3')}${pad('left', 270, 'M19 18c0-6-4-9-13-9M10 5 6 9l4 4')}</svg><div class="note" style="text-align:center">${note}</div></div>
        <div class="go"><button class="main" data-a="${this._drive ? 'driveEnd' : 'drive'}" ${this._drive ? '' : no || dead ? 'disabled' : ''}>${this._drive ? ICON.pause + t.driveEnd : ICON.play + t.drive}</button></div><div class="go"><button data-a="spot" ${docked || no || wait || dead ? 'disabled' : ''}>${ICON.spot}${t.spot}</button><button data-a="dock" ${docked || dead ? 'disabled' : ''}>${ICON.dock}${t.toDock}</button></div>`;
    };
    const more = () => {
      if (this._remote) return `<div><button class="mini rot" style="margin:0" data-a="remote">${ICON.back}${t.remote}</button></div>${remote()}`; const vol = this._num('volume'), flips = flip('dnd') + flip('offPeak');
      const lc = (this._hass?.language || 'en').slice(0, 2), ct = COL[lc] || COL.en, rooms = this._map?.cmap ? this._rooms : [];
      const colbox = rooms.length ? `<div class="lab">${ct.t}</div><div class="box rows">${rooms.map(([n, name]) => `<label class="row crow"><span>${esc(name)}</span><input type="color" data-room="${n}" value="${toHex(this._map.cmap[n] || PALETTE[0])}" aria-label="${esc(name)}"></label>`).join('')}<button class="row colreset" data-a="colreset" ${Object.keys(this._colors).length ? '' : 'disabled'}><span>${ct.r}</span></button></div>` : '';
      return `<div class="box rows">${this._config.remote_control ? `<button class="row" data-a="remote" ${dead || active ? 'disabled' : ''}>${ICON.remote}<span>${t.remote}</span>${ICON.next}</button>` : ''}<button class="row" data-a="locate" ${dead}>${ICON.locate}<span>${t.locate}</span></button></div>${vol !== null ? `<div class="box"><div class="lab">${t.volume} <b class="vol">${vol}</b></div><input type="range" min="0" max="100" value="${vol}" aria-label="${t.volume}" ${dead}></div>` : ''}${flips ? `<div class="box rows">${flips}</div>` : ''}${colbox}`;
    };
    const tabs = ['clean', ...(['dockEmpty', 'dockWash', 'dockDry', 'cleanTank', 'dirtyTank'].some((k) => this._id(k)) ? ['dock'] : []), 'care', 'more'], tab = tabs.includes(this._tab) ? this._tab : 'clean', bat = parseFloat(this._hass.states[f.battery]?.state);
    const errs = ['error', 'dockError'].filter((k) => !NONE.includes(this._s(k)) && !['none', 'ok'].includes(this._s(k))).map((k) => esc(this._say(this._id(k)))), bits = [];
    if (active) { if (!NONE.includes(this._s('room'))) bits.push(esc(this._s('room'))); if (this._num('area') !== null) bits.push(`${n1(this._num('area'))} m²`); if (this._num('time') !== null) bits.push(mins(this._num('time'))); } else if (docked && drying) bits.push(`${t.dockDry}${dryLeft > 0 ? ` · ${t.left(mins(dryLeft * 60))}` : ''}`);
    root.innerHTML = `<style>${CSS}</style><ha-card><div class="wrap ${tab === 'clean' ? 'with-map' : ''}">
      <div class="head"><div class="top"><span>${esc(this._config.name || f.name)}</span><small>${off ? t.offline : esc(this._id('status') && !paused ? this._say(this._id('status')) : this._say(this._config.entity, paused ? 'paused' : undefined))}</small>${Number.isFinite(bat) ? `<b>${Math.round(bat)}%</b>` : ''}</div>${bits.length ? `<div class="sub">${bits.join(' · ')}</div>` : ''}
        ${active && this._num('progress') !== null ? `<div class="bar"><i style="width:${this._num('progress')}%"></i></div>` : ''}${errs.length ? `<div class="warn">${errs.join('<br>')}</div>` : ''}
        ${active ? `<div class="go"><button class="main" data-a="${paused ? 'resume' : 'pause'}" ${dead}>${paused ? ICON.play + t.resume : ICON.pause + t.pause}</button><button class="${cls('stop')}" data-a="stop" ${dead}>${sure('stop', t.stop)}</button><button data-a="dock" ${dead}>${ICON.dock}${t.toDock}</button></div>` : ''}</div>
      <div class="tabs" role="tablist">${tabs.map((k) => `<button role="tab" data-a="tab" data-v="${k}" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}">${ICON[{ dock: 'dockS' }[k] || k]}${t.tabs[k]}</button>`).join('')}</div>
      <div class="map">${this._map ? `<canvas class="${this._kind === 'zone' && !active ? 'draw' : ''}"></canvas><button class="mini rot" data-a="rotate">${ICON.rot}${t.rotate}</button>` : `<div class="empty">${f.image ? t.loading : t.noMap}</div>`}</div>
      <div class="panel" role="tabpanel">${{ clean, dock, care, more }[tab]()}</div></div>
      <div class="toast ${this._toast?.[0] || ''}" role="status">${this._toast ? `<span>${this._toast[0] === 'bad' ? `${t.failed}${this._toast[1] ? `: ${esc(this._toast[1])}` : ''}` : t.sent}</span>` : ''}</div></ha-card>`;
    if (was?.a) [...root.querySelectorAll(`button[data-a="${was.a}"]`)].find((b) => b.dataset.v === was.v)?.focus({ preventScroll: true });
    this._paint();
  }
}

if (!customElements.get('roborock-app-card')) {
  customElements.define('roborock-app-card', RoborockAppCard);
  (window.customCards ||= []).push({ type: 'roborock-app-card', name: 'Roborock App Card', preview: false, description: 'Map, rooms, zones, dock and maintenance for the Roborock integration.' });
  console.info(`roborock-app-card ${VERSION}`);
}
