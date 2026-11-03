<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CELEBRATIONS } from '../data/celebrations'
import './CelebrationReminder.css'

// Rules
//  - Only on the Dashboard, bottom-right.
//  - Shows for celebrations that are today, tomorrow or in 2 days.
//  - First dashboard visit of the day: appears right away.
//  - If the user leaves the dashboard without acting, it hides everywhere. On coming back it
//    re-appears only after they stay on the dashboard for REAPPEAR_AFTER_MS.
//  - "Dismiss" (or X) = hidden for the rest of the day.
//  - "Don't remind me" = never remind about that person again.
const WINDOW_DAYS = 2
const FIRST_SHOW_DELAY_MS = 1200
const REAPPEAR_AFTER_MS = 2.5 * 60 * 1000
const STORAGE_KEY = 'sangam.celebrationReminder'

const route = useRoute()

const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const loadState = () => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return { shownDay: s.shownDay || '', dismissedDay: s.dismissedDay || '', muted: s.muted || [], wished: s.wished || {} }
  } catch {
    return { shownDay: '', dismissedDay: '', muted: [], wished: {} }
  }
}
const state = ref(loadState())
const save = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
  } catch {
    /* storage unavailable: the pop-up still works for this page load */
  }
}

const today = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}
const daysUntil = (date) => Math.round((date - today()) / 86400000)
const formatDate = (d) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
const when = (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`)
const initials = (name) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const items = computed(() =>
  CELEBRATIONS.map((c) => ({ ...c, left: daysUntil(c.date) }))
    .filter((c) => c.left >= 0 && c.left <= WINDOW_DAYS && !state.value.muted.includes(c.id))
    .sort((a, b) => a.left - b.left)
)

const visible = ref(false)
let timer = null
const clearTimer = () => {
  clearTimeout(timer)
  timer = null
}

const isDashboard = computed(() => route.path === '/')
const handledToday = () => state.value.dismissedDay === dayKey()

const arm = () => {
  clearTimer()
  if (!isDashboard.value || handledToday() || items.value.length === 0) return
  const firstOfDay = state.value.shownDay !== dayKey()
  timer = setTimeout(
    () => {
      visible.value = true
      state.value.shownDay = dayKey()
      save()
    },
    firstOfDay ? FIRST_SHOW_DELAY_MS : REAPPEAR_AFTER_MS
  )
}

watch(
  () => route.path,
  () => {
    // Leaving the dashboard (or arriving) always resets: hidden now, re-timed on return.
    visible.value = false
    arm()
  },
  { immediate: true }
)

const dismiss = () => {
  visible.value = false
  clearTimer()
  state.value.dismissedDay = dayKey()
  save()
}

const mute = (id) => {
  if (!state.value.muted.includes(id)) state.value.muted.push(id)
  save()
  if (items.value.length === 0) dismiss()
}

const isWished = (id) => state.value.wished[id] === dayKey()
const sendWish = (id) => {
  state.value.wished[id] = dayKey()
  save()
}

// Demo trigger: clears today's dismissal, mutes and wishes, then shows the pop-up right away.
const replay = () => {
  clearTimer()
  state.value = { shownDay: dayKey(), dismissedDay: '', muted: [], wished: {} }
  save()
  visible.value = true
}

onBeforeUnmount(clearTimer)
</script>

<template>
  <button v-if="isDashboard" class="celeb-demo-btn" type="button" title="Show celebration pop-up" @click="replay" />
  <Transition name="celeb-slide">
    <div v-if="visible && isDashboard && items.length" class="celeb-reminder" role="dialog" aria-label="Upcoming celebrations">
      <div class="celeb-header">
        <span class="celeb-title"><i class="fas fa-birthday-cake" aria-hidden="true" /> Celebrations</span>
        <button class="celeb-close" type="button" title="Dismiss for today" @click="dismiss">&times;</button>
      </div>

      <div class="celeb-body">
        <div v-for="c in items" :key="c.id" class="celeb-item">
          <span class="celeb-avatar" :style="{ background: c.color }">{{ initials(c.name) }}</span>
          <div class="celeb-info">
            <div class="celeb-name">{{ c.name }}</div>
            <div class="celeb-meta">
              {{ c.kind }}<template v-if="c.years"> &middot; {{ c.years }} yrs</template> &middot; {{ c.source }}
            </div>
            <div class="celeb-when" :class="{ 'is-today': c.left === 0 }">{{ when(c.left) }} &middot; {{ formatDate(c.date) }}</div>
            <div class="celeb-actions">
              <button v-if="!isWished(c.id)" class="celeb-btn celeb-btn-primary" type="button" @click="sendWish(c.id)">Send wish</button>
              <span v-else class="celeb-wished"><i class="fas fa-check" aria-hidden="true" /> Wish sent</span>
              <button class="celeb-link" type="button" @click="mute(c.id)">Don't remind me</button>
            </div>
          </div>
        </div>
      </div>

      <div class="celeb-footer">
        <button class="celeb-btn celeb-btn-outline" type="button" @click="dismiss">Dismiss for today</button>
      </div>
    </div>
  </Transition>
</template>
