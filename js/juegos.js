// Catálogo de MercaLauncher. Para agregar un juego: sumá un objeto acá y subí sus archivos a la Release.
// version = la que está subida (se ve en la tarjeta y la ficha); archivos = nombres exactos subidos a la Release (si son varios, se bajan como partes)
const RELEASE = { usuario: 'ElMerca97', repo: 'MercaLauncher', version: 'v1' };

const JUEGOS = [
  {
    id: 'manager-creadores', nombre: 'Manager Creadores', genero: 'Mánager de fútbol', plataforma: 'Windows', version: '1.19',
    tam: '218 MB', tipo: 'Instalador',
    desc: 'Arma tu plantel, define la táctica y lleva a tu club a lo más alto. 90 equipos: Liga Creadores, clubes del mundo y selecciones, con escudos, camisetas de la temporada y fotos de los jugadores. Fútbol 8 u 11, torneos con sorteo, leyendas del fútbol, final con entrega de copa y tanda de penales, los estadios Centenario, Campeón del Siglo y Gran Parque Central, Maracaná, Wembley, San Siro, Arena de Múnich y Estadio Azteca, menús nuevos con los colores de cada club, 10 pelotas para elegir, tiros libres con efecto y partido rápido para 2 jugadores.',
    img: 'img/manager-creadores.png', logo: 'img/manager-creadores.png',
    portada: 'img/mc-portada.jpg', heroImg: 'img/mc-fondo.jpg',
    fondo: '#0f131b', acento: '#d4a73a',
    archivos: ['ManagerCreadores-Setup.exe'],
  },
  {
    id: 'manager-creadores-movil', nombre: 'Manager Creadores Móvil', genero: 'Mánager de fútbol', plataforma: 'Android', version: '1.6',
    tam: '189 MB', tipo: 'APK',
    desc: 'El modo carrera y los partidos en 3D en el celular, con la Liga Creadores y 45 clubes del mundo, controles táctiles, rosca, tiros libres con efecto y estadios de Uruguay y de los Mundiales.',
    img: 'img/manager-creadores.png', logo: 'img/manager-creadores.png',
    portada: 'img/mc-movil-portada.jpg', heroImg: 'img/mc-fondo.jpg',
    fondo: '#0f131b', acento: '#3a8fd4',
    nota: 'Abrí el APK en el celular y permití instalar apps de origen desconocido. Android 9 o superior.',
    archivos: ['ManagerCreadores-Android.apk'],
  },
  {
    id: 'cenizal-online', nombre: 'Cenizal Online', genero: 'MMORPG', plataforma: 'Windows', version: '0.8',
    tam: '53 MB', tipo: 'Zip',
    desc: 'Un reino en ceniza y ocho maneras de haber vuelto. Jugá solo, hosteá tu mundo o unite al de un amigo con una invitación. Ocho clases con tres roles cada una (daño, tanque, sanador o apoyo) que elegís con un árbol de talentos, grupos de hasta 5, diez regiones con su rango de nivel, ciudades, misiones, jefes, cinco mazmorras y eventos abiertos de escolta y defensa, y botín con rarezas.',
    img: 'img/cenizal.png', logo: 'img/cenizal.png',
    portada: 'img/cenizal-portada.jpg', heroImg: 'img/cenizal-fondo.jpg',
    fondo: '#140d0a', acento: '#e07a2f',
    nota: 'Descomprimí el zip y abrí CenizalOnline.exe. Para jugar juntos, todos tienen que tener la misma versión.',
    archivos: ['CenizalOnline-0.8.zip'],
  },
  {
    id: 'shooter-tactico', nombre: 'Shooter Táctico (beta)', genero: 'Shooter táctico', plataforma: 'Windows', version: '0.1',
    tam: '141 MB', tipo: 'Zip',
    desc: 'Shooter táctico en primera persona donde una bala puede decidir la ronda. Rescata rehenes en cooperativo o enfrenta a otro equipo en rondas PvP de hasta 12 contra 12, con bots para completar los dos lados. Siete mapas (edificio, condominio, hotel, escuela, fábrica, banco y mercado), balas que atraviesan puertas y paredes finas, heridas según la parte del cuerpo, granadas cegadoras, escudo, cámara bajo la puerta y editor de personaje. Es una beta: puede tener errores.',
    img: 'img/shooter.png', logo: 'img/shooter.png',
    portada: 'img/shooter-portada.jpg', heroImg: 'img/shooter-fondo.jpg',
    fondo: '#0f151b', acento: '#f2bf4d',
    nota: 'Descomprime el zip y abre ShooterTactico.exe. Cómo jugar multijugador: 1) Todos instalan la misma versión. 2) Uno entra en Jugar > Crear servidor, elige modo y mapa, suma bots si faltan jugadores y toca Empezar. 3) En la misma red Wi-Fi o cable, la partida aparece sola en la lista de los demás. 4) Por internet: conéctense todos a una misma VPN (Radmin VPN, ZeroTier) y usen «Unirse por IP» con la IP de VPN de quien creó la partida; o quien la crea abre el puerto UDP 24545 en su router y pasa su IP pública. Si Windows pregunta por el firewall, permite el acceso.',
    capturas: [
      ['img/shooter-captura-1.jpg', 'Sala con los dos equipos y los bots'],
      ['img/shooter-captura-2.jpg', 'Ronda PvP'],
      ['img/shooter-captura-5.jpg', 'Marcador con Tab'],
      ['img/shooter-captura-3.jpg', 'Gimnasio de la escuela'],
      ['img/shooter-captura-4.jpg', 'Garaje del condominio'],
      ['img/shooter-captura-6.jpg', 'Patio de la escuela'],
    ],
    archivos: ['ShooterTactico-0.1.zip'],
  },
  {
    id: 'black-and-white', nombre: 'Black & White', genero: 'RPG de acción', plataforma: 'Windows',
    tam: '2,6 GB', tipo: 'Zip',
    desc: 'La guerra entre BlackHood y WhiteHeck. Elige bando, equípate y abre camino a espadazos.',
    img: 'img/black-and-white.png', fondo: 'linear-gradient(90deg,#c8c8c6 50%,#2d2d2d 50%)', acento: '#b8b8b8',
    archivos: ['Black-and-White.zip.001', 'Black-and-White.zip.002'],
  },
];
