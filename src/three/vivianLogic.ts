export type VivianModuleId = 'hosting' | 'gateway' | 'database' | 'modules' | 'client';
export type WorkspaceTabId = 'moderation' | 'music' | 'activity';
export type StudioFinishId = 'quartz' | 'pebble' | 'limestone';
export type LocaleCode = 'ru' | 'en' | 'cs';

export const VIVIAN_INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1553826513474945114';

export interface VivianSystemLayerSpec {
  id: VivianModuleId;
  layerIndex: number;
  code: string;
  shortLabel: Record<LocaleCode, string>;
  title: Record<LocaleCode, string>;
  subtitle: Record<LocaleCode, string>;
  stackSpec: string;
  metricValue: string;
  description: Record<LocaleCode, string>;
  focusRotation: { yaw: number; pitch: number };
}

export interface VivianFeatureSpec {
  id: string;
  code: string;
  primaryCommand: string;
  metricValue: string;
  layerId: VivianModuleId;
  title: Record<LocaleCode, string>;
  description: Record<LocaleCode, string>;
}

export interface VivianWorkspaceSample {
  id: WorkspaceTabId;
  label: Record<LocaleCode, string>;
  channel: string;
  actor: string;
  message: Record<LocaleCode, string>;
  response: Record<LocaleCode, string>;
  layerId: VivianModuleId;
}

export type CommandCategoryId = 'music' | 'guard' | 'casino' | 'community' | 'setup';

export interface VivianCommandSpec {
  id: string;
  categoryId: CommandCategoryId;
  category: Record<LocaleCode, string>;
  command: string;
  title: Record<LocaleCode, string>;
  description: Record<LocaleCode, string>;
  layerId: VivianModuleId;
}

export interface CommandCategoryGroup {
  id: CommandCategoryId;
  label: Record<LocaleCode, string>;
  platformsNote: Record<LocaleCode, string>;
  layerId: VivianModuleId;
  commands: string[];
}

export interface StudioFinishSpec {
  id: StudioFinishId;
  label: Record<LocaleCode, string>;
  swatchHex: string;
  backgroundHex: number;
  fogHex: number;
  unibodyHex: number;
  graphiteHex: number;
  accentHex: number;
  floorHex: number;
}

export interface ScrollStageState {
  scroll: number;
  modelX: number;
  modelY: number;
  modelScale: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  scrollExplode: number;
  scrollYaw: number;
  section: 'hero' | 'modules' | 'architecture' | 'commands';
}

export const VIVIAN_SYSTEM_LAYERS: VivianSystemLayerSpec[] = [
  {
    id: 'hosting',
    layerIndex: 0,
    code: '01 · HOSTING',
    shortLabel: { ru: 'Хостинг 24/7', en: '24/7 Hosting', cs: 'Hosting 24/7' },
    title: {
      ru: 'Облачный хостинг и ноды',
      en: 'Dedicated Cloud Hosting',
      cs: 'Cloudový hosting 24/7',
    },
    subtitle: {
      ru: 'Linux VDS · Docker · Авто-перезапуск',
      en: 'Linux VDS · Docker · Auto-Recovery',
      cs: 'Linux VDS · Docker · Auto-restart',
    },
    stackSpec: 'hosting-discord · EU',
    metricValue: '99.98% Uptime',
    description: {
      ru: 'Изолированный сервер хостинга с постоянным процессом бота, автоматическим восстановлением и минимальным пингом до Discord.',
      en: 'Always-on containerized bot node with automatic health recovery and low latency to Discord EU gateways.',
      cs: 'Dedikovaný cloudový uzel s automatickou obnovou a minimální latencí směrem k Discordu.',
    },
    focusRotation: { yaw: -0.92, pitch: 0.08 },
  },
  {
    id: 'gateway',
    layerIndex: 1,
    code: '02 · DISCORD API',
    shortLabel: { ru: 'Discord Gateway', en: 'Discord Gateway', cs: 'Discord Gateway' },
    title: {
      ru: 'Шлюз событий Discord v10',
      en: 'Discord Gateway v10',
      cs: 'Brána Discord API v10',
    },
    subtitle: {
      ru: 'WebSocket Shards · Slash & !Prefix',
      en: 'WebSocket Shards · Slash & !Prefix',
      cs: 'WebSocket Shardy · Slash & !Prefix',
    },
    stackSpec: 'discord-gateway · WS',
    metricValue: '< 18 ms',
    description: {
      ru: 'Потоковый приём событий сервера через WebSocket: сообщения, голосовые каналы, реакции и моментальный отклик на команды.',
      en: 'Real-time WebSocket shard router handling messages, voice states, and instant slash or prefix command dispatch.',
      cs: 'Rychlé zpracování událostí serveru přes WebSocket pro zprávy, hlasové kanály a příkazy.',
    },
    focusRotation: { yaw: -0.82, pitch: 0.06 },
  },
  {
    id: 'database',
    layerIndex: 2,
    code: '03 · DATABASE',
    shortLabel: { ru: 'База и кэш', en: 'DB & Cache', cs: 'Databáze' },
    title: {
      ru: 'База данных и быстрый кэш',
      en: 'PostgreSQL & Redis Cache',
      cs: 'PostgreSQL & Redis',
    },
    subtitle: {
      ru: 'Ранги, настройки комнат и логи',
      en: 'XP Ranks, Rooms & Mod Logs',
      cs: 'Úrovně, místnosti a logy',
    },
    stackSpec: 'postgres + redis · State',
    metricValue: 'ACID Sync',
    description: {
      ru: 'Надёжное хранение профилей /profile, экономики /balance, казино Daily Coins, логов /logs и настроек /config.',
      en: 'Persistent store for /profile state, /balance economy, Daily Coins casino history, /logs, and /config.',
      cs: 'Spolehlivé uložení profilů /profile, ekonomiky /balance, historie /logs a konfigurace /config.',
    },
    focusRotation: { yaw: -0.76, pitch: 0.04 },
  },
  {
    id: 'modules',
    layerIndex: 3,
    code: '04 · MODULES',
    shortLabel: { ru: 'Ядро модулей', en: 'Bot Engine', cs: 'Jádro modulů' },
    title: {
      ru: 'Движок музыки, Guard и AI',
      en: 'Audio 24/7, Guard & AI Core',
      cs: 'Hudba 24/7, Guard a AI',
    },
    subtitle: {
      ru: '/play YouTube 24/7 · VirusTotal · AI',
      en: '/play YouTube 24/7 · VirusTotal · AI',
      cs: '/play YouTube 24/7 · VirusTotal · AI',
    },
    stackSpec: 'vivian-runtime · Node',
    metricValue: '24/7 Audio',
    description: {
      ru: 'Музыка строго через /play (YouTube без задержки и 24/7, Spotify, Yandex, SoundCloud, TTS), VirusTotal /scan, казино и /ask /image.',
      en: 'Music exclusively via /play (zero-latency 24/7 YouTube, Spotify, Yandex, SoundCloud, TTS), VirusTotal /scan, casino, and /ask /image.',
      cs: 'Hudba výhradně přes /play (YouTube bez zpoždění 24/7, Spotify, Yandex, SoundCloud, TTS), VirusTotal /scan a /ask /image.',
    },
    focusRotation: { yaw: -0.68, pitch: 0.05 },
  },
  {
    id: 'client',
    layerIndex: 4,
    code: '05 · DISCORD UI',
    shortLabel: { ru: 'Экран Discord', en: 'Client UI', cs: 'Rozhraní' },
    title: {
      ru: 'Чистый интерфейс в каналах',
      en: 'Crisp In-Channel Discord UI',
      cs: 'Čisté rozhraní v kanálech',
    },
    subtitle: {
      ru: '50 команд · /setup · @Vivian',
      en: '50 Commands · /setup · @Vivian',
      cs: '50 příkazů · /setup · @Vivian',
    },
    stackSpec: 'vivian-ui · OAuth2',
    metricValue: '50 Commands',
    description: {
      ru: 'Прямые slash-ответы, плеер /nowplaying, стенка /wall_post, браки /marry и упоминания @Vivian прямо в каналах.',
      en: 'Clean slash embeds, /nowplaying audio player, /wall_post, /marry profiles, and direct @Vivian channel replies.',
      cs: 'Přehledné odpovědi v Discordu, přehrávač /nowplaying, /wall_post i zmínky @Vivian.',
    },
    focusRotation: { yaw: -0.22, pitch: 0.06 },
  },
];

export const VIVIAN_FEATURES: VivianFeatureSpec[] = [
  {
    id: 'music',
    code: '01 · МУЗЫКА И ГОЛОС 24/7',
    primaryCommand: '/play · /stay_247',
    metricValue: 'YouTube 0 ms · 24/7',
    layerId: 'modules',
    title: {
      ru: 'Музыка без задержки через /play',
      en: 'Zero-latency 24/7 music via /play',
      cs: 'Hudba bez zpoždění přes /play',
    },
    description: {
      ru: 'Музыка работает только через /play: YouTube без задержки и 24/7 (/stay_247), Spotify, Yandex, SoundCloud и голосовой TTS (/voice).',
      en: 'Music runs exclusively via /play: zero-latency 24/7 YouTube (/stay_247), Spotify, Yandex, SoundCloud, and /voice TTS.',
      cs: 'Hudba běží pouze přes /play: YouTube bez zpoždění a 24/7 (/stay_247), Spotify, Yandex, SoundCloud a /voice TTS.',
    },
  },
  {
    id: 'guard',
    code: '02 · GUARD, VIRUSTOTAL И ANTI-NUKE',
    primaryCommand: '/scan · /lockdown',
    metricValue: 'Anti-Nuke · Logs',
    layerId: 'gateway',
    title: {
      ru: 'Проверка угроз и Anti-Nuke защита',
      en: 'VirusTotal scanning & Anti-Nuke',
      cs: 'Kontrola hrozeb a Anti-Nuke',
    },
    description: {
      ru: 'Сканер VirusTotal (/scan, /threatcheck), изоляция /jail, тайм-ауты /mute, блокировка рейдов /lockdown и подробные /logs.',
      en: 'VirusTotal URL & file checks (/scan, /threatcheck), /jail isolation, /mute, instant /lockdown, and audit /logs.',
      cs: 'VirusTotal kontrola (/scan, /threatcheck), izolace /jail, /mute, nouzový /lockdown a logy /logs.',
    },
  },
  {
    id: 'community',
    code: '03 · СООБЩЕСТВО, КАЗИНО И ЭКОНОМИКА',
    primaryCommand: '/profile · /poker',
    metricValue: 'Daily Coins',
    layerId: 'database',
    title: {
      ru: 'Экономика, профили, браки и казино',
      en: 'Economy, profiles, marriages & casino',
      cs: 'Ekonomika, profily, sňatky a kasino',
    },
    description: {
      ru: 'Профили (/profile, /wall_post, /marry), ежедневные монеты (/daily, /pay) и пять игр казино: /poker, /blackjack, /slots, /roulette, /coinflip.',
      en: 'Rich /profile cards, /wall_post, /marry, /daily economy, and 5 casino games: /poker, /blackjack, /slots, /roulette, /coinflip.',
      cs: 'Profily (/profile, /wall_post, /marry), denní odměny (/daily, /pay) a hry /poker, /blackjack, /slots, /roulette, /coinflip.',
    },
  },
  {
    id: 'ai',
    code: '04 · AI И КОНФИГУРАЦИЯ СЕРВЕРА',
    primaryCommand: '/ask · /image · /setup',
    metricValue: '@Vivian · Config',
    layerId: 'client',
    title: {
      ru: 'AI-ассистент и быстрая настройка',
      en: 'AI dialogue, art & server setup',
      cs: 'AI asistent a konfigurace serveru',
    },
    description: {
      ru: 'Вопросы и диалоги (/ask, @Vivian), генерация изображений (/image) и настройка всего сервера за минуту (/setup, /config, /serverinfo).',
      en: 'Direct answers (/ask, @Vivian), /image generation, and instant server configuration (/setup, /config, /serverinfo).',
      cs: 'Odpovědi (/ask, @Vivian), generování obrázků (/image) a rychlé nastavení serveru (/setup, /config, /serverinfo).',
    },
  },
];

export const WORKSPACE_SAMPLES: VivianWorkspaceSample[] = [
  {
    id: 'moderation',
    label: { ru: 'Guard & Anti-Nuke', en: 'Guard & Anti-Nuke', cs: 'Guard & Anti-Nuke' },
    channel: '# guard-logs',
    actor: 'youki',
    message: {
      ru: '/scan · VirusTotal проверка',
      en: '/scan · VirusTotal check',
      cs: '/scan · VirusTotal kontrola',
    },
    response: {
      ru: '0 угроз · Anti-Nuke и /logs активны.',
      en: '0 threats · Anti-Nuke & /logs active.',
      cs: '0 hrozeb · Anti-Nuke a /logs aktivní.',
    },
    layerId: 'gateway',
  },
  {
    id: 'music',
    label: { ru: 'Музыка 24/7', en: 'Music 24/7', cs: 'Hudba 24/7' },
    channel: '# music-247',
    actor: 'mira',
    message: {
      ru: '/play Midnight City (YouTube)',
      en: '/play Midnight City (YouTube)',
      cs: '/play Midnight City (YouTube)',
    },
    response: {
      ru: 'Играет без задержки · 24/7 (/stay_247).',
      en: 'Playing with zero delay · 24/7 (/stay_247).',
      cs: 'Hraje bez zpoždění · 24/7 (/stay_247).',
    },
    layerId: 'modules',
  },
  {
    id: 'activity',
    label: { ru: 'Сообщество и AI', en: 'Community & AI', cs: 'Komunita & AI' },
    channel: '# lounge-ai',
    actor: 'soren',
    message: {
      ru: '/ask @Vivian + /profile',
      en: '/ask @Vivian + /profile',
      cs: '/ask @Vivian + /profile',
    },
    response: {
      ru: 'Уровень 18 · 4 200 Daily Coins · /blackjack.',
      en: 'Level 18 · 4,200 Daily Coins · /blackjack.',
      cs: 'Úroveň 18 · 4 200 Daily Coins · /blackjack.',
    },
    layerId: 'database',
  },
];

export const VIVIAN_COMMAND_GROUPS: CommandCategoryGroup[] = [
  {
    id: 'music',
    label: {
      ru: 'Music & Voice',
      en: 'Music & Voice',
      cs: 'Hudba a hlas',
    },
    platformsNote: {
      ru: 'Только через /play · YouTube без задержки и 24/7 · Spotify · Yandex · SoundCloud · TTS',
      en: 'Exclusively via /play · Zero-latency 24/7 YouTube · Spotify · Yandex · SoundCloud · TTS',
      cs: 'Pouze přes /play · YouTube bez zpoždění a 24/7 · Spotify · Yandex · SoundCloud · TTS',
    },
    layerId: 'modules',
    commands: [
      '/play',
      '/voice',
      '/pause',
      '/resume',
      '/skip',
      '/stop',
      '/seek',
      '/volume',
      '/loop_mode',
      '/shuffle',
      '/remove',
      '/clear',
      '/stay_247',
      '/nowplaying',
      '/queue',
    ],
  },
  {
    id: 'guard',
    label: {
      ru: 'Guard, VirusTotal & Anti-Nuke',
      en: 'Guard, VirusTotal & Anti-Nuke',
      cs: 'Guard, VirusTotal & Anti-Nuke',
    },
    platformsNote: {
      ru: 'Сканирование VirusTotal, изоляция, модерация и защита от рейдов',
      en: 'VirusTotal scanning, jail isolation, moderation, and anti-nuke protection',
      cs: 'VirusTotal skenování, izolace, moderace a ochrana proti nájezdům',
    },
    layerId: 'gateway',
    commands: [
      '/scan',
      '/threatcheck',
      '/warn',
      '/warnings',
      '/jail',
      '/unjail',
      '/mute',
      '/unmute',
      '/kick',
      '/ban',
      '/purge',
      '/lockdown',
      '/unlock',
      '/logs',
    ],
  },
  {
    id: 'casino',
    label: {
      ru: 'Casino (Daily Coins)',
      en: 'Casino (Daily Coins)',
      cs: 'Kasino (Daily Coins)',
    },
    platformsNote: {
      ru: 'Мини-игры на внутрисерверную валюту Daily Coins',
      en: 'Server mini-games powered by Daily Coins economy',
      cs: 'Minihry na serverovou měnu Daily Coins',
    },
    layerId: 'database',
    commands: ['/poker', '/blackjack', '/slots', '/roulette', '/coinflip'],
  },
  {
    id: 'community',
    label: {
      ru: 'Community, Economy & AI',
      en: 'Community, Economy & AI',
      cs: 'Komunita, ekonomika a AI',
    },
    platformsNote: {
      ru: 'Профили, стена, друзья, браки, экономика и генерация AI',
      en: 'Member profiles, wall posts, friends, marriages, economy, and AI generation',
      cs: 'Profily, zeď, přátelé, sňatky, ekonomika a AI nástroje',
    },
    layerId: 'client',
    commands: [
      '/profile',
      '/daily',
      '/balance',
      '/pay',
      '/leaderboard',
      '/set_profile',
      '/wall_post',
      '/friend',
      '/marry',
      '/divorce',
      '/ask',
      '/image',
      '@Vivian',
    ],
  },
  {
    id: 'setup',
    label: {
      ru: 'Server Configuration',
      en: 'Server Configuration',
      cs: 'Nastavení serveru',
    },
    platformsNote: {
      ru: 'Быстрая настройка и диагностика сервера',
      en: 'Instant server setup, configuration, and diagnostics',
      cs: 'Rychlé nastavení a diagnostika serveru',
    },
    layerId: 'hosting',
    commands: ['/setup', '/config', '/serverinfo'],
  },
];

const COMMAND_DESCRIPTIONS: Record<
  string,
  { ruTitle: string; ruDesc: string; enTitle: string; enDesc: string }
> = {
  '/play': {
    ruTitle: 'Запуск музыки',
    ruDesc: 'Единственная команда для музыки: YouTube без задержки и 24/7, Spotify, Yandex и SoundCloud.',
    enTitle: 'Play audio',
    enDesc: 'Main music command: zero-latency 24/7 YouTube, Spotify, Yandex, and SoundCloud.',
  },
  '/voice': {
    ruTitle: 'Голос и TTS',
    ruDesc: 'Озвучивание текста (TTS) и управление голосовым подключением.',
    enTitle: 'Voice & TTS',
    enDesc: 'Text-to-speech synthesis and active voice session tools.',
  },
  '/pause': {
    ruTitle: 'Пауза',
    ruDesc: 'Поставить текущее воспроизведение на паузу.',
    enTitle: 'Pause playback',
    enDesc: 'Pause the active track in the voice channel.',
  },
  '/resume': {
    ruTitle: 'Продолжить',
    ruDesc: 'Возобновить музыку с того же места.',
    enTitle: 'Resume playback',
    enDesc: 'Resume playback from the paused timestamp.',
  },
  '/skip': {
    ruTitle: 'Следующий трек',
    ruDesc: 'Переключить воспроизведение на следующий трек в очереди.',
    enTitle: 'Skip track',
    enDesc: 'Advance to the next queued track.',
  },
  '/stop': {
    ruTitle: 'Остановить',
    ruDesc: 'Полностью остановить музыку и очистить поток.',
    enTitle: 'Stop playback',
    enDesc: 'Stop music playback cleanly.',
  },
  '/seek': {
    ruTitle: 'Перемотка',
    ruDesc: 'Перемотать трек на нужную секунду или минуту.',
    enTitle: 'Seek timestamp',
    enDesc: 'Jump directly to any timestamp inside the track.',
  },
  '/volume': {
    ruTitle: 'Громкость',
    ruDesc: 'Плавно отрегулировать громкость аудиопотока.',
    enTitle: 'Set volume',
    enDesc: 'Adjust audio output gain cleanly.',
  },
  '/loop_mode': {
    ruTitle: 'Повтор',
    ruDesc: 'Включить повтор текущего трека или всей очереди.',
    enTitle: 'Loop mode',
    enDesc: 'Toggle repeat for current track or full queue.',
  },
  '/shuffle': {
    ruTitle: 'Перемешать',
    ruDesc: 'Перемешать порядок треков в текущей очереди.',
    enTitle: 'Shuffle queue',
    enDesc: 'Randomize track order inside the active queue.',
  },
  '/remove': {
    ruTitle: 'Удалить из очереди',
    ruDesc: 'Убрать выбранный трек по позиции в очереди.',
    enTitle: 'Remove track',
    enDesc: 'Drop a specific track index from the queue.',
  },
  '/clear': {
    ruTitle: 'Очистить очередь',
    ruDesc: 'Сбросить все ожидающие треки из списка.',
    enTitle: 'Clear queue',
    enDesc: 'Clear all pending tracks from the queue.',
  },
  '/stay_247': {
    ruTitle: 'Режим 24/7',
    ruDesc: 'Закрепить бота в голосовом канале 24/7 без отключения.',
    enTitle: '24/7 voice lock',
    enDesc: 'Keep Vivian anchored in the voice channel 24/7.',
  },
  '/nowplaying': {
    ruTitle: 'Сейчас играет',
    ruDesc: 'Показать текущий трек, источник и прогресс.',
    enTitle: 'Now playing',
    enDesc: 'Inspect the active track, source, and progress bar.',
  },
  '/queue': {
    ruTitle: 'Очередь треков',
    ruDesc: 'Открыть список следующих композиций.',
    enTitle: 'View queue',
    enDesc: 'Display upcoming queued tracks.',
  },
  '/scan': {
    ruTitle: 'VirusTotal скан',
    ruDesc: 'Проверить файл или ссылку через базу VirusTotal.',
    enTitle: 'VirusTotal scan',
    enDesc: 'Inspect links or attachments with VirusTotal.',
  },
  '/threatcheck': {
    ruTitle: 'Проверка угроз',
    ruDesc: 'Быстрый анализ фишинга и подозрительной активности.',
    enTitle: 'Threat analysis',
    enDesc: 'Analyze phishing domains and suspicious payloads.',
  },
  '/warn': {
    ruTitle: 'Предупреждение',
    ruDesc: 'Выдать предупреждение участнику с записью в журнал.',
    enTitle: 'Issue warning',
    enDesc: 'Warn a member and persist the infraction.',
  },
  '/warnings': {
    ruTitle: 'История нарушений',
    ruDesc: 'Посмотреть все предупреждения участника.',
    enTitle: 'Check warnings',
    enDesc: 'List warning history for a server member.',
  },
  '/jail': {
    ruTitle: 'Изоляция',
    ruDesc: 'Временно перевести участника в изолированный канал.',
    enTitle: 'Jail isolate',
    enDesc: 'Restrict a member into a dedicated isolation channel.',
  },
  '/unjail': {
    ruTitle: 'Снять изоляцию',
    ruDesc: 'Вернуть доступ к обычным каналам после проверки.',
    enTitle: 'Release jail',
    enDesc: 'Restore standard channel access.',
  },
  '/mute': {
    ruTitle: 'Тайм-аут',
    ruDesc: 'Ограничить отправку сообщений на заданный срок.',
    enTitle: 'Mute timeout',
    enDesc: 'Issue a timed message/voice restriction.',
  },
  '/unmute': {
    ruTitle: 'Снять мут',
    ruDesc: 'Досрочно снять ограничение общения с участника.',
    enTitle: 'Remove mute',
    enDesc: 'Lift an active timeout early.',
  },
  '/kick': {
    ruTitle: 'Исключить',
    ruDesc: 'Удалить участника с сервера с записью причины.',
    enTitle: 'Kick member',
    enDesc: 'Remove a member from the server with audit log.',
  },
  '/ban': {
    ruTitle: 'Блокировка',
    ruDesc: 'Заблокировать нарушителя на сервере.',
    enTitle: 'Ban member',
    enDesc: 'Permanently ban a user with reason tracking.',
  },
  '/purge': {
    ruTitle: 'Очистка чата',
    ruDesc: 'Массово удалить указанное число сообщений.',
    enTitle: 'Purge messages',
    enDesc: 'Bulk-delete recent messages cleanly.',
  },
  '/lockdown': {
    ruTitle: 'Блокировка рейда',
    ruDesc: 'Мгновенно закрыть каналы при атаке или рейде.',
    enTitle: 'Emergency lockdown',
    enDesc: 'Lock server channels instantly against raids.',
  },
  '/unlock': {
    ruTitle: 'Снять блокировку',
    ruDesc: 'Открыть каналы после завершения режима защиты.',
    enTitle: 'Lift lockdown',
    enDesc: 'Reopen locked channels smoothly.',
  },
  '/logs': {
    ruTitle: 'Журнал событий',
    ruDesc: 'Настроить и просмотреть логи модерации и Anti-Nuke.',
    enTitle: 'Audit logs',
    enDesc: 'Inspect moderation and Anti-Nuke event logs.',
  },
  '/poker': {
    ruTitle: 'Покер',
    ruDesc: 'Сыграть партию в покер на Daily Coins.',
    enTitle: 'Poker',
    enDesc: 'Play poker rounds with Daily Coins.',
  },
  '/blackjack': {
    ruTitle: 'Блэкджек',
    ruDesc: 'Классический блэкджек против дилера Vivian.',
    enTitle: 'Blackjack',
    enDesc: 'Classic 21 blackjack against Vivian.',
  },
  '/slots': {
    ruTitle: 'Слоты',
    ruDesc: 'Автомат со ставками и множителями Daily Coins.',
    enTitle: 'Slots',
    enDesc: 'Spin Daily Coins slot reels.',
  },
  '/roulette': {
    ruTitle: 'Рулетка',
    ruDesc: 'Ставки на цвет, число и диапазоны в рулетке.',
    enTitle: 'Roulette',
    enDesc: 'Place bets on roulette colors or numbers.',
  },
  '/coinflip': {
    ruTitle: 'Монетка',
    ruDesc: 'Быстрый бросок монетки на ставку Daily Coins.',
    enTitle: 'Coinflip',
    enDesc: 'Instant heads-or-tails Daily Coins wager.',
  },
  '/profile': {
    ruTitle: 'Профиль',
    ruDesc: 'Карточка участника: уровень, баланс, друзья и статус.',
    enTitle: 'Member profile',
    enDesc: 'View level, balance, friends, and server card.',
  },
  '/daily': {
    ruTitle: 'Ежедневная награда',
    ruDesc: 'Получить ежедневные монеты Daily Coins.',
    enTitle: 'Daily reward',
    enDesc: 'Claim your daily coins streak.',
  },
  '/balance': {
    ruTitle: 'Баланс',
    ruDesc: 'Проверить текущий баланс Daily Coins.',
    enTitle: 'Check balance',
    enDesc: 'Inspect your Daily Coins balance.',
  },
  '/pay': {
    ruTitle: 'Перевод монет',
    ruDesc: 'Отправить Daily Coins другому участнику сервера.',
    enTitle: 'Transfer coins',
    enDesc: 'Send Daily Coins to another member.',
  },
  '/leaderboard': {
    ruTitle: 'Таблица лидеров',
    ruDesc: 'Топ участников по активности и балансу.',
    enTitle: 'Leaderboard',
    enDesc: 'View top members across XP and coins.',
  },
  '/set_profile': {
    ruTitle: 'Настройка профиля',
    ruDesc: 'Изменить оформление, био и акцент карточки /profile.',
    enTitle: 'Customize profile',
    enDesc: 'Update bio and styling for /profile.',
  },
  '/wall_post': {
    ruTitle: 'Запись на стене',
    ruDesc: 'Оставить публикацию или заметку на стене профиля.',
    enTitle: 'Wall post',
    enDesc: 'Publish a note onto a member profile wall.',
  },
  '/friend': {
    ruTitle: 'Друзья',
    ruDesc: 'Добавить участника в список друзей Vivian.',
    enTitle: 'Add friend',
    enDesc: 'Connect with friends on your Vivian profile.',
  },
  '/marry': {
    ruTitle: 'Брак',
    ruDesc: 'Отправить предложение союза на сервере.',
    enTitle: 'Marry',
    enDesc: 'Propose an official server marriage.',
  },
  '/divorce': {
    ruTitle: 'Развод',
    ruDesc: 'Расторгнуть текущий союз в профиле.',
    enTitle: 'Divorce',
    enDesc: 'End the current server partnership.',
  },
  '/ask': {
    ruTitle: 'Спросить AI',
    ruDesc: 'Получить развёрнутый ответ AI прямо в канале.',
    enTitle: 'Ask AI',
    enDesc: 'Get fast AI answers directly in Discord.',
  },
  '/image': {
    ruTitle: 'Генерация картинки',
    ruDesc: 'Создать изображение по текстовому описанию.',
    enTitle: 'Generate image',
    enDesc: 'Render custom AI images from a prompt.',
  },
  '@Vivian': {
    ruTitle: 'Диалог по упоминанию',
    ruDesc: 'Упомяните @Vivian в любом чате для живого общения.',
    enTitle: 'Mention chat',
    enDesc: 'Ping @Vivian anywhere for natural conversation.',
  },
  '/setup': {
    ruTitle: 'Мастер настройки',
    ruDesc: 'Быстро включить модули, логи и защиту на сервере.',
    enTitle: 'Quick setup',
    enDesc: 'Bootstrap logs, protection, and modules cleanly.',
  },
  '/config': {
    ruTitle: 'Параметры бота',
    ruDesc: 'Тонкая конфигурация каналов, ролей и модулей.',
    enTitle: 'Bot config',
    enDesc: 'Adjust channel rules and module settings.',
  },
  '/serverinfo': {
    ruTitle: 'Сводка сервера',
    ruDesc: 'Подробная статистика участников, бустов и защиты.',
    enTitle: 'Server overview',
    enDesc: 'Inspect server health, members, and guard state.',
  },
};

export const VIVIAN_COMMANDS: VivianCommandSpec[] = VIVIAN_COMMAND_GROUPS.flatMap((grp) =>
  grp.commands.map((command) => {
    const meta = COMMAND_DESCRIPTIONS[command];
    return {
      id: command.replace(/^[/!@]/, ''),
      categoryId: grp.id,
      category: grp.label,
      command,
      title: {
        ru: meta?.ruTitle ?? command,
        en: meta?.enTitle ?? command,
        cs: meta?.enTitle ?? command,
      },
      description: {
        ru: meta?.ruDesc ?? grp.platformsNote.ru,
        en: meta?.enDesc ?? grp.platformsNote.en,
        cs: meta?.enDesc ?? grp.platformsNote.cs,
      },
      layerId: grp.layerId,
    };
  }),
);

export const STUDIO_FINISHES: Record<StudioFinishId, StudioFinishSpec> = {
  quartz: {
    id: 'quartz',
    label: {
      ru: 'Графит и серебро',
      en: 'Graphite & Silver',
      cs: 'Grafit a stříbro',
    },
    swatchHex: '#1c1e22',
    backgroundHex: 0x1c1e22,
    fogHex: 0x1c1e22,
    unibodyHex: 0xd8dce2,
    graphiteHex: 0x16181c,
    accentHex: 0xb8ea57,
    floorHex: 0x181a1e,
  },
  pebble: {
    id: 'pebble',
    label: {
      ru: 'Тёмный сланец',
      en: 'Dark Slate',
      cs: 'Tmavá břidlice',
    },
    swatchHex: '#23272e',
    backgroundHex: 0x23272e,
    fogHex: 0x23272e,
    unibodyHex: 0xe2e6ec,
    graphiteHex: 0x181b20,
    accentHex: 0xaee34b,
    floorHex: 0x1e2228,
  },
  limestone: {
    id: 'limestone',
    label: {
      ru: 'Сталь и уголь',
      en: 'Steel & Charcoal',
      cs: 'Ocel a uhlí',
    },
    swatchHex: '#2b2e33',
    backgroundHex: 0x2b2e33,
    fogHex: 0x2b2e33,
    unibodyHex: 0xe6e8eb,
    graphiteHex: 0x1a1c20,
    accentHex: 0xb8ea57,
    floorHex: 0x24272c,
  },
};

export const UI_COPY: Record<
  LocaleCode,
  {
    navOverview: string;
    navModules: string;
    navArchitecture: string;
    navCommands: string;
    navConnect: string;
    eyebrow: string;
    heroLine1: string;
    heroLine2: string;
    heroSubtitle: string;
    ctaAdd: string;
    ctaModules: string;
    scrollHint: string;
    workspaceTitle: string;
    modulesHeading: string;
    modulesLead: string;
    archEyebrow: string;
    archHeading: string;
    archLead: string;
    explodeLabel: string;
    finishLabel: string;
    resetViewLabel: string;
    commandsHeading: string;
    commandsLead: string;
    searchPlaceholder: string;
    connectTitle: string;
    connectLead: string;
    connectAction: string;
    closeLabel: string;
    dragHint: string;
  }
> = {
  ru: {
    navOverview: 'Обзор',
    navModules: 'Возможности',
    navArchitecture: 'Архитектура',
    navCommands: 'Команды',
    navConnect: 'Подключить Vivian',
    eyebrow: 'Discord-бот · vivian.lat',
    heroLine1: 'Vivian — мультитул для Discord,',
    heroLine2: 'без аналогов',
    heroSubtitle:
      'Чат-бот на все руки. Музыка 24/7 через /play (YouTube без задержки), защита VirusTotal и Anti-Nuke, казино, профили и AI в одном решении.',
    ctaAdd: 'Добавить Vivian',
    ctaModules: 'Смотреть модули',
    scrollHint: 'Прокрутите для 3D-разбора',
    workspaceTitle: 'vivian / workspace',
    modulesHeading: 'Четыре модуля в едином ритме',
    modulesLead:
      'Выберите направление или вращайте 3D-блок мышью — каждый модуль напрямую связан со слоями архитектуры бота.',
    archEyebrow: 'Система бота целиком · 5 слоёв',
    archHeading: 'От хостинга до ответа в Discord',
    archLead:
      'Раскрытие на 100% показывает реальную архитектуру Vivian: облачный хостинг, шлюз Discord API, базу данных, модули и клиентский экран.',
    explodeLabel: 'Раскрытие слоёв',
    finishLabel: 'Оттенок студии',
    resetViewLabel: 'Сбросить ракурс',
    commandsHeading: 'Все 50 команд Vivian',
    commandsLead:
      'Музыка запускается только через /play — YouTube работает без задержки и 24/7 (/stay_247). Также поддерживаются Spotify, Yandex, SoundCloud и TTS.',
    searchPlaceholder: 'Найти команду (/play, /scan, /poker, /ask)...',
    connectTitle: 'Подключить Vivian к серверу',
    connectLead:
      'Выберите нужные модули и перейдите к авторизации Discord OAuth2. Все команды готовы сразу после добавления.',
    connectAction: 'Открыть Discord OAuth2',
    closeLabel: 'Закрыть',
    dragHint: 'Потяните 3D-модель, чтобы повернуть',
  },
  en: {
    navOverview: 'Overview',
    navModules: 'Features',
    navArchitecture: 'Architecture',
    navCommands: 'Commands',
    navConnect: 'Connect Vivian',
    eyebrow: 'Discord Bot · vivian.lat',
    heroLine1: 'Vivian — the Discord multitool,',
    heroLine2: 'without equal',
    heroSubtitle:
      'An all-in-one Discord bot. 24/7 zero-latency YouTube music via /play, VirusTotal & Anti-Nuke guard, Daily Coins casino, community profiles, and AI.',
    ctaAdd: 'Add Vivian',
    ctaModules: 'Explore modules',
    scrollHint: 'Scroll for 3D system breakdown',
    workspaceTitle: 'vivian / workspace',
    modulesHeading: 'Four modules working in sync',
    modulesLead:
      'Pick any feature or orbit the 3D core — each capability maps directly to Vivian’s runtime stack.',
    archEyebrow: 'Full Bot System · 5 Layers',
    archHeading: 'From cloud hosting to Discord reply',
    archLead:
      'At 100% exploded view, inspect every real layer: 24/7 cloud hosting, Discord Gateway v10, database cache, core modules, and Discord UI.',
    explodeLabel: 'System explosion',
    finishLabel: 'Studio tone',
    resetViewLabel: 'Reset angle',
    commandsHeading: 'All 50 Vivian commands',
    commandsLead:
      'Music works exclusively via /play with zero-latency 24/7 YouTube (/stay_247), plus Spotify, Yandex, SoundCloud, and /voice TTS.',
    searchPlaceholder: 'Filter commands (/play, /scan, /poker, /ask)...',
    connectTitle: 'Connect Vivian to your server',
    connectLead:
      'Pick the modules you plan to enable and continue to Discord OAuth2 authorization.',
    connectAction: 'Open Discord OAuth2',
    closeLabel: 'Close',
    dragHint: 'Drag 3D model to orbit',
  },
  cs: {
    navOverview: 'Přehled',
    navModules: 'Funkce',
    navArchitecture: 'Architektura',
    navCommands: 'Příkazy',
    navConnect: 'Připojit Vivian',
    eyebrow: 'Discord Bot · vivian.lat',
    heroLine1: 'Vivian — multitool pro Discord,',
    heroLine2: 'bez obdoby',
    heroSubtitle:
      'Univerzální chatbot na vše. Hudba 24/7 přes /play (YouTube bez zpoždění), VirusTotal & Anti-Nuke, kasino, profily a AI v jednom systému.',
    ctaAdd: 'Přidat Vivian',
    ctaModules: 'Zobrazit moduly',
    scrollHint: 'Posuňte pro 3D rozbor',
    workspaceTitle: 'vivian / workspace',
    modulesHeading: 'Čtyři moduly v dokonalém souladu',
    modulesLead:
      'Vyberte funkci nebo otočte 3D jádrem — každý modul přímo odpovídá vrstvám architektury bota.',
    archEyebrow: 'Kompletní systém · 5 vrstev',
    archHeading: 'Od cloud hostingu po odpověď v Discordu',
    archLead:
      'Rozložení na 100 % odhaluje celou architekturu Vivian: hosting 24/7, Discord Gateway, databázi, jádro modulů a rozhraní.',
    explodeLabel: 'Rozložení vrstev',
    finishLabel: 'Odstín studia',
    resetViewLabel: 'Obnovit pohled',
    commandsHeading: 'Všech 50 příkazů Vivian',
    commandsLead:
      'Hudba běží výhradně přes /play — YouTube bez zpoždění a 24/7 (/stay_247), plus Spotify, Yandex, SoundCloud a /voice TTS.',
    searchPlaceholder: 'Hledat příkaz (/play, /scan, /poker, /ask)...',
    connectTitle: 'Připojit Vivian na server',
    connectLead:
      'Vyberte moduly pro váš server a pokračujte přes autorizaci Discord OAuth2.',
    connectAction: 'Otevřít Discord OAuth2',
    closeLabel: 'Zavřít',
    dragHint: 'Tažením otočte 3D model',
  },
};

function smoothstep01(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Pure Apple-style scroll choreography mapping normalized page scroll (0..1)
 * to 3D sculpture position, scale, yaw, and 100% system explosion in Architecture.
 */
export function computeScrollStage(
  scrollProgress: number,
  isMobile: boolean,
): ScrollStageState {
  const s = Math.min(1, Math.max(0, scrollProgress));

  let section: ScrollStageState['section'] = 'hero';
  if (s >= 0.74) section = 'commands';
  else if (s >= 0.44) section = 'architecture';
  else if (s >= 0.16) section = 'modules';

  let modelX = 0;
  let modelY = isMobile ? -0.1 : 0.0;
  let modelScale = isMobile ? 0.64 : 0.92;
  let scrollYaw = 0;

  if (!isMobile) {
    if (s < 0.25) {
      const t = smoothstep01(s / 0.25);
      modelX = lerpNum(1.36, -1.82, t);
      modelY = lerpNum(0.0, 0.0, t);
      modelScale = lerpNum(0.90, 0.84, t);
      scrollYaw = lerpNum(0.0, 0.22, t);
    } else if (s < 0.48) {
      const t = smoothstep01((s - 0.25) / 0.23);
      modelX = lerpNum(-1.82, 0.0, t);
      modelY = lerpNum(0.0, 0.04, t);
      modelScale = lerpNum(0.84, 0.70, t);
      scrollYaw = lerpNum(0.22, -0.78, t);
    } else if (s < 0.68) {
      modelX = 0.0;
      modelY = 0.04;
      modelScale = 0.70;
      scrollYaw = -0.78;
    } else if (s < 0.85) {
      const t = smoothstep01((s - 0.68) / 0.17);
      modelX = lerpNum(0.0, 1.72, t);
      modelY = lerpNum(0.04, 0.02, t);
      modelScale = lerpNum(0.70, 0.78, t);
      scrollYaw = lerpNum(-0.78, -0.16, t);
    } else {
      modelX = 1.72;
      modelY = 0.02;
      modelScale = 0.78;
      scrollYaw = -0.16;
    }
  } else {
    modelX = 0;
    modelY = s < 0.18 ? -0.94 : 0.02;
    modelScale = s < 0.18 ? 0.50 : 0.48;
    scrollYaw = s < 0.42 ? s * 0.45 : -0.68;
  }

  // Reaches full 100% (1.0) in the Architecture section so all 5 bot system layers appear clearly
  let scrollExplode = 0;
  if (s > 0.36 && s < 0.84) {
    if (s < 0.50) {
      scrollExplode = smoothstep01((s - 0.36) / 0.14);
    } else if (s < 0.68) {
      scrollExplode = 1.0;
    } else {
      scrollExplode = 1.0 - smoothstep01((s - 0.68) / 0.16);
    }
  }

  const camZ = isMobile ? 6.7 : lerpNum(6.0, 6.4, smoothstep01(s));
  const camY = lerpNum(0.65, 0.95, smoothstep01(s));

  return {
    scroll: s,
    modelX,
    modelY,
    modelScale,
    cameraPos: [0, camY, camZ],
    cameraTarget: [0, 0.0, 0],
    scrollExplode,
    scrollYaw,
    section,
  };
}

/**
 * Computes generous Z/Y separation for the 5 Discord bot architecture layers.
 */
export function computeLayerExplosion(
  layerIndex: number,
  totalLayers: number,
  explodeProgress: number,
): { y: number; z: number } {
  const p = Math.min(1, Math.max(0, explodeProgress));
  if (p === 0 || totalLayers <= 1) return { y: 0, z: 0 };

  const center = (totalLayers - 1) / 2;
  const offset = layerIndex - center;
  return {
    y: offset * 0.14 * p,
    z: offset * 0.86 * p,
  };
}

export interface CoreKinematics {
  innerPrismAngle: number;
  outerRingAngle: number;
  floatBob: number;
  pulseStrength: number;
}

export function computeCoreKinematics(
  elapsedSeconds: number,
  boostActive: boolean,
): CoreKinematics {
  const t = Math.max(0, elapsedSeconds);
  const mult = boostActive ? 2.1 : 1.0;
  return {
    innerPrismAngle: t * 0.75 * mult,
    outerRingAngle: -t * 0.38 * mult,
    floatBob: Math.sin(t * 1.35) * 0.035,
    pulseStrength: 0.55 + 0.45 * Math.sin(t * 2.4 * mult),
  };
}

export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, dt);
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}
