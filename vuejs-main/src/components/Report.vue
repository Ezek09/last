<template>
    <!-- Main Content -->
    <div class="main-content">
      <header>Pond Reports</header>

      <!-- Category Tabs -->
      <div class="category-tabs">
        <button :class="{ active: category === 'incident' }" @click="category = 'incident'">Incident Reports</button>
        <button :class="{ active: category === 'water' }" @click="category = 'water'">Water Parameters</button>
      </div>

      <!-- Incident Reports -->
      <div v-if="category === 'incident'">
        <div class="filter-section">
          <select v-model="statusFilter" @change="fetchReports">
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div class="reports-container">
          <p v-if="filteredReports.length === 0">No incident reports available.</p>

          <div v-for="r in filteredReports" :key="r.id" class="report-card" @click="openModal(r, 'incident')">
            <img v-if="r.image" :src="imageUrl(r.image)" class="report-image" />
            <div class="report-details">
              <h3>Pond: {{ r.pond?.name || `Pond ${r.pond_id}` }}</h3>
              <p><strong>Reason:</strong> {{ r.reason }}</p>
              <p><strong>Worker:</strong> {{ r.worker?.fullname || r.worker_id }}</p>
              <p><strong>Date:</strong> {{ formatDate(r.created_at) }}</p>
              <p class="status" :class="r.status">{{ r.status }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Water Parameters -->
      <div v-if="category === 'water'">
        <div class="reports-container">
          <p v-if="waterParameters.length === 0">No water parameter logs found.</p>

          <div v-for="wp in waterParameters" :key="wp.id" class="report-card" @click="openModal(wp, 'water')">
            <div class="report-details">
              <h3>Pond: {{ wp.pond_name }}</h3>
              <p><strong>Month:</strong> {{ wp.month }}</p>
              <p><strong>Week:</strong> {{ wp.week }}</p>
              <p><strong>Temperature:</strong> {{ wp.temperature }}°C</p>
              <p><strong>pH:</strong> {{ wp.ph }}</p>
              <p><strong>DO:</strong> {{ wp.do }} mg/L</p>
              <p><strong>Nitrate:</strong> {{ wp.nitrate ?? '-' }}</p>
              <p><strong>Recorded:</strong> {{ formatDate(wp.created_at) }}</p>
              <!-- Danger Gauge -->
              <div class="gauge">
                <div class="gauge-bar" :style="{ width: wp.dangerLevel + '%', background: getGaugeColor(wp.dangerLevel) }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal for Descriptive Analysis -->
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <button class="close-x" @click="closeModal">×</button>
          
          <h2>{{ modalType === 'incident' ? 'Incident Report Analysis' : 'Water Quality Analysis' }}</h2>
          <h3>{{ selectedReport?.pond?.name || selectedReport?.pond_name || `Pond ${selectedReport?.pond_id}` }}</h3>

          <!-- Incident Report Details -->
          <div v-if="modalType === 'incident'" class="analysis-section">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Reported By:</span>
                <span class="value">{{ selectedReport.worker?.fullname || selectedReport.worker_id }}</span>
              </div>
              <div class="info-item">
                <span class="label">Date Reported:</span>
                <span class="value">{{ formatDate(selectedReport.created_at) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Status:</span>
                <span class="value">
                  <span class="status-badge" :class="selectedReport.status">{{ selectedReport.status }}</span>
                </span>
              </div>
            </div>

            <img v-if="selectedReport.image" :src="imageUrl(selectedReport.image)" class="modal-image" />

            <div class="detail-box">
              <h4>Incident Description</h4>
              <p>{{ selectedReport.reason }}</p>
            </div>

            <div class="severity-gauge">
              <h4>Severity Level</h4>
              <div class="gauge-container">
                <div class="gauge-meter">
                  <div class="gauge-fill" :style="{ width: getIncidentSeverity(selectedReport) + '%', background: getGaugeColor(getIncidentSeverity(selectedReport)) }">
                    <span class="gauge-text">{{ getIncidentSeverity(selectedReport) }}%</span>
                  </div>
                </div>
                <div class="gauge-labels">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                  <span>Critical</span>
                </div>
              </div>
            </div>

            <div class="recommendation-box">
              <h4>Recommended Actions</h4>
              <ul>
                <li v-for="(action, i) in getIncidentRecommendations(selectedReport)" :key="i">{{ action }}</li>
              </ul>
            </div>
          </div>

          <!-- Water Parameters Details -->
          <div v-if="modalType === 'water'" class="analysis-section">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Month/Week:</span>
                <span class="value">{{ selectedReport.month }} - Week {{ selectedReport.week }}</span>
              </div>
              <div class="info-item">
                <span class="label">Recorded:</span>
                <span class="value">{{ formatDate(selectedReport.created_at) }}</span>
              </div>
            </div>

            <div class="parameters-grid">
              <div class="param-card" :class="getParamStatus(selectedReport.temperature, 'temp')">
                <div class="param-icon">🌡️</div>
                <div class="param-info">
                  <span class="param-label">Temperature</span>
                  <span class="param-value">{{ selectedReport.temperature }}°C</span>
                  <span class="param-range">Optimal: 26-30°C</span>
                </div>
              </div>

              <div class="param-card" :class="getParamStatus(selectedReport.ph, 'ph')">
                <div class="param-icon">⚗️</div>
                <div class="param-info">
                  <span class="param-label">pH Level</span>
                  <span class="param-value">{{ selectedReport.ph }}</span>
                  <span class="param-range">Optimal: 7.0-8.5</span>
                </div>
              </div>

              <div class="param-card" :class="getParamStatus(selectedReport.do, 'do')">
                <div class="param-icon">💨</div>
                <div class="param-info">
                  <span class="param-label">Dissolved Oxygen</span>
                  <span class="param-value">{{ selectedReport.do }} mg/L</span>
                  <span class="param-range">Optimal: >5 mg/L</span>
                </div>
              </div>

              <div class="param-card" :class="getParamStatus(selectedReport.nitrate, 'nitrate')">
                <div class="param-icon">🧪</div>
                <div class="param-info">
                  <span class="param-label">Nitrate</span>
                  <span class="param-value">{{ selectedReport.nitrate ?? 'N/A' }}</span>
                  <span class="param-range">Optimal: <40 mg/L</span>
                </div>
              </div>
            </div>

            <div class="severity-gauge">
              <h4>Water Quality Index</h4>
              <div class="gauge-container">
                <div class="gauge-meter">
                  <div class="gauge-fill" :style="{ width: selectedReport.dangerLevel + '%', background: getGaugeColor(selectedReport.dangerLevel) }">
                    <span class="gauge-text">{{ selectedReport.dangerLevel }}%</span>
                  </div>
                </div>
                <div class="gauge-labels">
                  <span>Excellent</span>
                  <span>Good</span>
                  <span>Fair</span>
                  <span>Poor</span>
                </div>
              </div>
              <p class="gauge-description">{{ getWaterQualityDescription(selectedReport.dangerLevel) }}</p>
            </div>

            <div class="recommendation-box">
              <h4>Detailed Analysis & Recommendations</h4>
              <div class="analysis-text">
                {{ getWaterAnalysis(selectedReport) }}
              </div>
              <ul>
                <li v-for="(action, i) in getWaterRecommendations(selectedReport)" :key="i">{{ action }}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

const apiBase = 'http://localhost:8000/api'
const token = localStorage.getItem('token')
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

// Tabs
const category = ref('incident')
const statusFilter = ref('All')

// Reports
const reports = ref([])
const filteredReports = computed(() => {
  if (statusFilter.value === 'All') return reports.value
  return reports.value.filter(r => r.status === statusFilter.value)
})

// Water Parameters
const waterParameters = ref([])

// Modal
const showModal = ref(false)
const selectedReport = ref(null)
const modalType = ref('incident')

// Fetch Reports
const fetchReports = async () => {
  try {
    const res = await axios.get(`${apiBase}/reports`)
    reports.value = res.data.data || res.data
  } catch (err) {
    console.error(err)
  }
}

// Fetch Water Parameters
const fetchWaterParameters = async () => {
  try {
    const res = await axios.get(`${apiBase}/water-parameters`)
    waterParameters.value = res.data.data?.flatMap(p =>
      p.parameters.map(wp => ({
        ...wp,
        pond_name: p.pond_name || `Pond ${p.pond_id}`,
        dangerLevel: calculateDanger(wp)
      }))
    ) || []
  } catch (err) {
    console.error(err)
  }
}

// Danger calculation
const calculateDanger = wp => {
  let score = 0
  if (wp.temperature < 26 || wp.temperature > 30) score += 25
  if (wp.temperature < 20 || wp.temperature > 34) score += 25
  if (wp.ph < 7 || wp.ph > 8.5) score += 20
  if (wp.ph < 6 || wp.ph > 9) score += 20
  if (wp.do < 5) score += 30
  if (wp.do < 3) score += 20
  if (wp.nitrate > 40) score += 20
  if (wp.nitrate > 60) score += 15
  return Math.min(score, 100)
}

// Get incident severity (0-100)
const getIncidentSeverity = report => {
  const severityMap = {
    'disease': 85,
    'mortality': 90,
    'equipment failure': 70,
    'water contamination': 80,
    'algae bloom': 75,
    'predator': 60,
    'feeding issue': 50,
    'other': 40
  }
  const reason = report.reason?.toLowerCase() || ''
  for (const [key, value] of Object.entries(severityMap)) {
    if (reason.includes(key)) return value
  }
  return 45
}

// Get incident recommendations
const getIncidentRecommendations = report => {
  const reason = report.reason?.toLowerCase() || ''
  if (reason.includes('disease') || reason.includes('mortality')) {
    return [
      'Isolate affected fish immediately to prevent spread',
      'Test water quality parameters (ammonia, nitrite, nitrate)',
      'Consult with aquatic veterinarian for diagnosis',
      'Consider antibiotic treatment if bacterial infection suspected',
      'Increase water exchange rate by 20-30%',
      'Monitor remaining stock closely for next 7-14 days'
    ]
  }
  if (reason.includes('equipment')) {
    return [
      'Immediately repair or replace faulty equipment',
      'Check backup systems and ensure they are operational',
      'Implement temporary manual monitoring if needed',
      'Schedule preventive maintenance for all critical equipment',
      'Document equipment failure for maintenance records'
    ]
  }
  if (reason.includes('water') || reason.includes('contamination')) {
    return [
      'Perform immediate water quality testing',
      'Increase aeration and water circulation',
      'Perform 25-50% water exchange',
      'Identify and eliminate contamination source',
      'Monitor fish behavior and feeding response'
    ]
  }
  if (reason.includes('predator')) {
    return [
      'Install or repair netting/barriers around pond',
      'Increase surveillance and monitoring',
      'Consider using deterrents (scarecrows, reflective tape)',
      'Document predator species for targeted prevention',
      'Check for entry points and secure perimeter'
    ]
  }
  return [
    'Document all observations and findings',
    'Monitor pond conditions closely for next 48 hours',
    'Test water parameters to rule out environmental stress',
    'Review recent changes in feeding or management practices',
    'Consult with aquaculture specialist if issues persist'
  ]
}

// Get water quality description
const getWaterQualityDescription = level => {
  if (level <= 20) return 'Water quality is excellent. Conditions are optimal for fish health and growth.'
  if (level <= 40) return 'Water quality is good. Minor adjustments may improve conditions.'
  if (level <= 60) return 'Water quality is fair. Some parameters need attention to prevent stress.'
  if (level <= 80) return 'Water quality is poor. Immediate action required to prevent fish mortality.'
  return 'Water quality is critical. Emergency intervention needed to save stock.'
}

// Get detailed water analysis
const getWaterAnalysis = wp => {
  const issues = []
  
  if (wp.temperature < 26) {
    issues.push(`Temperature (${wp.temperature}°C) is below optimal range. Cold stress may reduce feeding and growth rates.`)
  } else if (wp.temperature > 30) {
    issues.push(`Temperature (${wp.temperature}°C) is above optimal range. Heat stress reduces oxygen levels and increases metabolism.`)
  }
  
  if (wp.ph < 7) {
    issues.push(`pH (${wp.ph}) is acidic. This can cause stress and reduce immune function in fish.`)
  } else if (wp.ph > 8.5) {
    issues.push(`pH (${wp.ph}) is alkaline. High pH can cause ammonia toxicity and gill damage.`)
  }
  
  if (wp.do < 5) {
    issues.push(`Dissolved oxygen (${wp.do} mg/L) is critically low. Fish are experiencing hypoxic stress and may suffocate.`)
  }
  
  if (wp.nitrate > 40) {
    issues.push(`Nitrate levels (${wp.nitrate} mg/L) are elevated. This indicates accumulation of organic waste and poor water exchange.`)
  }
  
  if (issues.length === 0) {
    return 'All water parameters are within optimal ranges. Continue current management practices and maintain regular monitoring schedule.'
  }
  
  return issues.join(' ')
}

// Get water recommendations
const getWaterRecommendations = wp => {
  const recs = []
  
  if (wp.temperature < 26 || wp.temperature > 30) {
    if (wp.temperature < 26) {
      recs.push('Reduce water exchange rate to retain heat')
      recs.push('Consider heating system if available')
    } else {
      recs.push('Increase water exchange with cooler water')
      recs.push('Provide shade or cover to reduce solar heating')
      recs.push('Increase aeration to maximize oxygen levels')
    }
  }
  
  if (wp.ph < 7) {
    recs.push('Add agricultural lime to raise pH gradually (0.1-0.2 units per day)')
    recs.push('Test and adjust alkalinity if needed')
  } else if (wp.ph > 8.5) {
    recs.push('Increase water exchange to dilute alkalinity')
    recs.push('Reduce feeding to lower pH naturally')
    recs.push('Monitor for ammonia toxicity symptoms')
  }
  
  if (wp.do < 5) {
    recs.push('URGENT: Increase aeration immediately using all available equipment')
    recs.push('Reduce or stop feeding until DO recovers')
    recs.push('Perform emergency water exchange (30-40%)')
    recs.push('Remove excess organic matter and sludge')
  }
  
  if (wp.nitrate > 40) {
    recs.push('Increase water exchange rate by 50%')
    recs.push('Reduce feeding rate by 20-30%')
    recs.push('Remove accumulated sludge from pond bottom')
    recs.push('Check and clean mechanical filters')
  }
  
  if (recs.length === 0) {
    recs.push('Maintain current water exchange schedule')
    recs.push('Continue regular feeding and monitoring')
    recs.push('Test parameters weekly to ensure stability')
  }
  
  return recs
}

// Get parameter status class
const getParamStatus = (value, type) => {
  if (type === 'temp') {
    if (value >= 26 && value <= 30) return 'optimal'
    if (value >= 24 && value <= 32) return 'acceptable'
    return 'critical'
  }
  if (type === 'ph') {
    if (value >= 7 && value <= 8.5) return 'optimal'
    if (value >= 6.5 && value <= 9) return 'acceptable'
    return 'critical'
  }
  if (type === 'do') {
    if (value >= 6) return 'optimal'
    if (value >= 5) return 'acceptable'
    return 'critical'
  }
  if (type === 'nitrate') {
    if (value === null || value === undefined) return 'unknown'
    if (value <= 40) return 'optimal'
    if (value <= 60) return 'acceptable'
    return 'critical'
  }
  return ''
}

// Get gauge color
const getGaugeColor = level => {
  if (level <= 20) return '#4CAF50'
  if (level <= 40) return '#8BC34A'
  if (level <= 60) return '#FFC107'
  if (level <= 80) return '#FF9800'
  return '#F44336'
}

// Modal handlers
const openModal = (report, type) => {
  selectedReport.value = report
  modalType.value = type
  showModal.value = true
}
const closeModal = () => {
  selectedReport.value = null
  showModal.value = false
}

// Utils
const formatDate = d => d ? new Date(d).toLocaleString() : '-'
const imageUrl = p => `http://192.168.1.57:8000/storage/${p}`

onMounted(() => {
  fetchReports()
  fetchWaterParameters()
})
</script>

<style scoped>
/* Layout */
.admin-container { display:flex; min-height:100vh; font-family:'Poppins', sans-serif; background:#f0f2f5; color:#333; }
.sidebar { width:220px; background:white; height:100vh; position:fixed; top:0; left:0; display:flex; flex-direction:column; align-items:center; padding-top:20px; border-radius:0 15px 15px 0; box-shadow:2px 0 10px rgba(0,0,0,0.1); }
.sidebar-link { width:90%; text-align:center; padding:12px 0; margin:4px 0; border-radius:8px; text-decoration:none; color:#333; font-weight:500; transition:0.2s; }
.sidebar-link:hover, .sidebar-link.active { background:#007bff; color:white; }
.main-content { margin-left:220px; padding:20px; width:100%; }
header { background:#007bff; color:white; padding:16px; text-align:center; font-size:20px; font-weight:600; border-radius:10px; margin-bottom:20px; }

/* Tabs */
.category-tabs { display:flex; justify-content:center; margin-bottom:20px; gap:10px; }
.category-tabs button { padding:10px 16px; border:none; border-radius:6px; cursor:pointer; background:#d0d7e0; font-weight:600; transition:0.2s; }
.category-tabs button:hover { background:#b0b7c0; }
.category-tabs button.active { background:#007bff; color:white; }

/* Filter */
.filter-section { display:flex; justify-content:flex-end; margin-bottom:15px; }
.filter-section select { padding:8px 12px; border-radius:6px; border:1px solid #ddd; }

/* Reports */
.reports-container { display:flex; flex-wrap:wrap; gap:20px; justify-content:center; }
.report-card { width:320px; background:white; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.1); cursor:pointer; overflow:hidden; transition:transform 0.2s; }
.report-card:hover { transform:translateY(-5px); box-shadow:0 4px 15px rgba(0,0,0,0.15); }
.report-image { width:100%; height:180px; object-fit:cover; }
.report-details { padding:15px; }
.report-details h3 { margin:0 0 10px 0; font-size:16px; color:#007bff; }
.report-details p { margin:5px 0; font-size:14px; }
.status { font-weight:bold; padding:4px 8px; border-radius:4px; color:white; display:inline-block; margin-top:6px; font-size:12px; }
.Pending { background:#ff9800; }
.Reviewed { background:#2196F3; }
.Resolved { background:#4CAF50; }

/* Gauge in cards */
.gauge { height:8px; background:#eee; border-radius:4px; margin-top:10px; overflow:hidden; }
.gauge-bar { height:100%; border-radius:4px; transition:width 0.3s; }

/* Modal */
.modal-overlay { position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center; z-index:999; padding:20px; overflow-y:auto; }
.modal-content { background:white; padding:30px; border-radius:15px; width:700px; max-width:95%; max-height:90vh; overflow-y:auto; position:relative; }
.close-x { position:absolute; top:15px; right:20px; background:none; border:none; font-size:32px; cursor:pointer; color:#999; line-height:1; padding:0; width:30px; height:30px; }
.close-x:hover { color:#333; }
.modal-content h2 { margin:0 0 10px 0; color:#007bff; font-size:24px; }
.modal-content h3 { margin:0 0 20px 0; color:#555; font-size:18px; }

/* Analysis Section */
.analysis-section { margin-top:20px; }
.info-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:15px; margin-bottom:20px; }
.info-item { display:flex; flex-direction:column; gap:5px; }
.info-item .label { font-size:12px; color:#777; font-weight:600; text-transform:uppercase; }
.info-item .value { font-size:16px; color:#333; font-weight:500; }
.status-badge { padding:4px 10px; border-radius:4px; color:white; font-size:12px; display:inline-block; }
.status-badge.Pending { background:#ff9800; }
.status-badge.Reviewed { background:#2196F3; }
.status-badge.Resolved { background:#4CAF50; }

.modal-image { width:100%; max-height:300px; object-fit:cover; border-radius:10px; margin-bottom:20px; }

.detail-box { background:#f8f9fa; padding:15px; border-radius:8px; margin-bottom:20px; }
.detail-box h4 { margin:0 0 10px 0; color:#007bff; font-size:16px; }
.detail-box p { margin:0; line-height:1.6; color:#555; }

/* Parameters Grid */
.parameters-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:15px; margin-bottom:25px; }
.param-card { background:#f8f9fa; padding:15px; border-radius:10px; border:2px solid #ddd; text-align:center; transition:all 0.3s; }
.param-card.optimal { border-color:#4CAF50; background:#f1f8f4; }
.param-card.acceptable { border-color:#FFC107; background:#fffbf0; }
.param-card.critical { border-color:#F44336; background:#fff5f5; }
.param-card.unknown { border-color:#999; }
.param-icon { font-size:32px; margin-bottom:8px; }
.param-info { display:flex; flex-direction:column; gap:5px; }
.param-label { font-size:11px; color:#777; font-weight:600; text-transform:uppercase; }
.param-value { font-size:20px; font-weight:bold; color:#333; }
.param-range { font-size:10px; color:#999; }

/* Severity Gauge */
.severity-gauge { margin:25px 0; }
.severity-gauge h4 { margin:0 0 15px 0; color:#007bff; font-size:16px; }
.gauge-container { margin-bottom:10px; }
.gauge-meter { height:40px; background:#e0e0e0; border-radius:20px; overflow:hidden; position:relative; box-shadow:inset 0 2px 5px rgba(0,0,0,0.1); }
.gauge-fill { height:100%; display:flex; align-items:center; justify-content:flex-end; padding-right:15px; transition:width 0.5s ease, background 0.5s ease; border-radius:20px; }
.gauge-text { color:white; font-weight:bold; font-size:14px; text-shadow:1px 1px 2px rgba(0,0,0,0.3); }
.gauge-labels { display:flex; justify-content:space-between; margin-top:8px; font-size:11px; color:#777; font-weight:500; }
.gauge-description { margin:10px 0 0 0; color:#555; font-size:14px; line-height:1.5; }

/* Recommendations */
.recommendation-box { background:#fff9e6; border-left:4px solid #FFC107; padding:20px; border-radius:8px; margin-top:20px; }
.recommendation-box h4 { margin:0 0 15px 0; color:#f57c00; font-size:16px; }
.analysis-text { background:white; padding:15px; border-radius:6px; margin-bottom:15px; line-height:1.6; color:#555; font-size:14px; }
.recommendation-box ul { margin:0; padding-left:20px; }
.recommendation-box li { margin:8px 0; line-height:1.6; color:#555; }
</style>
