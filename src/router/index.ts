import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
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
import LiveCallDashboard from '../components/LiveCallDashboard.vue'
import { SIDEBAR_MODULES } from '../data/sidebarModules'
import { getModulePath } from '../data/moduleListConfigs'

const routes: RouteRecordRaw[] = [
  { path: '/', component: Dashboard },
  { path: '/admin/panel', component: AdminPanel },
  { path: '/admin/approval-managements', component: ApprovalManagementList },
  { path: '/admin/approval-managements/create', component: ApprovalManagementWizard },
  { path: '/admin/approval-managements/:recordId/edit', component: ApprovalManagementWizard },
  { path: '/admin/approval-managements/:recordId', component: ApprovalManagementDetail },
  { path: '/admin/scorecard', component: ScorecardConfig },
  { path: '/admin/scorecard/create', component: ScorecardForm },
  { path: '/admin/scorecard/:id/edit', component: ScorecardForm },
  { path: '/dashboard/settings', component: DashboardSettings },
  { path: '/calls/reports/live-dashboard', component: LiveCallDashboard },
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
        component: DetailPage,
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
