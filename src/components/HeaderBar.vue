<script setup>
// Global top bar, copied from the real CRM's `nav.top-nav-bar` (markup, classes and CSS).
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

const profileOpen = ref(false)
const profileRef = ref(null)

// ---------- Clock In / Clock Out (copy of the real header's attendance widget) ----------
// The real CRM keeps this on the server (GET /attendance/status, POST /attendance/punch-in|punch-out).
// Here the state lives in memory only: it survives navigation inside the app but resets on a full refresh.
const LABEL_IN = 'Clock In'
const LABEL_OUT = 'Clock Out'
const SEEN_KEY = 'web_attendance_new_seen'
const COUNT_KEY = 'web_attendance_mark_count'

const readStore = (key, fallback = null) => {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable: state just lasts for this page load */
  }
}

// Not persisted on purpose: a full page refresh resets the clock to the 'Clock In' state.
const attendance = ref({ inAt: null, outAt: null })
const popupOpen = ref(false)
const now = ref(Date.now())
let ticker = null

// 'in' = clocked in, 'out' = clocked out for the day, 'none' = not clocked in yet
const status = computed(() => {
  if (attendance.value.inAt && attendance.value.outAt) return 'out'
  if (attendance.value.inAt) return 'in'
  return 'none'
})

const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '-'
const punchInTime = computed(() => formatTime(attendance.value.inAt))
const punchOutTime = computed(() => formatTime(attendance.value.outAt))

// Hours/minutes are only visible while clocked in (hidden again after Clock Out).
const showHours = computed(() => status.value === 'in')
const workingHours = computed(() => {
  const ms = now.value - new Date(attendance.value.inAt).getTime()
  if (!Number.isFinite(ms) || ms < 0) return '00:00 hrs'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return `${h}:${m < 10 ? '0' + m : m} hrs`
})

const timerTitle = computed(() => {
  if (status.value === 'in') return LABEL_OUT
  if (status.value === 'out') return `${LABEL_IN} / ${LABEL_OUT} Details`
  return LABEL_IN
})

const stopTicker = () => {
  if (ticker) clearInterval(ticker)
  ticker = null
}
const startTicker = () => {
  stopTicker()
  now.value = Date.now()
  ticker = setInterval(() => {
    now.value = Date.now()
  }, 60000)
}

// ---------- "NEW" hint ----------
const markCount = ref(parseInt(readStore(COUNT_KEY, '0'), 10) || 0)
const hintSeen = ref(Boolean(readStore(SEEN_KEY)))
const showBadge = computed(() => markCount.value < 3)
const showTooltip = computed(() => markCount.value < 3 && !hintSeen.value && !popupOpen.value)
const dismissHint = () => {
  hintSeen.value = true
  writeStore(SEEN_KEY, '1')
}

const handlePunch = (kind) => {
  const rec = { ...attendance.value }
  if (kind === 'punch-in') {
    rec.inAt = new Date().toISOString()
    rec.outAt = null
    markCount.value += 1
    writeStore(COUNT_KEY, String(markCount.value))
  } else {
    rec.outAt = new Date().toISOString()
  }
  attendance.value = rec
  popupOpen.value = false
  if (status.value === 'in') startTicker()
  else stopTicker()
}

const onPointerDown = (e) => {
  if (profileOpen.value && profileRef.value && !profileRef.value.contains(e.target)) profileOpen.value = false
}
// Clicking outside the clock button/popup closes the popup.
const onDocumentClick = (e) => {
  if (!popupOpen.value) return
  if (e.target.closest('#timer-icon-btn, #custom-popup')) return
  popupOpen.value = false
}

onMounted(() => {
  document.addEventListener('mousedown', onPointerDown)
  document.addEventListener('click', onDocumentClick)
  if (status.value === 'in') startTicker()
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onPointerDown)
  document.removeEventListener('click', onDocumentClick)
  stopTicker()
})
</script>

<template>
  <nav class="navbar navbar-light navbar-expand fixed-top shadow topbar top-nav-bar">
    <div class="container-fluid">
      <div class="logodiv">
        <RouterLink class="header-logo-btn" to="/" title="Home">
          <img class="img-fluid" src="/crm-logo.svg" alt="" />
        </RouterLink>
      </div>

      <form class="form-inline d-sm-inline-block mr-auto mb-0 navbar-search" autocomplete="off" @submit.prevent>
        <div id="global-search-input-div" class="input-group icon-btngrp">
          <i class="fas fa-search gs-lg-search" />
          <input
            id="global-search-input"
            class="form-control form-control-sm topnav-search-input"
            placeholder="Global Search (Ctrl + G)"
            type="text"
            autocomplete="off"
          />
        </div>
      </form>

      <ul class="nav navbar-nav top-nav-toolbar">
        <!-- Active Call Campaign -->
        <li class="nav-item dropdown no-arrow">
          <div class="nav-item dropdown no-arrow">
            <a class="dropdown-toggle nav-link language-link" title="Active Call Campaign" href="#" @click.prevent>
              <div class="active-campaign-toggle">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 26 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="lucide lucide-phone-call pulse-effect"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  <path d="M14.05 2a9 9 0 0 1 8 7.94" />
                  <path d="M14.05 6A5 5 0 0 1 18 10" />
                </svg>
              </div>
            </a>
          </div>
        </li>

        <!-- Users availability -->
        <a id="user-availability-btn" class="text-white" title="Users availability" href="#" @click.prevent>
          <i class="fas fa-users" />
        </a>

        <!-- View Calendar -->
        <li class="nav-item no-arrow">
          <div class="nav-item no-arrow">
            <a class="nav-link mr-2" title="View Calendar" href="#" @click.prevent>
              <i class="fas fa-calendar-alt text-white" style="font-size: 15px" />
            </a>
          </div>
        </li>

        <!-- Live Call Dashboard -->
        <li class="nav-item dropdown no-arrow">
          <div class="nav-item dropdown no-arrow">
            <a class="btn live-call-icon mt-2" title="Live Call Dashboard" role="button" href="#" @click.prevent>
              <i class="fas fa-desktop text-white dial-icon" />
              <span class="live-dashboard-icon">
                <i class="fas fa-phone-alt text-white" />
                <span class="iner-live-dashboard-icon"><i class="fas fa-circle text-white" /></span>
              </span>
            </a>
          </div>
        </li>

        <!-- Call Script -->
        <li class="nav-item px-3 no-arrow">
          <div class="nav-item no-arrow">
            <a class="text-white trigger-script-modal" title="Call Script" href="#" @click.prevent>
              <img src="/image/script_icon.png" height="20" alt="" />
            </a>
          </div>
        </li>

        <!-- Find Duplicate Records -->
        <li class="nav-item dropdown no-arrow">
          <div class="nav-item dropdown no-arrow">
            <a class="dropdown-toggle nav-link" title="Find Duplicate Records" href="#" @click.prevent>
              <i class="far fa-file text-white" style="font-size: 15px" />
              <i class="fa fa-search text-white" style="position: relative; top: 6px; right: 7px" />
            </a>
          </div>
        </li>

        <!-- Celebration -->
        <li id="celebration-notification-li" class="nav-item dropdown no-arrow mx-1">
          <div class="nav-item dropdown no-arrow notification-dropdown">
            <a class="dropdown-toggle nav-link notification-link celebration-conatin" title="Celebration" href="#" @click.prevent>
              <i class="fas fa-birthday-cake text-white" />
            </a>
          </div>
        </li>

        <!-- Attendance: Clock In / Clock Out + working hours -->
        <li id="mark-attendance-li" class="nav-item dropdown no-arrow mx-3">
          <div class="nav-item dropdown no-arrow attendance-dropdown">
            <div class="btn-group btn-group-toggle">
              <div class="timer-icon-container d-flex align-items-center">
                <div style="position: relative; display: inline-block">
                  <button
                    id="timer-icon-btn"
                    class="btn mark-attendance-btn timer-icon"
                    :title="timerTitle"
                    type="button"
                    @click.stop="popupOpen = !popupOpen"
                  >
                    <img src="/image/attend-icon-white.png" style="height: 18px; margin-bottom: 0" alt="" />
                  </button>
                  <span v-if="showBadge" id="attendance-new-badge" class="attendance-new-badge" @click.stop="dismissHint">NEW</span>
                  <div v-if="showTooltip" id="attendance-new-tooltip" class="attendance-new-tooltip">
                    <span>Hey! Now you can mark attendance from the web also. </span>
                    <button class="attendance-dismiss-btn" title="Dismiss" type="button" @click.stop="dismissHint">✕</button>
                  </div>
                </div>
                <div v-if="showHours" id="working-hours" class="working-hours pl-1" style="margin-bottom: 4px">
                  <strong>{{ workingHours }}</strong>
                </div>
                <div v-if="popupOpen" id="custom-popup" class="custom-popup" style="top: 34px; left: -118px; display: block">
                  <div class="popup-content">
                    <p class="in-out-container">
                      <button
                        id="punch-in"
                        :title="status === 'none' ? LABEL_IN : ''"
                        class="btn btn-outline-success-attendance mark-attendance-btn punch-in"
                        type="button"
                        :disabled="status !== 'none'"
                        @click="handlePunch('punch-in')"
                      >{{ LABEL_IN }} &nbsp;<span id="punch-in-time">{{ punchInTime }}</span></button>
                      <span class="separator">|</span>
                      <button
                        id="punch-out"
                        :title="status === 'in' ? LABEL_OUT : ''"
                        class="btn btn-outline-danger mark-attendance-btn punch-out mr-1"
                        type="button"
                        :disabled="status !== 'in'"
                        @click="handlePunch('punch-out')"
                      >{{ LABEL_OUT }} &nbsp;<span id="punch-out-time">{{ punchOutTime }}</span></button>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </li>

        <!-- Notifications -->
        <li id="user-notification-li" class="nav-item dropdown no-arrow mx-1">
          <div class="nav-item dropdown no-arrow notification-dropdown">
            <a class="toggle-dropdown dropdown-toggle nav-link notification-link" title="Notifications" href="#" @click.prevent>
              <span class="badge badge-danger badge-counter abbrev user-notification-count">4</span>
              <i class="fas fa-bell notify" />
            </a>
          </div>
        </li>

        <!-- Mentions / watcher -->
        <li id="watcher-notification-li" class="nav-item dropdown no-arrow mx-1">
          <div class="nav-item dropdown no-arrow notification-dropdown">
            <a class="dropdown-toggle nav-link notification-link toggle-watcher-notification" href="#" @click.prevent>
              <div style="position: relative; display: inline-block">
                <i class="fas fa-at text-white" />
                <span class="watcher-new-badge">NEW</span>
              </div>
            </a>
          </div>
        </li>

        <div class="d-none d-sm-block topbar-divider" />

        <!-- Profile -->
        <li ref="profileRef" class="nav-item dropdown no-arrow">
          <div class="nav-item dropdown">
            <a :class="['dropdown-toggle nav-link profile-drop-link toggle-dropdown', { open: profileOpen }]" title="Profile" href="#" @click.prevent="profileOpen = !profileOpen; popupOpen = false">
              <img class="rounded-circle img-fluid profile-img" src="/image/profile.png" alt="Shahbaz Khan" />
              <span class="d-lg-inline user-name">Shahbaz Khan</span>
              <i class="fas fa-caret-down ml-1 text-white" />
            </a>
            <div
              v-if="profileOpen"
              class="dropdown-menu shadow-sm dropdown-menu-right animated--grow-in pb-0 show"
              role="menu"
            >
              <RouterLink class="dropdown-item" to="/" @click="profileOpen = false">
                <i class="fas fa-user fa-sm fa-fw mr-2 text-gray-400" />&nbsp;Profile
              </RouterLink>
              <RouterLink class="dropdown-item" to="/admin/panel" @click="profileOpen = false">
                <i class="fas fa-cogs fa-sm fa-fw mr-2 text-gray-400" />&nbsp;Admin
              </RouterLink>
              <a class="dropdown-item break-indicate" href="#" @click.prevent="profileOpen = false">
                <i class="fas fa-coffee fa-fw mr-2 text-gray-400" />&nbsp;Take Break
              </a>
              <a class="dropdown-item" href="#" @click.prevent="profileOpen = false">
                <i class="fas fa-user fa-sm fa-fw mr-2 text-gray-400" />&nbsp;Enjay Support
              </a>
              <a class="dropdown-item" href="#" @click.prevent="profileOpen = false">
                <i class="fas fa-play fa-sm fa-fw mr-2 text-gray-400" /> General Videos
              </a>
              <div class="dropdown-divider" />
              <a class="dropdown-item logout-button" href="#" @click.prevent="profileOpen = false">
                <i class="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400" />&nbsp;Logout
              </a>
              <h6 class="crm-version">v134.2.4</h6>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </nav>

</template>

<style src="./HeaderBar.css"></style>
