<template>
  <div class="wheel-stage flex flex-col items-center select-none">
    <!-- Subtle overhead spotlight plate -->
    <div
      class="wheel-outer-frame relative flex items-center justify-center"
      :class="sizeClass"
    >
      <!-- Ambient warm halo behind the wheel -->
      <div class="wheel-halo pointer-events-none"></div>

      <!-- Canvas for wheel cabinet, brass bezel, enamel slices, pegs & lighting -->
      <canvas
        ref="wheelCanvas"
        class="wheel-canvas block w-full h-full"
        :class="{ 'cursor-pointer': interactive && !spinning && realPlayers.length >= 2 }"
        @click="handleCanvasClick"
      ></canvas>

      <!-- Confetti canvas layer on winner reveal -->
      <canvas
        ref="confettiCanvas"
        class="pointer-events-none absolute inset-0 w-full h-full z-20"
      ></canvas>

      <!-- Physical pinned top pointer / flapper (brass & ruby enamel) -->
      <div
        v-if="showPointer"
        class="wheel-pointer-anchor pointer-events-none"
        :style="{ transform: `translateX(-50%) rotate(${flapperAngle}deg)` }"
      >
        <svg
          viewBox="0 0 64 78"
          class="wheel-pointer-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="brassPivot" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fcf0be" />
              <stop offset="45%" stop-color="#d4a942" />
              <stop offset="100%" stop-color="#7c5610" />
            </linearGradient>
            <linearGradient id="pointerGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#8b6214" />
              <stop offset="35%" stop-color="#f7e4a3" />
              <stop offset="65%" stop-color="#d4a942" />
              <stop offset="100%" stop-color="#6e4b0c" />
            </linearGradient>
            <linearGradient id="pointerRuby" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ef4444" />
              <stop offset="45%" stop-color="#b91c2c" />
              <stop offset="100%" stop-color="#680c17" />
            </linearGradient>
            <filter id="pointerShadow" x="-30%" y="-20%" width="160%" height="160%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.65" />
            </filter>
          </defs>

          <g filter="url(#pointerShadow)">
            <!-- Teardrop brass housing -->
            <path
              d="M32 74 L12 24 C10 12 20 3 32 3 C44 3 54 12 52 24 Z"
              fill="url(#pointerGold)"
              stroke="#3a2707"
              stroke-width="1.5"
            />
            <!-- Deep ruby enamel inlay -->
            <path
              d="M32 63 L18 25 C17 16 23 10 32 10 C41 10 47 16 46 25 Z"
              fill="url(#pointerRuby)"
              stroke="rgba(255,235,175,0.45)"
              stroke-width="1"
            />
            <!-- Specular glass ridge -->
            <path
              d="M32 58 L24 26 C24 20 27 16 32 14"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              stroke-width="2"
              stroke-linecap="round"
            />
            <!-- Brass pivot screw cap -->
            <circle cx="32" cy="21" r="10.5" fill="url(#brassPivot)" stroke="#3d2908" stroke-width="1.4" />
            <circle cx="32" cy="21" r="5" fill="#2b1b06" opacity="0.85" />
            <circle cx="30" cy="19" r="2" fill="#fff7dc" opacity="0.9" />
          </g>
        </svg>
      </div>

      <!-- Tactile center turret / SPIN button -->
      <button
        v-if="interactive"
        type="button"
        class="wheel-hub-btn"
        :class="{ 'is-spinning': spinning, 'is-disabled': realPlayers.length < 2 && !spinning }"
        :disabled="spinning || realPlayers.length < 2"
        @click="spin"
        :title="realPlayers.length < 2 ? 'Agrega al menos 2 jugadores' : 'Girar la ruleta'"
      >
        <span class="wheel-hub-ring">
          <span class="wheel-hub-core">
            <template v-if="spinning">
              <span class="hub-spinner-dots" aria-hidden="true">
                <span></span><span></span><span></span>
              </span>
            </template>
            <template v-else>
              <span class="hub-label">GIRAR</span>
            </template>
          </span>
        </span>
      </button>

      <!-- Decorative center cap for showcase / preview mode -->
      <div v-else class="wheel-hub-btn pointer-events-none">
        <span class="wheel-hub-ring">
          <span class="wheel-hub-core">
            <svg viewBox="0 0 24 24" class="w-5 h-5 text-brass-200" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5l2.8 5.9 6.5.9-4.7 4.5 1.1 6.5L12 17.2l-5.7 3.1 1.1-6.5-4.7-4.5 6.5-.9L12 2.5z" />
            </svg>
          </span>
        </span>
      </div>
    </div>

    <!-- Winner highlight banner underneath the wheel (non-modal quick readout) -->
    <transition name="fade-scale">
      <div
        v-if="interactive && showLastWinnerBadge && winningSegment && !spinning"
        class="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-felt-900/85 border border-brass-400/30 shadow-lg backdrop-blur-md"
      >
        <span
          class="w-2.5 h-2.5 rounded-full ring-2 ring-brass-200/70"
          :style="{ backgroundColor: winningSegment.color }"
        ></span>
        <span class="text-[11px] uppercase tracking-widest text-brass-200/80 font-semibold">Último</span>
        <span class="text-xs font-bold text-ivory">{{ winningSegment.name }}</span>
      </div>
    </transition>

    <!-- Truth or Dare Modal on winner -->
    <TruthOrDareModal
      v-if="interactive && isModalOpen && selectedWinner"
      :player="selectedWinner.name"
      :player-color="selectedWinner.color"
      :player-id="selectedWinner.id"
      @close="handleModalClose"
      @remove-player="handleRemoveWinner"
      @spin-again="handleSpinAgain"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useGameStore, type Player } from '@/stores/gameStore';
import {
  playPegTick,
  playWinChime,
  playSpinStart,
  unlockAudio,
} from '@/composables/useWheelSound';

const props = withDefaults(
  defineProps<{
    interactive?: boolean;
    showPointer?: boolean;
    autoIdleRotate?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'full';
    openModalOnWin?: boolean;
    showLastWinnerBadge?: boolean;
  }>(),
  {
    interactive: true,
    showPointer: true,
    autoIdleRotate: false,
    size: 'lg',
    openModalOnWin: true,
    showLastWinnerBadge: true,
  }
);

const emit = defineEmits<{
  (e: 'winner', player: Player): void;
  (e: 'spin-start'): void;
}>();

const store = useGameStore();
const wheelCanvas = ref<HTMLCanvasElement | null>(null);
const confettiCanvas = ref<HTMLCanvasElement | null>(null);

const spinning = ref(false);
const isModalOpen = ref(false);
const selectedWinner = ref<Player | null>(null);
const winningSegment = ref<{ id: string; name: string; color: string } | null>(null);

const currentRotation = ref(0); // radians
const flapperAngle = ref(0); // degrees
const highlightWinnerId = ref<string | null>(null);
const previewPulse = ref(0);
const addedBounce = ref(0);

let animFrame: number | null = null;
let idleFrame: number | null = null;
let confettiFrame: number | null = null;
let resizeObserver: ResizeObserver | null = null;

// Flapper spring state
let flapperVel = 0;
let lastPegIndex = -1;

// Active spin state
let spinStartTime = 0;
let spinDuration = 0;
let spinStartAngle = 0;
let spinTargetAngle = 0;
let lastFrameTime = 0;

// Confetti particles
interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
}
let particles: ConfettiParticle[] = [];

const realPlayers = computed(() => store.players);
const segments = computed(() => store.wheelSegments);

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'w-[260px] h-[260px] sm:w-[300px] sm:h-[300px]';
  if (props.size === 'md') return 'w-[295px] h-[295px] sm:w-[350px] sm:h-[350px]';
  if (props.size === 'full') return 'w-[min(95vw,68dvh)] h-[min(95vw,68dvh)] sm:w-[min(86vw,74dvh)] sm:h-[min(86vw,74dvh)] max-w-[580px] max-h-[580px]';
  return 'w-[300px] h-[300px] sm:w-[390px] sm:h-[390px] lg:w-[416px] lg:h-[416px]';
});

const lightenHex = (hex: string, amount: number): string => {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(255 * amount)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(255 * amount)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(255 * amount)));
  return `rgb(${r}, ${g}, ${b})`;
};

const darkenHex = (hex: string, amount: number): string => lightenHex(hex, -amount);

const getPegCount = (segCount: number) => {
  if (segCount <= 0) return 12;
  if (segCount === 1) return 8;
  if (segCount <= 3) return segCount * 2;
  return segCount;
};

const truncateLabel = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string => {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(result + '…').width > maxWidth) {
    result = result.slice(0, -1);
  }
  return result + '…';
};

const drawWheel = () => {
  const canvas = wheelCanvas.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const rect = canvas.getBoundingClientRect();
  const size = Math.max(220, Math.round(Math.min(rect.width, rect.height) || 420));

  if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  // Leave a slight margin for cast shadow and bounce animation
  const bounceScale = 1 + Math.sin(addedBounce.value * Math.PI) * 0.018;
  const maxR = size * 0.455 * bounceScale;
  const outerWoodR = maxR;
  const brassOuterR = maxR * 0.962;
  const brassInnerR = maxR * 0.892;
  const wheelR = maxR * 0.865;
  const pegRingR = maxR * 0.842;

  // 1. Deep grounded ambient drop shadow under the physical wheel cabinet
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.022, outerWoodR * 0.995, 0, Math.PI * 2);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = size * 0.065;
  ctx.shadowOffsetY = size * 0.024;
  ctx.fillStyle = '#090f0d';
  ctx.fill();
  ctx.restore();

  // 2. Outer mahogany / walnut wooden rim
  const woodGrad = ctx.createRadialGradient(cx, cy - outerWoodR * 0.25, brassOuterR * 0.95, cx, cy, outerWoodR);
  woodGrad.addColorStop(0, '#5a381d');
  woodGrad.addColorStop(0.55, '#311d0d');
  woodGrad.addColorStop(1, '#190e06');
  ctx.beginPath();
  ctx.arc(cx, cy, outerWoodR, 0, Math.PI * 2);
  ctx.fillStyle = woodGrad;
  ctx.fill();

  // Crisp top highlight on wooden bevel
  ctx.beginPath();
  ctx.arc(cx, cy, outerWoodR - 1, -Math.PI * 0.92, -Math.PI * 0.08);
  ctx.strokeStyle = 'rgba(248, 224, 166, 0.22)';
  ctx.lineWidth = Math.max(1.2, size * 0.004);
  ctx.stroke();

  // 3. Machined brushed brass / gold bezel ring
  const brassSweep = ctx.createLinearGradient(0, 0, size, size);
  brassSweep.addColorStop(0, '#f9eab8');
  brassSweep.addColorStop(0.18, '#c99b32');
  brassSweep.addColorStop(0.36, '#75520f');
  brassSweep.addColorStop(0.55, '#f6e1a0');
  brassSweep.addColorStop(0.75, '#9d721a');
  brassSweep.addColorStop(0.92, '#f5de9a');
  brassSweep.addColorStop(1, '#6f4c0c');

  ctx.beginPath();
  ctx.arc(cx, cy, brassOuterR, 0, Math.PI * 2);
  ctx.fillStyle = brassSweep;
  ctx.fill();

  // Subtle concentric lathe grooves on brass ring
  ctx.beginPath();
  ctx.arc(cx, cy, (brassOuterR + brassInnerR) * 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(62, 41, 6, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Decorative recessed brass studs around outer bezel
  const studCount = 24;
  const studRingR = (brassOuterR + brassInnerR) * 0.5;
  const studR = Math.max(1.8, size * 0.0068);
  for (let i = 0; i < studCount; i++) {
    const a = (i / studCount) * Math.PI * 2 - Math.PI / 2;
    const sx = cx + Math.cos(a) * studRingR;
    const sy = cy + Math.sin(a) * studRingR;
    ctx.beginPath();
    ctx.arc(sx, sy, studR * 1.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 22, 4, 0.55)';
    ctx.fill();

    const sGrad = ctx.createRadialGradient(sx - studR * 0.35, sy - studR * 0.35, 0, sx, sy, studR);
    sGrad.addColorStop(0, '#fff7dc');
    sGrad.addColorStop(0.55, '#dfb44f');
    sGrad.addColorStop(1, '#66460b');
    ctx.beginPath();
    ctx.arc(sx, sy, studR, 0, Math.PI * 2);
    ctx.fillStyle = sGrad;
    ctx.fill();
  }

  // 4. Recessed dark inner track (gives realistic depth between bezel and wedges)
  ctx.beginPath();
  ctx.arc(cx, cy, brassInnerR, 0, Math.PI * 2);
  ctx.fillStyle = '#120d06';
  ctx.fill();

  // 5. Rotating wheel disc (enamel slices + gold dividers + text + pegs)
  const segList = segments.value;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(currentRotation.value);

  if (segList.length === 0) {
    // Tasteful empty state wheel
    const emptySlices = 8;
    const step = (Math.PI * 2) / emptySlices;
    for (let i = 0; i < emptySlices; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelR, i * step, (i + 1) * step);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#163329' : '#0f241d';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 169, 66, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.rotate(-currentRotation.value);
    ctx.font = `600 ${Math.round(size * 0.04)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(246, 227, 168, 0.85)';
    ctx.fillText('Agrega jugadores', 0, -wheelR * 0.48);
    ctx.font = `400 ${Math.round(size * 0.028)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(158, 179, 170, 0.78)';
    ctx.fillText('para armar tu ruleta', 0, -wheelR * 0.36);
  } else {
    const sliceAngle = (Math.PI * 2) / segList.length;

    // Draw each enamel slice
    segList.forEach((seg, i) => {
      const startAngle = i * sliceAngle;
      const endAngle = (i + 1) * sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelR, startAngle, endAngle);
      ctx.closePath();

      // Rich radial lacquer gradient (darker near center hub, vibrant toward outer rim)
      const grad = ctx.createRadialGradient(0, 0, wheelR * 0.14, 0, 0, wheelR);
      if (seg.isPreview) {
        grad.addColorStop(0, darkenHex(seg.color, 0.25));
        grad.addColorStop(0.55, seg.color);
        grad.addColorStop(1, lightenHex(seg.color, 0.18));
      } else if (highlightWinnerId.value === seg.id && !spinning.value) {
        grad.addColorStop(0, lightenHex(seg.color, 0.05));
        grad.addColorStop(0.6, lightenHex(seg.color, 0.22));
        grad.addColorStop(1, lightenHex(seg.color, 0.32));
      } else {
        grad.addColorStop(0, darkenHex(seg.color, 0.32));
        grad.addColorStop(0.45, darkenHex(seg.color, 0.04));
        grad.addColorStop(0.84, seg.color);
        grad.addColorStop(1, lightenHex(seg.color, 0.09));
      }

      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle inner satin sheen stripe near the center of each slice
      ctx.clip();
      const stripeGrad = ctx.createLinearGradient(
        Math.cos(midAngle - 0.1) * wheelR,
        Math.sin(midAngle - 0.1) * wheelR,
        Math.cos(midAngle + 0.1) * wheelR,
        Math.sin(midAngle + 0.1) * wheelR
      );
      stripeGrad.addColorStop(0, 'rgba(255,255,255,0)');
      stripeGrad.addColorStop(0.5, seg.isPreview ? 'rgba(255,246,204,0.22)' : 'rgba(255,255,255,0.09)');
      stripeGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = stripeGrad;
      ctx.fill();

      // Preview pulsing dashed highlight border
      if (seg.isPreview) {
        const pulseAlpha = 0.55 + Math.sin(previewPulse.value) * 0.35;
        ctx.strokeStyle = `rgba(255, 240, 175, ${pulseAlpha})`;
        ctx.lineWidth = Math.max(3, size * 0.01);
        ctx.setLineDash([8, 5]);
        ctx.strokeRect(-wheelR, -wheelR, wheelR * 2, wheelR * 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR - 3, startAngle + 0.01, endAngle - 0.01);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Winner glowing gold rim inside wedge
      if (highlightWinnerId.value === seg.id && !spinning.value) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wheelR - 2, startAngle, endAngle);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255, 232, 148, 0.92)';
        ctx.lineWidth = Math.max(3, size * 0.01);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp gold inlay divider lines between wedges
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(startAngle) * wheelR, Math.sin(startAngle) * wheelR);
      ctx.strokeStyle = 'rgba(28, 18, 5, 0.65)';
      ctx.lineWidth = Math.max(2.6, size * 0.0085);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(startAngle) * wheelR, Math.sin(startAngle) * wheelR);
      ctx.strokeStyle = '#efd281';
      ctx.lineWidth = Math.max(1.2, size * 0.0038);
      ctx.stroke();
      ctx.restore();
    });

    // Classic inner concentric gold pinstripe ring
    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.955, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246, 224, 152, 0.42)';
    ctx.lineWidth = Math.max(1, size * 0.0028);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, wheelR * 0.255, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246, 224, 152, 0.45)';
    ctx.lineWidth = Math.max(1, size * 0.003);
    ctx.stroke();

    // Draw player labels crisply inside every wedge
    const count = segList.length;
    const baseFontSize =
      count <= 4
        ? size * 0.056
        : count <= 6
          ? size * 0.048
          : count <= 10
            ? size * 0.04
            : count <= 14
              ? size * 0.032
              : size * 0.026;
    const maxTextWidth = wheelR * 0.56;

    segList.forEach((seg, i) => {
      const midAngle = (i + 0.5) * sliceAngle;
      const worldAngle = getNormalizedAngle(currentRotation.value + midAngle);
      const isLeftHalf = worldAngle > Math.PI / 2 && worldAngle < Math.PI * 1.5;

      ctx.save();
      ctx.rotate(midAngle);

      // Decorative diamond inlay dot near outer rim inside each slice
      const dotR = wheelR * 0.895;
      ctx.beginPath();
      ctx.arc(dotR, 0, Math.max(2, size * 0.0065), 0, Math.PI * 2);
      ctx.fillStyle = seg.isPreview ? '#fff6c9' : 'rgba(247, 232, 178, 0.8)';
      ctx.fill();

      // Rotate 180deg on the left half so names never appear upside-down
      if (isLeftHalf) {
        ctx.rotate(Math.PI);
      }

      // Player name
      ctx.font = `700 ${Math.round(baseFontSize)}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = isLeftHalf ? 'left' : 'right';
      ctx.textBaseline = 'middle';

      const displayLabel = truncateLabel(ctx, seg.isPreview ? `✦ ${seg.name}` : seg.name, maxTextWidth);
      const textX = isLeftHalf ? -wheelR * 0.825 : wheelR * 0.825;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 1.5;
      ctx.fillStyle = seg.isPreview ? '#fff9d6' : '#fffaf0';
      ctx.fillText(displayLabel, textX, 0);

      // Tiny "VISTA PREVIA" sub-tag for live preview slice when wedge is wide enough
      if (seg.isPreview && count <= 10) {
        ctx.font = `700 ${Math.max(8, Math.round(size * 0.019))}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = 'rgba(255, 240, 170, 0.92)';
        ctx.fillText('VISTA PREVIA', textX, baseFontSize * 0.78);
      }

      ctx.restore();
    });

    // Metallic rim pegs (clavos/topes) at every slice divider
    const pegCount = getPegCount(segList.length);
    const pegAngleStep = (Math.PI * 2) / pegCount;
    const pegR = Math.max(3.2, size * 0.0115);

    for (let i = 0; i < pegCount; i++) {
      const a = i * pegAngleStep;
      const px = Math.cos(a) * pegRingR;
      const py = Math.sin(a) * pegRingR;

      // Cast shadow
      ctx.beginPath();
      ctx.arc(px + 1, py + 1.5, pegR * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fill();

      // Chrome/brass sphere
      const pGrad = ctx.createRadialGradient(px - pegR * 0.35, py - pegR * 0.35, 0, px, py, pegR);
      pGrad.addColorStop(0, '#fffdf5');
      pGrad.addColorStop(0.45, '#e8c468');
      pGrad.addColorStop(0.85, '#8c6417');
      pGrad.addColorStop(1, '#3d2906');

      ctx.beginPath();
      ctx.arc(px, py, pegR, 0, Math.PI * 2);
      ctx.fillStyle = pGrad;
      ctx.fill();
    }
  }

  ctx.restore(); // End rotation

  // 6. Fixed inner rim shadow so the disc sits recessed inside the brass bezel
  const rimShadow = ctx.createRadialGradient(cx, cy, wheelR * 0.89, cx, cy, brassInnerR);
  rimShadow.addColorStop(0, 'rgba(0,0,0,0)');
  rimShadow.addColorStop(0.75, 'rgba(0,0,0,0.22)');
  rimShadow.addColorStop(1, 'rgba(0,0,0,0.68)');
  ctx.beginPath();
  ctx.arc(cx, cy, brassInnerR, 0, Math.PI * 2);
  ctx.fillStyle = rimShadow;
  ctx.fill();

  // 7. Fixed overhead chandelier gloss sheen (does NOT rotate — adds massive realism!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
  ctx.clip();

  const glossGrad = ctx.createLinearGradient(cx - wheelR * 0.7, cy - wheelR, cx + wheelR * 0.4, cy + wheelR * 0.5);
  glossGrad.addColorStop(0, 'rgba(255, 250, 232, 0.16)');
  glossGrad.addColorStop(0.32, 'rgba(255, 250, 232, 0.04)');
  glossGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
  glossGrad.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = glossGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle top crescent reflection
  ctx.beginPath();
  ctx.ellipse(cx, cy - wheelR * 0.52, wheelR * 0.62, wheelR * 0.26, -0.08, 0, Math.PI * 2);
  const arcGlow = ctx.createRadialGradient(cx, cy - wheelR * 0.58, 0, cx, cy - wheelR * 0.52, wheelR * 0.6);
  arcGlow.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
  arcGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = arcGlow;
  ctx.fill();
  ctx.restore();

  // 8. Center shadow ring beneath the turret hub button
  const hubShadow = ctx.createRadialGradient(cx, cy, wheelR * 0.12, cx, cy, wheelR * 0.27);
  hubShadow.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
  hubShadow.addColorStop(0.7, 'rgba(0, 0, 0, 0.35)');
  hubShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.beginPath();
  ctx.arc(cx, cy, wheelR * 0.27, 0, Math.PI * 2);
  ctx.fillStyle = hubShadow;
  ctx.fill();

  ctx.restore();
};

const getNormalizedAngle = (angle: number) => {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
};

const getCurrentPegIndex = (rotation: number, segCount: number) => {
  const pegCount = getPegCount(segCount);
  const pegStep = (Math.PI * 2) / pegCount;
  // Pointer sits at -PI/2 (top 12 o'clock)
  const pointerAngleOnWheel = getNormalizedAngle(-rotation - Math.PI / 2);
  return Math.floor(pointerAngleOnWheel / pegStep) % pegCount;
};

const resolveWinnerFromRotation = (rotation: number): Player | null => {
  const players = realPlayers.value;
  if (players.length === 0) return null;
  const sliceAngle = (Math.PI * 2) / players.length;
  const pointerAngleOnWheel = getNormalizedAngle(-rotation - Math.PI / 2);
  const index = Math.floor(pointerAngleOnWheel / sliceAngle) % players.length;
  return players[index] ?? players[0];
};

// Realistic damped ease-out curve (slows dramatically at the end for suspense!)
const easeOutQuintic = (t: number) => 1 - Math.pow(1 - t, 4.3);

const launchConfetti = () => {
  const canvas = confettiCanvas.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width || 420;
  const h = rect.height || 420;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  const colors = ['#f6e3a8', '#d4a942', '#fff7dc', '#ef4444', '#10b981', '#ffffff'];
  particles = Array.from({ length: 46 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 3.2 + Math.random() * 5.8;
    return {
      x: w / 2,
      y: h * 0.14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 0,
      maxLife: 58 + Math.random() * 34,
    };
  });

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const stepConfetti = () => {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    let alive = 0;
    for (const p of particles) {
      p.life += 1;
      if (p.life >= p.maxLife) continue;
      alive++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.17;
      p.vx *= 0.985;
      p.rotation += p.vRot;

      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      ctx.restore();
    }

    ctx.restore();
    if (alive > 0) {
      confettiFrame = requestAnimationFrame(stepConfetti);
    } else {
      confettiFrame = null;
    }
  };

  if (confettiFrame) cancelAnimationFrame(confettiFrame);
  confettiFrame = requestAnimationFrame(stepConfetti);
};

const handleCanvasClick = () => {
  if (props.interactive && !spinning.value && realPlayers.value.length >= 2) {
    spin();
  }
};

const spin = () => {
  if (spinning.value || realPlayers.value.length < 2) return;

  // Commit preview clear before spinning so winner matches real players accurately
  if (store.previewPlayerName.trim()) {
    store.setPreviewPlayerName('');
  }

  spinning.value = true;
  highlightWinnerId.value = null;
  isModalOpen.value = false;
  unlockAudio();
  if (store.soundEnabled && props.interactive) {
    playSpinStart();
  }
  emit('spin-start');

  const count = realPlayers.value.length;
  // Pick a random target angle spanning 6 to 9 full rotations + random fraction
  const fullTurns = 6 + Math.floor(Math.random() * 4);
  const extraAngle = Math.random() * Math.PI * 2;
  spinStartAngle = currentRotation.value;
  spinTargetAngle = spinStartAngle + fullTurns * Math.PI * 2 + extraAngle;
  spinDuration = 4400 + Math.random() * 1400;
  spinStartTime = performance.now();
  lastFrameTime = spinStartTime;
  lastPegIndex = getCurrentPegIndex(currentRotation.value, count);
  flapperVel = 0;

  const animate = (now: number) => {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    const elapsed = now - spinStartTime;
    const progress = Math.min(1, elapsed / spinDuration);
    const eased = easeOutQuintic(progress);

    const prevRot = currentRotation.value;
    currentRotation.value = spinStartAngle + (spinTargetAngle - spinStartAngle) * eased;
    const speedRatio = Math.max(0, 1 - progress);

    // Detect peg crossings for authentic flapper deflection & tick audio
    const pegIdx = getCurrentPegIndex(currentRotation.value, count);
    if (pegIdx !== lastPegIndex && Math.abs(currentRotation.value - prevRot) > 0.0005) {
      lastPegIndex = pegIdx;
      // Kick flapper backward against spin direction
      flapperAngle.value = Math.max(-34, Math.min(-14, -18 - speedRatio * 14));
      flapperVel = 0;
      if (store.soundEnabled && props.interactive) {
        playPegTick(speedRatio);
      }
    }

    // Damped spring return for the top pointer
    const springK = 220;
    const damping = 16;
    const force = -springK * flapperAngle.value - damping * flapperVel;
    flapperVel += force * dt;
    flapperAngle.value += flapperVel * dt;

    drawWheel();

    if (progress < 1) {
      animFrame = requestAnimationFrame(animate);
    } else {
      currentRotation.value = spinTargetAngle;
      flapperAngle.value = 0;
      flapperVel = 0;
      spinning.value = false;
      animFrame = null;

      const winner = resolveWinnerFromRotation(currentRotation.value);
      if (winner) {
        highlightWinnerId.value = winner.id;
        winningSegment.value = { id: winner.id, name: winner.name, color: winner.color };
        store.recordWinner(winner);
        selectedWinner.value = winner;
        drawWheel();
        launchConfetti();
        if (store.soundEnabled && props.interactive) {
          playWinChime();
        }
        emit('winner', winner);
        if (props.openModalOnWin) {
          setTimeout(() => {
            if (!spinning.value && selectedWinner.value) {
              isModalOpen.value = true;
            }
          }, 520);
        }
      }
    }
  };

  if (animFrame) cancelAnimationFrame(animFrame);
  animFrame = requestAnimationFrame(animate);
};

const handleModalClose = () => {
  isModalOpen.value = false;
  if (store.removeWinnerAfterSpin && selectedWinner.value) {
    store.removePlayer(selectedWinner.value.id);
    highlightWinnerId.value = null;
    winningSegment.value = null;
    selectedWinner.value = null;
  }
};

const handleRemoveWinner = (playerId: string) => {
  store.removePlayer(playerId);
  isModalOpen.value = false;
  highlightWinnerId.value = null;
  winningSegment.value = null;
  selectedWinner.value = null;
};

const handleSpinAgain = () => {
  handleModalClose();
  if (realPlayers.value.length >= 2) {
    setTimeout(() => spin(), 180);
  }
};

// Gently animate preview pulse & newly added bounce + optional idle showcase rotation
const startAmbientLoop = () => {
  let prev = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    let needsDraw = false;

    if (store.previewPlayerName.trim().length > 0) {
      previewPulse.value += dt * 4.8;
      needsDraw = true;
    }

    if (addedBounce.value > 0) {
      addedBounce.value = Math.max(0, addedBounce.value - dt * 2.8);
      needsDraw = true;
    }

    if (props.autoIdleRotate && !spinning.value) {
      currentRotation.value += dt * 0.16;
      needsDraw = true;
    }

    if (needsDraw && !spinning.value) {
      drawWheel();
    }

    idleFrame = requestAnimationFrame(loop);
  };
  idleFrame = requestAnimationFrame(loop);
};

// Watch live segments & colors so every change updates the wheel instantly!
watch(
  () => store.wheelSegments,
  () => {
    if (!spinning.value) {
      drawWheel();
    }
  },
  { deep: true }
);

watch(
  () => store.lastAddedId,
  (newVal) => {
    if (newVal) {
      addedBounce.value = 1;
      // Rotate gently so the newly added player slice is clearly visible near top-right if idle
      if (!spinning.value && realPlayers.value.length > 0) {
        const count = realPlayers.value.length;
        const sliceAngle = (Math.PI * 2) / count;
        const newIdx = realPlayers.value.findIndex(p => p.id === newVal);
        if (newIdx >= 0) {
          // Ease wheel gently so new slice sits comfortably at ~2 o'clock (visible, not hidden)
          const targetMid = (newIdx + 0.5) * sliceAngle;
          const desiredAngle = -Math.PI / 6;
          currentRotation.value = desiredAngle - targetMid;
        }
      }
      drawWheel();
    }
  }
);

onMounted(() => {
  drawWheel();
  startAmbientLoop();

  if (wheelCanvas.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      if (!spinning.value) drawWheel();
    });
    resizeObserver.observe(wheelCanvas.value);
  }
});

onUnmounted(() => {
  if (animFrame) cancelAnimationFrame(animFrame);
  if (idleFrame) cancelAnimationFrame(idleFrame);
  if (confettiFrame) cancelAnimationFrame(confettiFrame);
  if (resizeObserver) resizeObserver.disconnect();
});

defineExpose({ spin, spinning });
</script>

<style scoped>
.wheel-outer-frame {
  aspect-ratio: 1 / 1;
  max-width: 100%;
}

.wheel-halo {
  position: absolute;
  inset: 5%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212, 169, 66, 0.24) 0%, rgba(27, 61, 50, 0.16) 52%, transparent 74%);
  filter: blur(18px);
  z-index: 0;
}

.wheel-canvas {
  position: relative;
  z-index: 2;
}

.wheel-pointer-anchor {
  position: absolute;
  top: -1.5%;
  left: 50%;
  transform-origin: 50% 24%;
  z-index: 15;
  width: 13.5%;
  max-width: 58px;
  min-width: 34px;
  will-change: transform;
}

.wheel-pointer-svg {
  display: block;
  width: 100%;
  height: auto;
}

.wheel-hub-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 21%;
  height: 21%;
  min-width: 56px;
  min-height: 56px;
  border-radius: 9999px;
  padding: 0;
  z-index: 12;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: transform 0.16s ease, filter 0.16s ease;
}

.wheel-hub-btn:hover:not(:disabled) {
  transform: translate(-50%, -50%) scale(1.05);
  filter: brightness(1.08);
}

.wheel-hub-btn:active:not(:disabled) {
  transform: translate(-50%, -50%) scale(0.96);
}

.wheel-hub-btn.is-disabled {
  cursor: not-allowed;
  opacity: 0.85;
}

.wheel-hub-ring {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: 9999px;
  padding: 7%;
  background: linear-gradient(145deg, #fbf0c4 0%, #d4a942 40%, #7d5710 78%, #f1d484 100%);
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.72),
    0 2px 6px rgba(0, 0, 0, 0.55),
    inset 0 1px 2px rgba(255, 251, 232, 0.8);
}

.wheel-hub-core {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 30%, #244035 0%, #101f19 62%, #070e0b 100%);
  border: 1.5px solid rgba(246, 224, 152, 0.45);
  box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.65);
}

.hub-label {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: clamp(0.62rem, 2.2cqi, 0.88rem);
  font-weight: 800;
  letter-spacing: 0.14em;
  color: #f8e6ad;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
}

.hub-spinner-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.hub-spinner-dots span {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #f6e098;
  animation: hubPulse 0.9s infinite ease-in-out both;
}

.hub-spinner-dots span:nth-child(2) {
  animation-delay: 0.18s;
}

.hub-spinner-dots span:nth-child(3) {
  animation-delay: 0.36s;
}

@keyframes hubPulse {
  0%, 80%, 100% {
    transform: scale(0.55);
    opacity: 0.4;
  }
  40% {
    transform: scale(1.1);
    opacity: 1;
  }
}
</style>
