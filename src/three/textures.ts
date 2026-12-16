import * as THREE from 'three';
import { LocaleCode, WorkspaceTabId } from './vivianLogic';

export interface VivianTextures {
  brushedBump: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  hostingMap: THREE.CanvasTexture;
  gatewayMap: THREE.CanvasTexture;
  databaseMap: THREE.CanvasTexture;
  modulesMap: THREE.CanvasTexture;
  coreDisplayMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  updateCoreDisplay: (tabId: WorkspaceTabId, locale: LocaleCode) => void;
  dispose: () => void;
}

function configureTex(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeatX === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = repeatY === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createSystemLayerTexture(
  maxAnisotropy: number,
  opts: {
    stepCode: string;
    heading: string;
    subline: string;
    rows: [string, string][];
    accentTag: string;
  },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#181c19');
  bgGrad.addColorStop(1, '#111412');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Micro CAD alignment crosshairs on corners
  ctx.strokeStyle = 'rgba(184, 234, 87, 0.22)';
  ctx.lineWidth = 2;
  for (const [cx, cy] of [
    [76, 76],
    [948, 76],
    [76, 948],
    [948, 948],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer precision border
  ctx.strokeStyle = 'rgba(184, 234, 87, 0.34)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 44, 44, 936, 936, 72);
  ctx.stroke();

  // Header metadata
  ctx.fillStyle = '#b8ea57';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(opts.stepCode, 96, 148);

  ctx.fillStyle = '#8b9487';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(opts.accentTag, 928, 148);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f6f8f4';
  ctx.font = '700 62px "Unbounded", sans-serif';
  ctx.fillText(opts.heading, 96, 238);

  ctx.fillStyle = '#aab2a7';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText(opts.subline, 96, 300);

  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 352);
  ctx.lineTo(928, 352);
  ctx.stroke();

  opts.rows.forEach(([k, v], idx) => {
    const ry = 408 + idx * 170;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    drawRoundedRect(ctx, 96, ry, 832, 136, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#a6dc48';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(k, 136, ry + 54);

    ctx.fillStyle = '#f5f7f4';
    ctx.font = '700 33px "Manrope", sans-serif';
    ctx.fillText(v, 136, ry + 104);
  });

  return configureTex(new THREE.CanvasTexture(canvas), maxAnisotropy, true);
}

function drawCoreScreen(
  canvas: HTMLCanvasElement,
  tabId: WorkspaceTabId,
  locale: LocaleCode,
) {
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width; // 1536
  const H = canvas.height; // 1536
  const s = W / 1024; // 1.5x scale helper

  ctx.save();
  ctx.scale(s, s);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#141815');
  bgGrad.addColorStop(1, '#0e110f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle top studio reflection glow inside OLED glass
  const topGlow = ctx.createRadialGradient(512, 110, 20, 512, 110, 560);
  topGlow.addColorStop(0, 'rgba(184, 234, 87, 0.08)');
  topGlow.addColorStop(1, 'rgba(184, 234, 87, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, 1024, 520);

  ctx.strokeStyle = 'rgba(184, 234, 87, 0.24)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 40, 40, 944, 944, 78);
  ctx.stroke();

  // Top Header Bar inside OLED
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 80px "Unbounded", sans-serif';
  ctx.fillText('vivian.', 92, 166);

  ctx.fillStyle = '#b8ea57';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('05 · DISCORD CLIENT UI', 94, 216);

  // Right status chip (clean text + indicator dot, non-pulsing)
  ctx.fillStyle = 'rgba(184, 234, 87, 0.14)';
  drawRoundedRect(ctx, 730, 112, 202, 54, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(184, 234, 87, 0.40)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8ea57';
  ctx.beginPath();
  ctx.arc(760, 139, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('ONLINE 24/7', 778, 147);

  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 258);
  ctx.lineTo(932, 258);
  ctx.stroke();

  // Channel header + screen mode indicator
  const screenContent: Record<
    WorkspaceTabId,
    {
      channel: string;
      badge: string;
      user: string;
      cmd: string;
      replyTitle: string;
      replyBody: string;
      metaLeft: string;
      metaRight: string;
      progress: number;
      bars: boolean;
    }
  > = {
    music: {
      channel: '# music-247',
      badge: 'YOUTUBE · 0 MS',
      user: 'mira',
      cmd: '/play Midnight City — YouTube',
      replyTitle: locale === 'en' ? 'Playing 24/7 · /stay_247' : 'Играет без задержки · /stay_247',
      replyBody: 'YouTube · Spotify · Yandex · SoundCloud · TTS',
      metaLeft: '01:42',
      metaRight: '03:20 · 48 kHz',
      progress: 0.56,
      bars: true,
    },
    moderation: {
      channel: '# guard-logs',
      badge: 'VIRUSTOTAL · GUARD',
      user: 'youki',
      cmd: '/scan https://files.example/build.zip',
      replyTitle: locale === 'en' ? '0 / 72 threats · Anti-Nuke Armed' : '0 угроз · Anti-Nuke активен',
      replyBody: '/threatcheck · /jail · /lockdown · /logs',
      metaLeft: 'SHIELD OK',
      metaRight: '14 GUARD TOOLS',
      progress: 1.0,
      bars: false,
    },
    activity: {
      channel: '# lounge-ai',
      badge: 'COMMUNITY · AI',
      user: 'soren',
      cmd: '/ask @Vivian + /profile',
      replyTitle: locale === 'en' ? 'Level 18 · 4,200 Daily Coins' : 'Уровень 18 · 4 200 Daily Coins',
      replyBody: '/poker · /blackjack · /marry · /image',
      metaLeft: 'XP 84%',
      metaRight: 'RANK #4',
      progress: 0.84,
      bars: false,
    },
  };

  const c = screenContent[tabId];

  ctx.fillStyle = '#b8ea57';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(c.channel, 92, 320);

  ctx.fillStyle = '#9aa497';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(c.badge, 932, 320);
  ctx.textAlign = 'left';

  // User Command Bubble
  ctx.fillStyle = '#1c211d';
  drawRoundedRect(ctx, 92, 356, 840, 152, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#b8ea57';
  ctx.beginPath();
  ctx.arc(164, 432, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#151814';
  ctx.font = '700 34px "Manrope", sans-serif';
  ctx.fillText(c.user.charAt(0), 152, 444);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "Manrope", sans-serif';
  ctx.fillText(c.user, 224, 416);
  ctx.fillStyle = '#d7dfd4';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText(c.cmd, 224, 468);

  // Vivian Embed Response Card
  ctx.fillStyle = '#1d2719';
  drawRoundedRect(ctx, 92, 536, 840, 264, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(184, 234, 87, 0.50)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(164, 608, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#151814';
  ctx.font = '700 30px "Unbounded", sans-serif';
  ctx.fillText('V', 150, 620);

  ctx.fillStyle = '#b8ea57';
  ctx.font = '700 30px "Manrope", sans-serif';
  ctx.fillText('Vivian', 224, 596);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "Manrope", sans-serif';
  ctx.fillText(c.replyTitle, 224, 644);

  ctx.fillStyle = '#aeb9aa';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(c.replyBody, 132, 704);

  // Progress / Status Bar
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  drawRoundedRect(ctx, 132, 732, 760, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#b8ea57';
  drawRoundedRect(ctx, 132, 732, Math.max(24, 760 * c.progress), 12, 6);
  ctx.fill();

  ctx.fillStyle = '#9aa497';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(c.metaLeft, 132, 776);
  ctx.textAlign = 'right';
  ctx.fillText(c.metaRight, 892, 776);
  ctx.textAlign = 'left';

  // Crisp spectrum strip / footer command strip
  if (c.bars) {
    const heights = [18, 34, 24, 46, 28, 52, 36, 22, 42, 30, 48, 26, 38, 20, 32, 44, 24];
    heights.forEach((h, i) => {
      const bx = 94 + i * 24;
      ctx.fillStyle = i % 2 === 0 ? '#b8ea57' : 'rgba(184, 234, 87, 0.45)';
      drawRoundedRect(ctx, bx, 896 - h, 10, h, 5);
      ctx.fill();
    });
    ctx.fillStyle = '#9ea89b';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('/play · /stay_247 · /queue', 932, 888);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#9ea89b';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText('/play · /scan · /poker · /profile · /ask', 92, 884);
  }

  ctx.restore();
}

export function createVivianTextures(maxAnisotropy: number): VivianTextures {
  // 1. Fine anodized brushed metal micro-relief
  const brushedCanvas = document.createElement('canvas');
  brushedCanvas.width = 512;
  brushedCanvas.height = 512;
  const bCtx = brushedCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const v = 116 + Math.floor(Math.sin(y * 2.1) * 10 + ((y * 37) % 19));
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(0, y, 512, 1);
  }
  const brushedBump = configureTex(
    new THREE.CanvasTexture(brushedCanvas),
    maxAnisotropy,
    false,
    2,
    2,
  );

  // 2. Fine ceramic micro-grain
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#808080';
  sCtx.fillRect(0, 0, 512, 512);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 6000; i++) {
    const v = 115 + Math.floor(rand() * 26);
    sCtx.fillStyle = `rgb(${v},${v},${v})`;
    sCtx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  const stoneBump = configureTex(new THREE.CanvasTexture(stoneCanvas), maxAnisotropy, false, 2, 2);

  // 3. Layer 0: HOSTING & CLOUD
  const hostingMap = createSystemLayerTexture(maxAnisotropy, {
    stepCode: '01 · HOSTING',
    heading: 'HOSTING',
    subline: 'hosting-discord · EU-Node',
    accentTag: '99.98% SLA',
    rows: [
      ['PROCESS', 'Docker · Auto-Restart 24/7'],
      ['NETWORK', 'Low-Latency EU Dedicated Bus'],
      ['PROTECTION', 'Isolated Firewall & TLS 1.3'],
    ],
  });

  // 4. Layer 1: DISCORD GATEWAY API
  const gatewayMap = createSystemLayerTexture(maxAnisotropy, {
    stepCode: '02 · DISCORD API',
    heading: 'GATEWAY',
    subline: 'discord-gateway v10 · WS',
    accentTag: '< 18 MS',
    rows: [
      ['TRANSPORT', 'WebSocket Shards · Real-Time'],
      ['COMMANDS', 'Slash / Only · @Vivian'],
      ['SECURITY', 'VirusTotal /scan · Anti-Nuke'],
    ],
  });

  // 5. Layer 2: DATABASE & CACHE
  const databaseMap = createSystemLayerTexture(maxAnisotropy, {
    stepCode: '03 · DATABASE',
    heading: 'DATABASE',
    subline: 'postgres + redis · State',
    accentTag: 'ACID + CACHE',
    rows: [
      ['COMMUNITY', '/profile · /wall_post · /marry'],
      ['ECONOMY', '/daily · /poker · /blackjack'],
      ['GUARD LOGS', '/warnings · /jail · /logs'],
    ],
  });

  // 6. Layer 3: MODULES & AI ENGINE
  const modulesMap = createSystemLayerTexture(maxAnisotropy, {
    stepCode: '04 · MODULES',
    heading: 'ENGINE',
    subline: 'music 24/7 · guard · casino · ai',
    accentTag: 'VIVIAN SOC',
    rows: [
      ['AUDIO 24/7', '/play YouTube 0ms · /stay_247'],
      ['SECURITY', '/scan · /lockdown · Anti-Nuke'],
      ['AI CORE', '/ask · /image · @Vivian'],
    ],
  });

  // 7. Layer 4: HIGH-DPI LIVE INTERACTIVE OLED DISPLAY (1536x1536)
  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 1536;
  displayCanvas.height = 1536;
  drawCoreScreen(displayCanvas, 'music', 'ru');

  const coreDisplayMap = configureTex(
    new THREE.CanvasTexture(displayCanvas),
    maxAnisotropy,
    true,
  );

  const updateCoreDisplay = (tabId: WorkspaceTabId, locale: LocaleCode) => {
    drawCoreScreen(displayCanvas, tabId, locale);
    coreDisplayMap.needsUpdate = true;
  };

  // 8. Soft radial contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(256, 256, 28, 256, 256, 256);
  grad.addColorStop(0, 'rgba(18, 22, 18, 0.34)');
  grad.addColorStop(0.45, 'rgba(18, 22, 18, 0.14)');
  grad.addColorStop(0.75, 'rgba(18, 22, 18, 0.04)');
  grad.addColorStop(1, 'rgba(18, 22, 18, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 512, 512);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;

  return {
    brushedBump,
    stoneBump,
    hostingMap,
    gatewayMap,
    databaseMap,
    modulesMap,
    coreDisplayMap,
    contactShadowMap,
    updateCoreDisplay,
    dispose: () => {
      brushedBump.dispose();
      stoneBump.dispose();
      hostingMap.dispose();
      gatewayMap.dispose();
      databaseMap.dispose();
      modulesMap.dispose();
      coreDisplayMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
