<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { isHeaderIconVisible } from '../data/headerVisibility'

const props = defineProps({
  isDashboard: Boolean,
  moduleName: { type: String, default: null },
})

const PROFILE_MENU_ITEMS = [
  { label: 'Profile', icon: 'fa-user' },
  { label: 'Admin', icon: 'fa-cogs', to: '/admin/panel' },
  { label: 'Take Break', icon: 'fa-coffee' },
  { label: 'Enjay Support', icon: 'fa-user' },
  { label: 'General Videos', icon: 'fa-play' },
]

const show = (icon) =>
  isHeaderIconVisible(icon, { isDashboard: props.isDashboard, moduleName: props.moduleName })

const profileOpen = ref(false)
const profileRef = ref(null)

const handleClickOutside = (e) => {
  if (profileOpen.value && profileRef.value && !profileRef.value.contains(e.target)) {
    profileOpen.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleClickOutside))
</script>

<template>
  <ul class="header-toolbar">
    <li v-if="show('callCampaign')" class="toolbar-item" title="Active Call Campaign">
      <a class="toolbar-link" href="#" @click.prevent>
        <span class="icon-call-campaign-circle">
          <svg
            class="icon-call-campaign-svg"
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </span>
      </a>
    </li>

    <li v-if="show('usersAvailability')" class="toolbar-item" title="Users availability">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-users toolbar-icon" />
      </a>
    </li>

    <li v-if="show('calendar')" class="toolbar-item" title="View Calendar">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-calendar-alt icon-calendar toolbar-icon" />
      </a>
    </li>

    <li v-if="show('samparkSetu')" class="toolbar-item" title="Sampark Setu Connectivity">
      <a class="toolbar-link" href="#" @click.prevent>
        <svg class="icon-sampark-svg" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <circle cx="10" cy="10" r="10" fill="currentColor" />
          <path
            d="M7.4 0.2C5.8 6 13.8 11.5 12.6 19.8"
            fill="none"
            stroke="#3a5199"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </a>
    </li>

    <li v-if="show('callScript')" class="toolbar-item" title="Call Script">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-scroll icon-call-script toolbar-icon" />
      </a>
    </li>

    <li v-if="show('duplicateRules')" class="toolbar-item" title="Find Duplicate Records">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="far fa-file icon-duplicate-file toolbar-icon" />
        <i class="fa fa-search icon-duplicate-search" />
      </a>
    </li>

    <li v-if="show('clock')" class="toolbar-item toolbar-item--relative toolbar-item--wide" title="Clock In">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-clock icon-clock-in toolbar-icon" />
        <span class="badge-new">NEW</span>
      </a>
    </li>

    <li v-if="show('notifications')" class="toolbar-item toolbar-item--relative" title="Notifications">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-bell toolbar-icon" />
      </a>
    </li>

    <li v-if="show('mentions')" class="toolbar-item toolbar-item--relative" title="Mentions">
      <a class="toolbar-link" href="#" @click.prevent>
        <i class="fas fa-at toolbar-icon" />
        <span class="badge-new">NEW</span>
      </a>
    </li>

    <li class="topbar-divider" aria-hidden="true" />

    <li ref="profileRef" class="toolbar-item header-profile">
      <a class="toolbar-link profile-link" href="#" @click.prevent="profileOpen = !profileOpen">
        <span class="profile-avatar">SK</span>
        <span class="profile-name">Shahbaz Khan</span>
        <i class="fas fa-caret-down profile-caret" aria-hidden="true" />
      </a>

      <div v-if="profileOpen" class="profile-dropdown">
        <template v-for="item in PROFILE_MENU_ITEMS" :key="item.label">
          <RouterLink
            v-if="item.to"
            :to="item.to"
            class="profile-dropdown-item"
            @click="profileOpen = false"
          >
            <i :class="['fas', item.icon]" aria-hidden="true" />
            {{ item.label }}
          </RouterLink>
          <a v-else href="#" class="profile-dropdown-item" @click.prevent="profileOpen = false">
            <i :class="['fas', item.icon]" aria-hidden="true" />
            {{ item.label }}
          </a>
        </template>

        <div class="profile-dropdown-divider" />

        <a href="#" class="profile-dropdown-item" @click.prevent="profileOpen = false">
          <i class="fas fa-sign-out-alt" aria-hidden="true" />
          Logout
        </a>

        <div class="profile-dropdown-version">v132.15.4</div>
      </div>
    </li>
  </ul>
</template>

<style src="./HeaderToolbar.css"></style>
