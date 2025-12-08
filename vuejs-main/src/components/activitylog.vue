<template>
    
      <h1>Fish Farm Activity Log</h1>

    <!-- Filters Section -->

      <div class="filter-group">
        <label>Category:</label>
        <select v-model="filters.filter" @change="fetchLogs">
          <option value="all">All Activities</option>
          <option value="breeder_stocking">Breeder Stocking</option>
          <option value="stocking">Fingerlings Stocking</option>
          <option value="harvest">Harvest</option>
          <option value="transfer">Transfer</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Month:</label>
        <select v-model="filters.month" @change="fetchLogs">
          <option value="">All Months</option>
          <option v-for="m in 12" :key="m" :value="m">
            {{ getMonthName(m) }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label>Year:</label>
        <select v-model="filters.year" @change="fetchLogs">
          <option value="">All Years</option>
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Worker:</label>
        <select v-model="filters.worker" @change="fetchLogs">
          <option value="">All Workers</option>
          <option v-for="worker in workers" :key="worker.id" :value="worker.id">
            {{ worker.fullname }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label>Status:</label>
        <select v-model="filters.status" @change="fetchLogs">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div class="filter-group" v-if="filters.filter === 'transfer' || filters.filter === 'all'">
        <label>Transfer Type:</label>
        <select v-model="filters.transfer_type" @change="fetchLogs">
          <option value="">All Transfers</option>
          <option value="breeder_to_net">Breeder → Net</option>
          <option value="fingerlings_to_growout">Fingerlings → Grow-out</option>
        </select>
      </div>

      <button class="btn-reset" @click="resetFilters">Reset Filters</button>

    <!-- Export Button -->
    <div class="export-section">
      <button class="btn-export" @click="exportLogs">
        <span class="icon">📊</span> Export to Excel
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading activity logs...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-message">
      <p>❌ {{ error }}</p>
      <button @click="fetchLogs">Retry</button>
    </div>

    <!-- Activity Logs Table -->
    <div v-else class="table-container">
      <table class="activity-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Date</th>
            <th>Pond</th>
            <th>Net/Hapa</th>
            <th>Species</th>
            <th>Quantity</th>
            <th>Details</th>
            <th>Worker</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="logs.length === 0">
            <td colspan="9" class="no-records">
              No activity logs found matching your filters.
            </td>
          </tr>
          <tr v-for="log in logs" :key="`${log.category}-${log.id}`" :class="getRowClass(log)">
            <td>
              <span :class="`badge badge-${log.category}`">
                {{ log.type }}
              </span>
              <span v-if="log.transfer_type_label" class="transfer-type">
                {{ log.transfer_type_label }}
              </span>
            </td>
            <td>{{ formatDate(log.date) }}</td>
            <td>
              {{ log.pond }}
              <span class="pond-type">({{ log.pond_type }})</span>
            </td>
            <td>{{ log.net }}</td>
            <td>{{ log.species }}</td>
            <td class="quantity">{{ formatNumber(log.quantity) }}</td>
            <td class="details">{{ log.details }}</td>
            <td>{{ log.worker }}</td>
            <td>
              <span :class="`status-badge status-${log.status}`">
                {{ capitalize(log.status) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Summary -->
      <div class="summary">
        <p><strong>Total Records:</strong> {{ logs.length }}</p>
        <p><strong>Total Quantity:</strong> {{ totalQuantity.toLocaleString() }} fish</p>
      </div>
    </div>
</template>

<script>
import axios from 'axios';

// Configure axios for Laravel API
const apiClient = axios.create({
  baseURL: 'http://192.168.1.57:8000', // Your Laravel backend URL
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
});

// Add auth token to all requests
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('token'); // Adjust if you store token differently
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default {
  name: 'ActivityLog',
  data() {
    return {
      logs: [],
      workers: [],
      loading: false,
      error: null,
      filters: {
        filter: 'all',
        month: '',
        year: '',
        worker: '',
        status: '',
        transfer_type: ''
      }
    };
  },
  computed: {
    years() {
      const currentYear = new Date().getFullYear();
      return Array.from({ length: currentYear - 2019 }, (_, i) => currentYear - i);
    },
    totalQuantity() {
      return this.logs.reduce((sum, log) => sum + (parseInt(log.quantity) || 0), 0);
    }
  },
  mounted() {
    this.fetchWorkers();
    this.fetchLogs();
  },
  methods: {
    async fetchLogs() {
      this.loading = true;
      this.error = null;

      try {
        const params = new URLSearchParams();
        Object.entries(this.filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });

        const response = await apiClient.get(`/api/activity-log?${params.toString()}`);
        
        console.log('API Response:', response.data); // Debug log
        
        // Handle both response formats
        if (response.data.success !== undefined) {
          // New format: { success: true, data: [...], total: 10 }
          if (response.data.success) {
            this.logs = response.data.data || [];
          } else {
            this.error = response.data.message || 'Failed to fetch logs';
          }
        } else if (response.data.data) {
          // Legacy format: { data: [...] }
          this.logs = response.data.data || [];
        } else if (Array.isArray(response.data)) {
          // Direct array format: [...]
          this.logs = response.data;
        } else {
          this.error = 'Unexpected response format';
          console.error('Unexpected response:', response.data);
        }
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'An error occurred while fetching logs';
        console.error('Fetch logs error:', err);
        console.error('Error response:', err.response?.data);
      } finally {
        this.loading = false;
      }
    },

    async fetchWorkers() {
      try {
        const response = await apiClient.get('/api/users/workers/approved');
        this.workers = response.data;
      } catch (err) {
        console.error('Fetch workers error:', err);
      }
    },

    async exportLogs() {
      try {
        const params = new URLSearchParams();
        Object.entries(this.filters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });

        const response = await apiClient.get(`/api/activity-log/export?${params.toString()}`, {
          responseType: 'blob'
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `activity_log_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (err) {
        alert('Export failed: ' + (err.response?.data?.message || err.message));
      }
    },

    resetFilters() {
      this.filters = {
        filter: 'all',
        month: '',
        year: '',
        worker: '',
        status: '',
        transfer_type: ''
      };
      this.fetchLogs();
    },

    getMonthName(month) {
      const date = new Date(2000, month - 1, 1);
      return date.toLocaleString('default', { month: 'long' });
    },

    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    formatNumber(num) {
      return parseInt(num || 0).toLocaleString();
    },

    capitalize(str) {
      if (!str) return 'N/A';
      return str.charAt(0).toUpperCase() + str.slice(1);
    },

    getRowClass(log) {
      return {
        'row-pending': log.status === 'pending',
        'row-approved': log.status === 'approved',
        'row-rejected': log.status === 'rejected'
      };
    }
  }
};
</script>

<style scoped>
/* ------------------------------
   PROHEALTH MINIMAL BLUE THEME
-------------------------------- */
.activity-log-container {
  font-family: 'Inter', 'Poppins', sans-serif;
  padding: 24px;
  background: #F5F9FF;
  min-height: 100vh;
  color: #1F2A37;
}

/* Header */
.header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #1E3A8A;
  margin: 0 0 20px 0;
}

/* Filters Section */
.filters-section {
  background: #FFFFFF;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 24px;
  border: 1px solid #E5EAF2;
}

.filter-group {
  display: flex;
  flex-direction: column;
  min-width: 150px;
}

.filter-group label {
  font-size: 13px;
  font-weight: 600;
  color: #4B5563;
  margin-bottom: 6px;
}

.filter-group select {
  padding: 10px 12px;
  border: 1px solid #D1D9E6;
  border-radius: 8px;
  font-size: 14px;
  background: #F9FBFF;
  transition: 0.2s;
}

.filter-group select:hover {
  border-color: #3B82F6;
}

/* Reset Button */
.btn-reset {
  align-self: flex-end;
  padding: 10px 20px;
  background: #EF4444;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: 0.25s;
}

.btn-reset:hover {
  background: #DC2626;
}

/* Export Button */
.export-section {
  margin-bottom: 20px;
}

.btn-export {
  padding: 10px 20px;
  background: #3B82F6;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: 0.2s;
  box-shadow: 0 3px 8px rgba(59,130,246,0.25);
}

.btn-export:hover {
  background: #2563EB;
}

/* Loading */
.loading {
  text-align: center;
  padding: 60px 20px;
}

.spinner {
  border: 4px solid #E2E8F0;
  border-top: 4px solid #3B82F6;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error */
.error-message {
  text-align: center;
  padding: 40px;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #E5EAF2;
}

.error-message button {
  margin-top: 15px;
  padding: 10px 20px;
  background: #2563EB;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

/* Table Container */
.table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
  overflow: hidden;
  border: 1px solid #E5EAF2;
}

.activity-table {
  width: 100%;
  border-collapse: collapse;
}

.activity-table thead {
  background: #1E3A8A;
  color: white;
}

.activity-table th {
  padding: 14px;
  font-size: 14px;
  font-weight: 600;
}

.activity-table td {
  padding: 14px;
  border-bottom: 1px solid #EEF1F6;
  font-size: 14px;
}

.activity-table tbody tr:hover {
  background: #F3F6FF;
}

/* Row Background (soft pastel) */
.row-pending {
  background: #FFF7E6;
}

.row-approved {
  background: #E8F7EE;
}

.row-rejected {
  background: #FDECEC;
}

/* Badges */
.badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.badge-stocking {
  background: #3B82F6;
  color: white;
}

.badge-harvest {
  background: #F59E0B;
  color: white;
}

.badge-transfer {
  background: #8B5CF6;
  color: white;
}

.transfer-type {
  display: block;
  font-size: 11px;
  color: #6B7280;
  margin-top: 4px;
}

.pond-type {
  font-size: 12px;
  color: #9CA3AF;
}

/* Status badges */
.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-pending {
  background: #FCD34D;
  color: #1F2937;
}

.status-approved {
  background: #34D399;
  color: #064E3B;
}

.status-rejected {
  background: #F87171;
  color: white;
}

/* Quantity */
.quantity {
  font-weight: 600;
  color: #1E3A8A;
}

/* Details */
.details {
  font-size: 13px;
  color: #4B5563;
  max-width: 300px;
}

/* Summary */
.summary {
  padding: 20px;
  background: #F8FAFF;
  border-top: 1px solid #E5EAF2;
  display: flex;
  gap: 30px;
}

.summary p {
  margin: 0;
  font-size: 14px;
  color: #475569;
}

</style>