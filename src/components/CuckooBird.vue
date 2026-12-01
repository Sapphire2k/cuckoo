<script setup lang="ts">
// The cuckoo from the logo, in its glowing clock door. Face and motion follow the mood.
import type { Mood } from '../composables/useRunner'

withDefaults(defineProps<{ mood?: Mood; size?: number; door?: boolean }>(), {
  mood: 'calm',
  size: 160,
  door: true,
})
const INK = '#141218'
const spots = [[-14, -4], [-6, -8], [-10, 4], [-2, 0], [-16, 8], [-6, 10]]
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 200 200" class="bird" :class="mood" role="img" :aria-label="`cuckoo ${mood}`">
    <defs>
      <radialGradient id="cbHalo" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stop-color="#ffb35c" stop-opacity="0.5" />
        <stop offset="100%" stop-color="#ff8a3d" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="cbDoor" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="#ffd690" />
        <stop offset="55%" stop-color="#f5953f" />
        <stop offset="100%" stop-color="#c25a22" />
      </radialGradient>
    </defs>

    <g v-if="door" class="door">
      <circle cx="100" cy="104" r="98" fill="url(#cbHalo)" />
      <path d="M34 176 V72 Q34 34 100 30 Q166 34 166 72 V176 Z" fill="url(#cbDoor)" stroke="#6e2d10" stroke-width="7" />
      <g class="face" stroke="#fff1d6" fill="none" opacity="0.45" stroke-linecap="round">
        <circle cx="100" cy="86" r="42" stroke-width="2.5" />
        <circle cx="100" cy="86" r="36" stroke-width="1" stroke-dasharray="2 4" />
        <path d="M100 48 v8 M138 86 h-8 M62 86 h8" stroke-width="3" />
        <path class="hand" d="M100 86 V54" stroke-width="3.5" />
        <path class="hand2" d="M100 86 L124 70" stroke-width="3" />
      </g>
      <g fill="none" stroke="#fff1d6" opacity="0.25" stroke-width="3">
        <circle cx="52" cy="64" r="10" stroke-dasharray="4 3" />
        <circle cx="150" cy="104" r="9" stroke-dasharray="4 3" />
      </g>
      <rect x="30" y="150" width="140" height="26" rx="6" fill="#d8692a" stroke="#6e2d10" stroke-width="5" />
    </g>

    <g class="body">
      <!-- wings -->
      <g class="wing left">
        <path d="M70 128 C52 116 34 110 28 118 C24 130 40 146 66 150 Z" fill="#4a4850" :stroke="INK" stroke-width="3.5" stroke-linejoin="round" />
        <circle v-for="(s, i) in spots" :key="'l' + i" :cx="52 + s[0]" :cy="130 + s[1]" r="2.4" fill="#8e8c96" />
      </g>
      <g class="wing right">
        <path d="M130 128 C148 116 166 110 172 118 C176 130 160 146 134 150 Z" fill="#4a4850" :stroke="INK" stroke-width="3.5" stroke-linejoin="round" />
        <circle v-for="(s, i) in spots" :key="'r' + i" :cx="148 - s[0]" :cy="130 + s[1]" r="2.4" fill="#8e8c96" />
      </g>
      <!-- body + belly -->
      <path d="M68 122 C66 150 72 172 100 174 C128 172 134 150 132 122 Z" fill="#2b2930" :stroke="INK" stroke-width="3.5" />
      <ellipse cx="100" cy="152" rx="20" ry="20" fill="#eedfc6" />
      <path d="M82 136 q4 5 9 0 q4 5 9 0 q4 5 9 0 q4 5 9 0" fill="#9a7b62" />
      <!-- crest -->
      <g fill="#2b2930" :stroke="INK" stroke-width="2.5" stroke-linejoin="round">
        <path d="M96 70 C88 56 84 46 92 44 C98 46 100 58 100 70 Z" />
        <path d="M102 70 C104 56 110 48 116 50 C118 56 110 64 104 72 Z" />
        <path d="M94 72 C84 66 76 62 78 58 C84 56 92 64 96 70 Z" />
      </g>
      <!-- head -->
      <circle cx="100" cy="104" r="36" fill="#2b2930" :stroke="INK" stroke-width="3.5" />
      <path d="M100 96 C92 86 72 88 72 106 C72 124 88 132 100 132 C112 132 128 124 128 106 C128 88 108 86 100 96 Z" fill="#eedfc6" />
      <ellipse cx="80" cy="116" rx="6.5" ry="4" fill="#ff8fa6" opacity="0.8" />
      <ellipse cx="120" cy="116" rx="6.5" ry="4" fill="#ff8fa6" opacity="0.8" />

      <!-- eyes -->
      <g v-if="mood === 'sleepy'" stroke="#141218" stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M82 106 q6 5 12 0" /><path d="M106 106 q6 5 12 0" />
      </g>
      <g v-else-if="mood === 'happy'" stroke="#141218" stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M82 107 q6 -8 12 0" /><path d="M106 107 q6 -8 12 0" />
      </g>
      <g v-else>
        <circle cx="88" cy="105" :r="mood === 'urgent' ? 8 : 7" fill="#141218" />
        <circle cx="112" cy="105" :r="mood === 'urgent' ? 8 : 7" fill="#141218" />
        <circle cx="90.5" cy="102" r="2.6" fill="#fff" />
        <circle cx="114.5" cy="102" r="2.6" fill="#fff" />
        <g v-if="mood === 'urgent'" stroke="#141218" stroke-width="3" stroke-linecap="round">
          <path d="M80 92 L94 96" /><path d="M120 92 L106 96" />
        </g>
      </g>

      <!-- beak: open when calling or cheering -->
      <g v-if="mood !== 'calm' && mood !== 'sleepy'">
        <path d="M91 114 Q100 108 109 114 L100 119 Z" fill="#ff8a2a" stroke="#6e2d10" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M93 118 Q100 132 107 118 Z" fill="#b0441b" stroke="#6e2d10" stroke-width="1.5" />
        <path d="M96 124 Q100 128 104 124" fill="#ff8fa6" />
      </g>
      <path v-else d="M91 113 Q100 108 109 113 L100 122 Z" fill="#ff8a2a" stroke="#6e2d10" stroke-width="1.5" stroke-linejoin="round" />

      <path v-if="mood === 'urgent'" class="sweat" d="M134 84 q-6 9 0 12 q6 -3 0 -12 Z" fill="#8fd3ff" />
      <g v-if="mood === 'sleepy'" fill="#cbbde9" font-weight="700">
        <text x="138" y="70" class="zz" font-size="18">z</text>
        <text x="152" y="54" class="zz z2" font-size="14">z</text>
      </g>
      <g v-if="mood === 'gentle'" class="notes" fill="#ffe0b0">
        <text x="146" y="78" font-size="20">♪</text>
        <text x="160" y="58" font-size="15">♫</text>
      </g>
    </g>
  </svg>
</template>

<style scoped src="./cuckoo-bird.css"></style>
