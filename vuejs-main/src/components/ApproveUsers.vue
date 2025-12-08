<template>
    <main class="main">
      <h2>Pending Worker Approvals</h2>

      <p v-if="success" class="success">{{ success }}</p>
      <p v-if="error" class="error">{{ error }}</p>

      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Username</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="workers.length === 0">
              <td colspan="5" class="empty">⚠️ No pending workers.</td>
            </tr>
            <tr v-for="worker in workers" :key="worker.id">
              <td>{{ worker.id }}</td>
              <td>{{ worker.fullname }}</td>
              <td>{{ worker.username }}</td>
              <td>
                <span :class="['status-badge', worker.status]">{{ worker.status.charAt(0).toUpperCase() + worker.status.slice(1) }}</span>
              </td>
              <td>
                <template v-if="worker.status === 'pending'">
                  <button @click="updateWorker(worker.id, 'approve')" class="approve">✅ Approve</button>
                  <button @click="updateWorker(worker.id, 'reject')" class="reject">❌ Reject</button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const token = localStorage.getItem('token')
const apiBase = 'http://192.168.1.57:8000/api'

const workers = ref([])
const success = ref('')
const error = ref('')

// Fetch pending workers
async function fetchWorkers() {
  try {
    const res = await axios.get(`${apiBase}/users/pending`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    workers.value = Array.isArray(res.data) ? res.data : []
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to fetch workers.'
  }
}

// Approve or reject worker
async function updateWorker(id, action) {
  try {
    const res = await axios.put(`${apiBase}/users/${id}/${action}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (res.data.user && res.data.user.id) {
      success.value = `Worker ${action.charAt(0).toUpperCase() + action.slice(1)}d successfully!`
      error.value = ''
      await fetchWorkers()
    } else {
      error.value = '❌ Action failed.'
    }
  } catch (err) {
    error.value = err.response?.data?.message || '❌ Action failed.'
  }
}

onMounted(() => {
  fetchWorkers()
})
</script>

<style scoped>
/* Base Style */
.container {
  display: flex;
  min-height: 100vh;
  background: #f6f9fc; /* soft medical white-blue */
  font-family: 'Poppins', sans-serif;
  justify-content: center;
  padding: 30px;
}

/* Main Content Area */
.main {
  flex: 1;
  max-width: 900px;
  width: 100%;
}

.main h2 {
  color: #1d4ed8;
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 20px;
}

/* Card (Table Wrapper) */
.table-card {
  background: #ffffff;
  padding: 24px;
  border-radius: 18px;
  box-shadow: 0 10px 25px rgba(0, 70, 160, 0.08);
  border: 1px solid #e5ecf5;
  overflow-x: auto;
  transition: 0.3s ease;
}

.table-card:hover {
  box-shadow: 0 12px 30px rgba(0, 70, 160, 0.12);
}

/* Table */
table {
  width: 100%;
  border-collapse: collapse;
  color: #1e293b;
}

th {
  padding: 14px 16px;
  background: #e6efff;
  color: #1d4ed8;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 13px;
  border-bottom: 2px solid #d0e1ff;
}

td {
  padding: 14px 16px;
  border-bottom: 1px solid #eef2f7;
  font-size: 15px;
}

tbody tr:hover {
  background: #f1f6ff;
}

/* Empty Row */
.empty {
  text-align: center;
  color: #7b8ca4;
  padding: 20px;
}

/* Status Badges */
.status-badge {
  padding: 6px 12px;
  border-radius: 50px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.status-badge.pending {
  background: #fbbf24; /* soft warning */
}

.status-badge.approved {
  background: #22c55e; /* clean medical green */
}

.status-badge.rejected {
  background: #ef4444; /* soft red */
}

/* Messages */
.success {
  color: #22c55e;
  font-weight: 600;
  background: #ecfdf5;
  padding: 10px 14px;
  border-radius: 12px;
  border-left: 4px solid #16a34a;
  margin-bottom: 12px;
}

.error {
  color: #ef4444;
  font-weight: 600;
  background: #fef2f2;
  padding: 10px 14px;
  border-radius: 12px;
  border-left: 4px solid #dc2626;
  margin-bottom: 12px;
}

/* Buttons */
button {
  padding: 8px 14px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.2s ease;
  font-size: 14px;
}

/* Approve Button */
button.approve {
  background: #1d4ed8;
  color: white;
  box-shadow: 0 4px 12px rgba(29, 78, 216, 0.25);
}

button.approve:hover {
  background: #193fb5;
  transform: translateY(-1px);
}

/* Reject Button */
button.reject {
  background: #ef4444;
  color: white;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
}

button.reject:hover {
  background: #dc2626;
  transform: translateY(-1px);
}
</style>


