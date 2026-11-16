import { defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Component } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import PageSkeleton from '../components/PageSkeleton.vue'
import AdminPanelSkeleton from '../components/AdminPanelSkeleton.vue'
import Dashboard from '../components/Dashboard.vue'
import AdminPanel from '../components/AdminPanel.vue'
import ScorecardConfig from '../components/ScorecardConfig.vue'
import ScorecardForm from '../components/ScorecardForm.vue'
import DashboardSettings from '../components/DashboardSettings.vue'
import OgListPage from '../components/OgListPage.vue'
import DetailPage from '../components/DetailPage.vue'
import ApprovalManagementList from '../components/ApprovalManagementList.vue'
import ApprovalManagementDetail from '../components/ApprovalManagementDetail.vue'
import ApprovalManagementWizard from '../components/ApprovalManagementWizard.vue'
import QuotationCreate from '../components/QuotationCreate.vue'
import LiveCallDashboard from '../components/LiveCallDashboard.vue'
import { SIDEBAR_MODULES } from '../data/sidebarModules'
import { getModulePath } from '../data/moduleListConfigs'

// Pages that had no loading state of their own get one here: the skeleton shows for `ms` after every navigation (App.vue keys the
// RouterView by path, so the wrapper remounts each time), then the real page renders with the same route props.
function withSkeleton(Real: Component, skeleton: Component, skeletonProps: Record<string, unknown> = {}, ms = 700): Component {
  return defineComponent({
    name: 'WithSkeleton',
    inheritAttrs: false,
    setup(_, { attrs }) {
      const ready = ref(false)
      let timer: ReturnType<typeof setTimeout>
      onMounted(() => (timer = setTimeout(() => (ready.value = true), ms)))
      onBeforeUnmount(() => clearTimeout(timer))
      return () => (ready.value ? h(Real, attrs) : h(skeleton, skeletonProps))
    },
  })
}
const AdminPanelPage = withSkeleton(AdminPanel, AdminPanelSkeleton)
const ApprovalDetailPage = withSkeleton(ApprovalManagementDetail, PageSkeleton, { variant: 'approval' })
const ApprovalWizardPage = withSkeleton(ApprovalManagementWizard, PageSkeleton, { variant: 'wizard' })
const RecordDetailPage = withSkeleton(DetailPage, PageSkeleton, { variant: 'detail' })

const routes: RouteRecordRaw[] = [
  { path: '/', component: Dashboard },
  { path: '/admin/panel', component: AdminPanelPage },
  { path: '/admin/approval-managements', component: ApprovalManagementList },
  { path: '/admin/approval-managements/create', component: ApprovalWizardPage },
  { path: '/admin/approval-managements/:recordId/edit', component: ApprovalWizardPage },
  { path: '/admin/approval-managements/:recordId', component: ApprovalDetailPage },
  { path: '/admin/scorecard', component: ScorecardConfig },
  { path: '/admin/scorecard/create', component: ScorecardForm },
  { path: '/admin/scorecard/:id/edit', component: ScorecardForm },
  { path: '/dashboard/settings', component: DashboardSettings },
  { path: '/calls/reports/live-dashboard', component: LiveCallDashboard },
  { path: '/sales/quotations/create', component: QuotationCreate },
]

// One list route and one detail route per sidebar module.
for (const module of SIDEBAR_MODULES) {
  const siblings = module.children.map((c) => ({
    name: c.name,
    path: getModulePath(module.label, c.name),
  }))
  for (const item of module.children) {
    const path = getModulePath(module.label, item.name)
    routes.push(
      {
        path,
        component: OgListPage,
        props: { groupLabel: module.label, moduleName: item.name, modulePath: path, siblings },
      },
      {
        path: `${path}/:recordId`,
        component: RecordDetailPage,
        props: { groupLabel: module.label, moduleName: item.name, moduleColor: module.color },
      },
    )
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
