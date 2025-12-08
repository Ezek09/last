<template>
    <div class="container">
      <h2>Harvest Requests</h2>
  
      <table v-if="harvests.length">
        <thead>
          <tr>
            <th>ID</th>
            <th>Pond</th>
            <th>Net</th>
            <th>Type</th>
            <th>Species</th>
            <th>Quantity</th>
            <th>Size (inch)</th>
            <th>Price/unit</th>
            <th>Total Amount</th>
            <th>Buyer</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="h in harvests" :key="h.id">
            <td>{{ h.id }}</td>
            <td>{{ h.pond?.name || "N/A" }}</td>
            <td>{{ h.net?.name || "N/A" }}</td>
            <td>{{ h.type }}</td>
            <td>{{ h.species }}</td>
            <td>{{ h.fish_qty }}</td>
            <td>{{ h.size_inch }}</td>
            <td>{{ h.price_per_unit }}</td>
            <td>{{ h.total_amount }}</td>
            <td>{{ h.buyer_name || "-" }}</td>
            <td>
              <span :class="statusClass(h.status)">{{ h.status }}</span>
            </td>
            <td>
              <button v-if="h.status === 'pending'" @click="approve(h.id)" class="approve">
                Approve
              </button>
              <button v-if="h.status === 'pending'" @click="reject(h.id)" class="reject">
                Reject
              </button>
            </td>
          </tr>
        </tbody>
      </table>
  
      <p v-else>No harvest requests found.</p>
  
      <div v-if="message.text" :class="message.type">{{ message.text }}</div>
    </div>
  </template>
  
  <script>
  import { getHarvestLogs, approveHarvestLog, rejectHarvestLog } from "../services/api";
  
  export default {
    name: "HarvestRequests",
    data() {
      return {
        harvests: [],
        message: { text: "", type: "" },
      };
    },
    methods: {
      async fetchHarvests() {
        try {
          const res = await getHarvestLogs();
          // Use data.data safely
          this.harvests = res.data.data || [];
        } catch (err) {
          console.error("API Error:", err.response || err);
          let msg = "Failed to fetch harvest requests.";
          if (err.response?.data?.message) msg = err.response.data.message;
          this.message = { text: msg, type: "error" };
        }
      },
      async approve(id) {
        try {
          const res = await approveHarvestLog(id);
          this.message = { text: res.data.message, type: "success" };
          this.fetchHarvests();
        } catch (err) {
          let msg = "Failed to approve harvest.";
          if (err.response?.data?.message) msg = err.response.data.message;
          this.message = { text: msg, type: "error" };
        }
      },
      async reject(id) {
        try {
          const res = await rejectHarvestLog(id);
          this.message = { text: res.data.message, type: "success" };
          this.fetchHarvests();
        } catch (err) {
          let msg = "Failed to reject harvest.";
          if (err.response?.data?.message) msg = err.response.data.message;
          this.message = { text: msg, type: "error" };
        }
      },
      statusClass(status) {
        return {
          pending: "status-pending",
          approved: "status-approved",
          rejected: "status-rejected",
        }[status] || "";
      },
    },
    mounted() {
      this.fetchHarvests();
    },
  };
  </script>
  <style></style>
  