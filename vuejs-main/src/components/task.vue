<template>

      <!-- Create Task Form -->
      <div class="card">
        <h2>Create Task</h2>
        <form @submit.prevent="createTask">
          <div class="form-group">
            <label>Title</label>
            <input v-model="taskForm.title" type="text" required />
          </div>
  
          <div class="form-group">
            <label>Type</label>
            <select v-model="taskForm.type" required>
              <option value="" disabled>Select type</option>
              <option value="feeding">Feeding</option>
              <option value="medication">Medication</option>
              <option value="maintenance">Maintenance</option>
              <option value="other">Other</option>
            </select>
          </div>
  
          <div class="form-group">
            <label>Remarks</label>
            <textarea v-model="taskForm.remarks" placeholder="Optional"></textarea>
          </div>
  
          <button type="submit">Create Task</button>
        </form>
      </div>
  
      <!-- Assign Task to Ponds -->
      <div class="card" v-if="createdTask">
        <h2>Assign Task to Ponds</h2>
        <p>Task: <strong>{{ createdTask.title }}</strong></p>
  
        <div class="form-group">
          <label>Select Ponds</label>
          <select v-model="selectedPonds" multiple>
            <option v-for="pond in ponds" :key="pond.id" :value="pond.id">
              {{ pond.name }}
            </option>
          </select>
        </div>
  
        <button @click="assignTask">Assign Task</button>
      </div>
  
      <!-- Success/Error Message -->
      <div v-if="message" class="message">{{ message }}</div>
    
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { 
    getPonds, 
    createTask as apiCreateTask, 
    assignTaskToPond 
  } from '../services/api'; // ✅ fixed relative import
  
  const taskForm = ref({
    title: '',
    type: '',
    remarks: ''
  });
  
  const createdTask = ref(null);
  const ponds = ref([]);
  const selectedPonds = ref([]);
  const message = ref('');
  
  // Fetch all ponds on mount
  import { getAllPonds } from '../services/api'; // ✅ use getAllPonds for full list

onMounted(async () => {
  try {
    const res = await getAllPonds();

    console.log('All Ponds API response:', res);

    // Assign array of ponds
    ponds.value = Array.isArray(res.data) ? res.data : res.data?.data || [];

  } catch (err) {
    console.error(err);
    message.value = 'Failed to fetch ponds';
  }
});

  // Create a task
  const createTask = async () => {
    try {
      const res = await apiCreateTask(taskForm.value);
      createdTask.value = res.data?.data || res.data || res;
      message.value = res.data?.message || 'Task created successfully';
      taskForm.value = { title: '', type: '', remarks: '' };
    } catch (err) {
      console.error(err);
      message.value = err.response?.data?.message || 'Failed to create task';
    }
  };
  
  // Assign task to selected ponds
  const assignTask = async () => {
    if (!selectedPonds.value.length) {
      message.value = 'Please select at least one pond';
      return;
    }
  
    try {
      await assignTaskToPond({
        task_id: createdTask.value.id,
        pond_ids: selectedPonds.value
      });
      message.value = 'Task assigned to pond(s) successfully';
      selectedPonds.value = [];
      createdTask.value = null;
    } catch (err) {
      console.error(err);
      message.value = err.response?.data?.message || 'Failed to assign task';
    }
  };
  </script>
  
  <style>
  .task-manager {
  max-width: 650px;
  margin: 2rem auto;       /* center horizontally */
  font-family: 'Poppins', sans-serif;
  background: #f0f4f8;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0,0,0,0.08);
}

.task-manager h1 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #1e3a8a;
}

.card {
  background: #ffffff;
  padding: 1.5rem 2rem;
  border-radius: 10px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.card h2 {
  margin-bottom: 1rem;
  color: #0f172a;
  font-size: 1.3rem;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #1e293b;
}

input, select, textarea {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  font-size: 0.95rem;
  background: #f9f9f9;
}

textarea {
  resize: vertical;
  min-height: 80px;
}

button {
  padding: 0.6rem 1.2rem;
  background-color: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

button:hover {
  background-color: #2563eb;
}

/* Message Box */
.message {
  padding: 0.9rem 1rem;
  background-color: #d1fae5;
  color: #065f46;
  border-radius: 6px;
  text-align: center;
  font-weight: 500;
  margin-top: 1rem;
}

/* Multi-select styling */
select[multiple] {
  height: auto;
  min-height: 80px;
}

/* Responsive */
@media (max-width: 768px) {
  .task-manager {
    padding: 1.5rem;
  }

  .card {
    padding: 1rem 1.2rem;
  }

  button {
    width: 100%;
    margin-top: 0.5rem;
  }
}

  </style>
  