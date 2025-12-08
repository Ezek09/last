<template>
  <div class="admin-container">
    <!-- Sidebar -->
    <div class="sidebar">
      <router-link class="sidebar-link" to="/admin/dashboard">Dashboard</router-link>
      <router-link class="sidebar-link" to="/admin/createponds">Create Pond</router-link>
      <router-link class="sidebar-link" to="/admin/inventory">Inventory</router-link>
      <router-link class="sidebar-link" to="/admin/activitylogs">Activity Log</router-link>
      <router-link class="sidebar-link" to="/admin/reports">Reports</router-link>
      <router-link class="sidebar-link active" to="/admin/transfers">Transfers</router-link>
      <router-link class="sidebar-link" to="/admin/approveusers">Approval</router-link>
    </div>

    <!-- Main content -->
    <div class="main-content">
      <header>Transfer Requests</header>

      <table v-if="transfers.length">
        <thead>
          <tr>
            <th>ID</th>
            <th>From Pond</th>
            <th>From Net</th>
            <th>To Pond</th>
            <th>To Net</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in transfers" :key="t.id">
            <td>{{ t.id }}</td>
            <td>{{ t.from_pond?.name || 'N/A' }}</td>
            <td>{{ t.from_net?.identifier || 'N/A' }}</td>
            <td>{{ t.to_pond?.name || 'N/A' }}</td>
            <td>{{ t.to_net?.identifier || 'N/A' }}</td>
            <td>{{ t.quantity }}</td>
            <td>
              <span :class="statusClass(t.status)">{{ t.status }}</span>
            </td>
            <td>
              <button
                v-if="t.status === 'pending'"
                class="approve"
                @click="approve(t.id)"
              >Approve</button>
              <button
                v-if="t.status === 'pending'"
                class="reject"
                @click="reject(t.id)"
              >Reject</button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-else>No transfer requests found.</p>

      <div v-if="message.text" :class="message.type">{{ message.text }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const transfers = ref([])
const message = ref({ text: '', type: '' })
const token = localStorage.getItem('token')

axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

const fetchTransfers = async () => {
  try {
    const res = await axios.get('http://192.168.1.57:8000/admin/transfers')
    transfers.value = res.data.data || []
  } catch (err) {
    console.error(err)
    message.value = { text: 'Failed to fetch transfer requests.', type: 'error' }
  }
}

const approve = async (id) => {
  try {
    const res = await axios.put(`http://127.0.0.1:8000/api/admin/transfers/${id}/approve`)
    message.value = { text: res.data.message || 'Transfer approved successfully.', type: 'success' }
    fetchTransfers()
  } catch (err) {
    let msg = 'Failed to approve transfer.'
    if (err.response?.data?.message) msg = err.response.data.message
    message.value = { text: msg, type: 'error' }
  }
}

const reject = async (id) => {
  try {
    const res = await axios.put(`http://127.0.0.1:8000/api/admin/transfers/${id}/reject`)
    message.value = { text: res.data.message || 'Transfer rejected successfully.', type: 'success' }
    fetchTransfers()
  } catch (err) {
    let msg = 'Failed to reject transfer.'
    if (err.response?.data?.message) msg = err.response.data.message
    message.value = { text: msg, type: 'error' }
  }
}

const statusClass = (status) => {
  return {
    pending: 'status-pending',
    approved: 'status-approved',
    rejected: 'status-rejected',
  }[status] || ''
}

onMounted(() => {
  fetchTransfers()
})
</script>

<style scoped>
* { margin:0; padding:0; box-sizing:border-box; font-family:'Poppins', sans-serif; }

.admin-container { display:flex; min-height:100vh; background:#f0f2f5; color:#333; }

/* Sidebar */
.sidebar {
  width:220px;
  background:white;
  height:100vh;
  position:fixed;
  top:0;
  left:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding-top:20px;
  border-radius:0 15px 15px 0;
  box-shadow:2px 0 10px rgba(0,0,0,0.1);
}
.sidebar-link {
  width:90%;
  text-align:center;
  padding:12px 0;
  margin:4px 0;
  border-radius:8px;
  text-decoration:none;
  color:#333;
  font-weight:500;
  transition:0.2s;
}
.sidebar-link:hover,
.sidebar-link.active { background:#007bff; color:white; }

/* Main content */
.main-content {
  margin-left:220px;
  padding:20px;
  width:100%;
}
header {
  background:#007bff;
  color:white;
  padding:16px;
  text-align:center;
  font-size:20px;
  font-weight:600;
  border-radius:10px;
  margin-bottom:20px;
}

/* Table */
table {
  width:100%;
  border-collapse:collapse;
  margin-top:20px;
}
th, td {
  border:1px solid #ddd;
  padding:10px;
  text-align:left;
}
th { background:#f0f0f0; }

button {
  margin-right:5px;
  padding:5px 10px;
  border-radius:6px;
  border:none;
  cursor:pointer;
  color:#fff;
}

button.approve { background-color:#28a745; }
button.reject { background-color:#dc3545; }

.error { color:#dc3545; margin-top:15px; }
.success { color:#28a745; margin-top:15px; }

.status-pending { color:#ffc107; font-weight:bold; }
.status-approved { color:#28a745; font-weight:bold; }
.status-rejected { color:#dc3545; font-weight:bold; }
</style>
