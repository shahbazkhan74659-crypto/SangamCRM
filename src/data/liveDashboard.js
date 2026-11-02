// Mock back end for the Live Call Dashboard (real CRM: /calls/reports/live-dashboard).
//
// The real page does two POSTs:
//   live-dashboard/settings  -> { html, breakManagementDetails }   (page template + break/AUX settings)
//   live-dashboard/data      -> { summary, queue_details, agent_details }
// and then calls the data endpoint again 500 ms after each response finishes.
// This file plays the part of both endpoints with seeded, slowly changing mock data.

// The real dev instance returns all zeros and empty tables. Flip to true to see exactly that.
export const LIVE_MOCK_EMPTY = true

export const BRANCHES = [{ id: '4ef91fc6-c7bb-4e60-8def-41cb68aad807', name: 'Synapse' }]

// Same shape/values as the real `breakManagementDetails` of the Synapse branch.
export const BREAK_MANAGEMENT = {
  break: ['Break', 'EmailAux'],
  aux_list: true,
  aux_break_list: ['EmailAux'],
  break_limit: 5,
  status: 'Active',
  wrap_up: 'Break_2',
}

export function fetchSettings(branchId) {
  // real call: POST /calls/reports/live-dashboard/settings { settingId: branchId }
  return new Promise((resolve) => {
    setTimeout(() => resolve({ branchId, breakManagementDetails: BREAK_MANAGEMENT }), 700)
  })
}

// ---- mock call-centre state -------------------------------------------------------------
const pad = (n) => String(n).padStart(2, '0')
const hms = (sec) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`

const AGENTS = [
  { ext: '1001', name: 'Dayavanti Chonkar', cli: '9822001122' },
  { ext: '1002', name: 'Ritesh Paswan', cli: '9822003344' },
  { ext: '1003', name: 'Asmita Thorat', cli: '9822005566' },
  { ext: '1004', name: 'Sharad Patel', cli: '9822007788' },
  { ext: '1005', name: 'Rehmat Kaur', cli: '9822009900' },
]
const STATUSES = ['Idle', 'Talking', 'Break', 'Ringing', 'Wrap Up']

const QUEUES = [
  { queue: '8001', service: 'Sales Support' },
  { queue: '8002', service: 'Customer Care' },
  { queue: '8003', service: 'Collections' },
]

let state = null

function seed() {
  state = {
    tick: 0,
    agents: AGENTS.map((a, i) => ({
      ...a,
      status: STATUSES[i % STATUSES.length],
      sinceSec: 40 + i * 95,
      auxSinceSec: i === 2 ? 210 : 0,
      direction: i % 2 ? 'Outbound' : 'Inbound',
      inTotal: 3 + i,
      inDur: 180 + i * 140,
      outTotal: 2 + i,
      outAnswered: 1 + i,
      outDur: 120 + i * 90,
      emailCount: i % 3,
      emailDur: (i % 3) * 140,
    })),
    queues: QUEUES.map((q, i) => ({
      ...q,
      total: 12 + i * 7,
      answered: 9 + i * 5,
      abandoned: 2 + i,
      waiting: i,
      holdSec: 14 + i * 9,
    })),
  }
}

function step() {
  state.tick += 1
  const rnd = () => Math.random()
  for (const a of state.agents) {
    a.sinceSec += 3
    if (a.status === 'Break') a.auxSinceSec += 3
    if (rnd() < 0.12) {
      a.status = STATUSES[Math.floor(rnd() * STATUSES.length)]
      a.sinceSec = 0
      a.auxSinceSec = a.status === 'Break' ? 1 : 0
      if (a.status === 'Talking') a.direction = rnd() < 0.5 ? 'Inbound' : 'Outbound'
    }
    if (a.status === 'Talking') {
      if (a.direction === 'Inbound') a.inDur += 3
      else a.outDur += 3
    }
    if (rnd() < 0.06) {
      if (a.direction === 'Inbound') a.inTotal += 1
      else {
        a.outTotal += 1
        if (rnd() < 0.7) a.outAnswered += 1
      }
    }
  }
  for (const q of state.queues) {
    if (rnd() < 0.15) {
      q.total += 1
      if (rnd() < 0.8) q.answered += 1
      else q.abandoned += 1
    }
    q.waiting = Math.max(0, q.waiting + (rnd() < 0.2 ? 1 : rnd() < 0.2 ? -1 : 0))
    q.holdSec = Math.max(0, q.holdSec + Math.round((rnd() - 0.5) * 6))
  }
}

const avg = (dur, n) => (n ? hms(Math.round(dur / n)) : '00:00:00')

export function fetchData(branchId) {
  // real call: POST /calls/reports/live-dashboard/data { branch, queue_name }
  return new Promise((resolve) => {
    setTimeout(() => {
      if (LIVE_MOCK_EMPTY) {
        resolve({
          summary: { login_agents_count: 0, idle_agents_count: 0, break_agents_count: 0, average_talktime: 0 },
          queue_details: {},
          agent_details: {},
        })
        return
      }
      if (!state) seed()
      step()
      const agents = state.agents
      const logged = agents.filter((a) => a.status !== 'Break').length
      const idle = agents.filter((a) => a.status === 'Idle').length
      const onBreak = agents.filter((a) => a.status === 'Break').length
      const talkCalls = agents.reduce((s, a) => s + a.inTotal + a.outAnswered, 0)
      const talkSec = agents.reduce((s, a) => s + a.inDur + a.outDur, 0)

      const agent_details = {}
      for (const a of agents) {
        agent_details[a.ext] = {
          agent_name: a.name,
          term_status: a.status,
          since: hms(a.sinceSec),
          cl1: a.cli,
          aux_since: a.auxSinceSec ? hms(a.auxSinceSec) : '-',
          direction: a.status === 'Talking' ? a.direction : '-',
          total_calls: a.inTotal,
          total_duration: hms(a.inDur),
          average_duration: avg(a.inDur, a.inTotal),
          outgoing_total: a.outTotal,
          outgoing_answered: a.outAnswered,
          outgoing_duration: hms(a.outDur),
          outgoing_average: avg(a.outDur, a.outAnswered),
          email_count: a.emailCount,
          email_duration: hms(a.emailDur),
        }
      }
      const queue_details = {}
      for (const q of state.queues) {
        queue_details[q.queue] = {
          service_name: q.service,
          total_calls_count: q.total,
          answered_calls_count: q.answered,
          abandoned_calls_count: q.abandoned,
          queue_calls_count: q.waiting,
          hold_time: hms(q.holdSec),
        }
      }
      resolve({
        summary: {
          login_agents_count: logged,
          idle_agents_count: idle,
          break_agents_count: onBreak,
          average_talktime: hms(talkCalls ? Math.round(talkSec / talkCalls) : 0),
        },
        queue_details,
        agent_details,
      })
    }, 900)
  })
}
