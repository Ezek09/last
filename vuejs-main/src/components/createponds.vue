<template>
  <div class="admin-dashboard">
    <h1>Pond Management</h1>

    <button class="btn-add" @click="showAddModal = true">➕ Add New Pond</button>

    <div v-if="message" :class="['alert', messageType]">{{ message }}</div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Type</th>
            <th>Size (sqm)</th>
            <th>Category</th>
            <th>Location</th>
            <th>Workers</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pond in ponds" :key="pond.id">
            <td>{{ pond.id }}</td>
            <td>{{ pond.name }}</td>
            <td>{{ pond.type }}</td>
            <td>{{ pond.sqm }}</td>
            <td>{{ pond.category }}</td>
            <td>{{ pond.location }}</td>
            <td>{{ pond.workers ? pond.workers.map(w => w.fullname).join(', ') : '—' }}</td>
            <td class="actions">
              <a href="#" @click.prevent="openEditModal(pond)" class="edit">Edit</a>
              <a href="#" @click.prevent="deletePond(pond.id)" class="delete">Delete</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add Pond Modal -->
    <modal v-if="showAddModal" title="Add New Pond" @close="closeAddModal">
      <form @submit.prevent="addPond" class="modal-form">
        <label>Pond Name</label>
        <input v-model="newPond.name" required />

        <label>Type</label>
        <select v-model="newPond.type" required>
          <option value="">Select Type</option>
          <option value="growout">Grow Out</option>
          <option value="fingerlings">Fingerlings</option>
          <option value="breeders">Breeders</option>
        </select>

        <label>Category</label>
        <select v-model="newPond.category" required>
          <option value="">Select Category</option>
          <option value="mud">Mud</option>
          <option value="concrete">Concrete</option>
        </select>

        <label>Location</label>
        <input v-model="newPond.location" />

        <label>Size (sqm)</label>
        <input v-model="newPond.sqm" />

        <label>Assign Workers</label>
        <select v-model="newPond.workers" multiple>
          <option v-for="w in workers" :key="w.id" :value="w.id">{{ w.fullname }}</option>
        </select>

        <div class="modal-buttons">
          <button type="submit" class="btn-save">Add</button>
          <button type="button" class="btn-cancel" @click="closeAddModal">Cancel</button>
        </div>
      </form>
    </modal>

    <!-- Edit Pond Modal -->
    <modal v-if="showEditModal" title="Edit Pond" @close="closeEditModal">
      <form @submit.prevent="updatePond" class="modal-form">
        <label>Pond Name</label>
        <input v-model="editPond.name" required />

        <label>Type</label>
        <select v-model="editPond.type" required>
          <option value="">Select Type</option>
          <option value="growout">Grow Out</option>
          <option value="fingerlings">Fingerlings</option>
          <option value="breeders">Breeders</option>
        </select>

        <label>Category</label>
        <select v-model="editPond.category" required>
          <option value="">Select Category</option>
          <option value="mud">Mud</option>
          <option value="concrete">Concrete</option>
        </select>

        <label>Location</label>
        <input v-model="editPond.location" />

        <label>Size (sqm)</label>
        <input v-model="editPond.sqm" />

        <label>Assign Workers</label>
        <select v-model="editPond.workers" multiple>
          <option v-for="w in workers" :key="w.id" :value="w.id">{{ w.fullname }}</option>
        </select>

        <div class="modal-buttons">
          <button type="submit" class="btn-save">Update</button>
          <button type="button" class="btn-cancel" @click="closeEditModal">Cancel</button>
        </div>
      </form>
    </modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import axios from "axios"

const apiBase = "http://192.168.1.57:8000/api"
axios.defaults.headers.common["Authorization"] = `Bearer ${localStorage.getItem("token")}`

const ponds = ref([])
const workers = ref([])
const message = ref("")
const messageType = ref("success")

const showAddModal = ref(false)
const showEditModal = ref(false)

const newPond = ref({ name: "", type: "", sqm: "", category: "", location: "", workers: [] })
const editPond = ref({ id: "", name: "", type: "", sqm: "", category: "", location: "", workers: [] })

async function fetchWorkers() {
  const res = await axios.get(`${apiBase}/users/workers/approved`)
  workers.value = res.data
}

async function fetchPonds() {
  const res = await axios.get(`${apiBase}/ponds/all`)
  ponds.value = res.data.data || res.data
}

async function addPond() {
  try {
    const res = await axios.post(`${apiBase}/ponds`, newPond.value)
    message.value = res.data.message
    messageType.value = "success"
    closeAddModal()
    fetchPonds()
  } catch (err) {
    message.value = err.response?.data?.message || "Failed to add pond"
    messageType.value = "error"
  }
}

function openEditModal(pond) {
  editPond.value = {
    id: pond.id,
    name: pond.name,
    type: pond.type,
    sqm: pond.sqm,
    category: pond.category,
    location: pond.location,
    workers: pond.workers?.map(w => w.id) || []
  }
  showEditModal.value = true
}

async function updatePond() {
  try {
    const res = await axios.put(`${apiBase}/ponds/${editPond.value.id}`, editPond.value)
    message.value = res.data.message
    messageType.value = "success"
    closeEditModal()
    fetchPonds()
  } catch (err) {
    message.value = err.response?.data?.message || "Failed to update pond"
    messageType.value = "error"
  }
}

async function deletePond(id) {
  if (!confirm("Delete this pond?")) return
  try {
    const res = await axios.delete(`${apiBase}/ponds/${id}`)
    message.value = res.data.message
    messageType.value = "success"
    fetchPonds()
  } catch (err) {
    message.value = err.response?.data?.message || "Failed to delete pond"
    messageType.value = "error"
  }
}

function closeAddModal() {
  showAddModal.value = false
  newPond.value = { name: "", type: "", sqm: "", category: "", location: "", workers: [] }
}

function closeEditModal() {
  showEditModal.value = false
  editPond.value = { id: "", name: "", type: "", sqm: "", category: "", location: "", workers: [] }
}

onMounted(() => {
  fetchWorkers()
  fetchPonds()
})
</script>

<style scoped>
/* Page Wrapper */
.admin-dashboard {
  font-family: 'Poppins', sans-serif;
  padding: 30px;
  background: #f6f9fc; /* soft medical background */
  min-height: 100vh;
}

/* Title */
.admin-dashboard h1 {
  color: #1d4ed8;
  font-size: 30px;
  font-weight: 700;
  margin-bottom: 20px;
  text-align: center;
}

/* Add Button */
.btn-add {
  background: #1d4ed8;
  color: white;
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  display: block;
  margin: 0 auto 25px auto; /* CENTER ALIGN */
  box-shadow: 0 6px 14px rgba(29, 78, 216, 0.23);
  transition: 0.2s ease;
}

.btn-add:hover {
  background: #193fb5;
  transform: translateY(-2px);
}

/* Alerts */
.alert {
  max-width: 900px;
  margin: 0 auto 20px auto; /* CENTER ALIGN */
  padding: 12px 16px;
  border-radius: 14px;
  font-weight: 600;
  border-left: 5px solid;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.success {
  background: #ecfdf5;
  color: #15803d;
  border-color: #16a34a;
}

.error {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #dc2626;
}

/* Table Wrapper */
.table-wrapper {
  overflow-x: auto;
  max-width: 1000px;
  margin: 0 auto; /* CENTER */
}

/* Table Styling */
table {
  width: 100%;
  border-collapse: collapse;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 70, 160, 0.08);
  border: 1px solid #e4eaf5;
}

th {
  background: #e7efff;
  color: #1e40af;
  padding: 14px;
  font-weight: 700;
  font-size: 14px;
  text-transform: uppercase;
  border-bottom: 2px solid #d6e4ff;
}

td {
  padding: 13px 14px;
  font-size: 15px;
  border-bottom: 1px solid #eef2f6;
}

tbody tr:hover {
  background: #f1f6ff;
  transition: 0.15s;
}

/* ACTION LINKS */
.actions a {
  font-weight: 600;
  margin-right: 12px;
  cursor: pointer;
  text-decoration: none;
  font-size: 14px;
}

.actions a.edit {
  color: #1d4ed8;
}

.actions a.edit:hover {
  text-decoration: underline;
}

.actions a.delete {
  color: #dc2626;
}

.actions a.delete:hover {
  text-decoration: underline;
}

/* Modal Overlay */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(30, 64, 175, 0.15);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 60;
}

/* Modal Container */
.modal-container {
  background: #ffffff;
  width: 100%;
  max-width: 480px;
  padding: 26px;
  border-radius: 18px;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.15);
  border: 1px solid #e6ecf8;
  animation: fadeScale 0.25s ease;
}

/* Animation */
@keyframes fadeScale {
  0% { opacity: 0; transform: scale(0.95); }
  100% { opacity: 1; transform: scale(1); }
}

/* Modal Header */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.modal-header h3 {
  margin: 0;
  color: #1d4ed8;
  font-size: 20px;
  font-weight: 700;
}

.modal-header .close {
  cursor: pointer;
  font-size: 20px;
  color: #64748b;
}

/* Inputs + Labels */
.modal-form label {
  display: block;
  font-weight: 600;
  margin: 10px 0 6px;
  color: #1e293b;
}

.modal-form input,
.modal-form select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #d0d7e2;
  background: white;
  font-size: 15px;
  transition: .2s;
}

.modal-form input:focus,
.modal-form select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
}

/* Modal Buttons */
.modal-buttons {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
  gap: 10px;
}

.btn-save {
  background: #1d4ed8;
  color: white;
  padding: 10px 16px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 600;
}

.btn-save:hover {
  background: #163fa5;
}

.btn-cancel {
  background: #e2e8f0;
  color: #475569;
  padding: 10px 16px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 600;
}

.btn-cancel:hover {
  background: #cbd5e1;
}
</style>

>
