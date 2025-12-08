<template>
  <div class="admin-container">
    <!-- Main Content Only -->
    <div class="main-content">
      <h2>Pond Supply Requests</h2>

      <div v-if="message" :class="messageType">{{ message }}</div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Worker</th>
            <th>Pond</th>
            <th>Item</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="supply in supplies" :key="supply.id">
            <td>{{ supply.id }}</td>
            <td>{{ supply.user?.fullname || '-' }}</td>
            <td>{{ supply.pond?.name || '-' }}</td>
            <td>{{ supply.item || '-' }}</td>
            <td>{{ supply.quantity }}</td>
            <td>{{ supply.unit_price ?? '-' }}</td>
            <td>{{ supply.unit_price ? (supply.unit_price * supply.quantity).toFixed(2) : '-' }}</td>
            <td>{{ supply.status }}</td>
            <td>
              <div v-if="supply.status === 'pending'" class="action-form">
                <select v-model="supply.actionStatus">
                  <option value="">--Select--</option>
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                </select>
                <input type="number" v-model.number="supply.unit_price_input" placeholder="Unit Price" />
                <button @click="updateSupply(supply)">Submit</button>
              </div>
              <div v-else>
                <strong>{{ capitalize(supply.status) }}</strong>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const apiBase = "http://192.168.1.57:8000/api";
axios.defaults.headers.common["Authorization"] = `Bearer ${localStorage.getItem("token")}`;

const supplies = ref([]);
const message = ref("");
const messageType = ref("success");

const fetchSupplies = async () => {
  try {
    const res = await axios.get(`${apiBase}/pond-supplies`);
    supplies.value = res.data || [];
    supplies.value.forEach(s => {
      s.actionStatus = "";
      s.unit_price_input = s.unit_price ?? 0;
    });
  } catch (err) {
    message.value = "Failed to fetch supplies";
    messageType.value = "error";
  }
};

const updateSupply = async (supply) => {
  if (!supply.actionStatus || supply.unit_price_input <= 0) {
    message.value = "Please select status and enter a valid unit price";
    messageType.value = "error";
    return;
  }
  try {
    const res = await axios.put(`${apiBase}/pond-supplies/${supply.id}`, {
      status: supply.actionStatus,
      unit_price: supply.unit_price_input
    });
    message.value = "✅ Supply request updated!";
    messageType.value = "success";
    fetchSupplies();
  } catch (err) {
    message.value = "❌ Failed to update supply";
    messageType.value = "error";
  }
};

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

onMounted(() => {
  fetchSupplies();
});
</script>

<style scoped>
.admin-container {
  /* removed flex layout */
  padding: 20px;
}

.main-content {
  width: 100%;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

th, td {
  padding: 10px;
  border: 1px solid #ddd;
  text-align: left;
}

th {
  background: #f0f0f0;
}

.action-form {
  display: flex;
  gap: 5px;
  align-items: center;
}

input, select, button {
  padding: 6px;
  border-radius: 4px;
}

button {
  cursor: pointer;
  background: #28a745;
  border: none;
  color: #fff;
}

button:hover {
  background: #218838;
}

.success {
  color: green;
}

.error {
  color: red;
}
</style>
