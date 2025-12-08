<template>
  <div class="dashboard">
    <h1>Farm Dashboard</h1>

    <!-- Filters -->
    <div class="filters">
      <select v-model="selectedPond" @change="fetchData">
        <option value="">All Ponds</option>
        <option v-for="pond in ponds" :key="pond.id" :value="pond.id">{{ pond.name }}</option>
      </select>

      <select v-model="selectedYear" @change="fetchData">
        <option value="">All Years</option>
        <option v-for="year in filterOptions.years" :key="year" :value="year">{{ year }}</option>
      </select>

      <select v-model="selectedMonth" @change="fetchData">
        <option value="">All Months</option>
        <option v-for="month in filterOptions.months" :key="month" :value="month">{{ month }}</option>
      </select>
    </div>

    <!-- Summary Cards -->
    <div class="cards">
      <template v-if="!isBreederPond">
        <div class="card">
          <h3>Total Revenue</h3>
          <p>{{ summary.totalRevenue?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card">
          <h3>Total Expenses</h3>
          <p>{{ summary.totalExpenses?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card">
          <h3>Profit</h3>
          <p>{{ summary.profit?.toLocaleString() || 0 }} ({{ summary.profitMargin || 0 }}%)</p>
        </div>
        <div class="card">
          <h3>Total Harvested</h3>
          <p>{{ summary.totalHarvested || 0 }}</p>
        </div>
      </template>

      <div class="card">
        <h3>Fingerlings Harvested</h3>
        <p>{{ summary.fingerlingsHarvested || 0 }}</p>
      </div>
      <div class="card">
        <h3>Total Breeders</h3>
        <p>{{ summary.totalBreeders || 0 }}</p>
      </div>
      <div class="card">
        <h3>Active Ponds</h3>
        <p>{{ summary.activePonds || 0 }}</p>
      </div>
    </div>

    <!-- Charts -->
    <div class="charts">
      <div class="chart-box" v-if="!isBreederPond">
        <h3>Monthly Harvest</h3>
        <canvas ref="monthlyHarvestChart"></canvas>
      </div>

      <div class="chart-box" v-if="!isBreederPond">
        <h3>Yearly Harvest</h3>
        <canvas ref="yearlyHarvestChart"></canvas>
      </div>

      <div class="chart-box" v-if="!isBreederPond">
        <h3>Revenue vs Expenses</h3>
        <canvas ref="revenueChart"></canvas>
      </div>

      <div class="chart-box">
        <h3>Fingerlings Production</h3>
        <canvas ref="fingerlingsChart"></canvas>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch, computed } from 'vue';
import Chart from 'chart.js/auto';
import axios from 'axios';

export default {
  name: 'Dashboard',
  setup() {
    const selectedPond = ref('');
    const selectedYear = ref('');
    const selectedMonth = ref('');
    const filterOptions = ref({ years: [], months: [] });
    const ponds = ref([]);
    const summary = ref({});

    const monthlyHarvestChart = ref(null);
    const yearlyHarvestChart = ref(null);
    const revenueChart = ref(null);
    const fingerlingsChart = ref(null);

    let monthlyHarvestInstance, yearlyHarvestInstance, revenueChartInstance, fingerlingsChartInstance;

    const isBreederPond = computed(() => {
      if (!selectedPond.value) return false;
      const pond = ponds.value.find(p => p.id == selectedPond.value);
      return pond?.type?.toLowerCase() === 'breeder';
    });

    const fetchPonds = async () => {
      const res = await axios.get('http://192.168.1.57:8000/api/dashboard');
      ponds.value = res.data.ponds || [];
      filterOptions.value = res.data.filterOptions || { years: [], months: [] };
    };

    const fetchData = async () => {
      const res = await axios.get('http://192.168.1.57:8000/dashboard', {
        params: { pond_id: selectedPond.value, year: selectedYear.value, month: selectedMonth.value }
      });
      const data = res.data;
      summary.value = data.summary || {};

      if (!isBreederPond.value) {
        // Monthly Harvest
        const months = data.monthlyHarvest.map(d => d.month);
        const monthlyData = data.monthlyHarvest.map(d => d.quantity);
        if (monthlyHarvestInstance) monthlyHarvestInstance.destroy();
        monthlyHarvestInstance = new Chart(monthlyHarvestChart.value, {
          type: 'line',
          data: { labels: months, datasets: [{ label: 'Fish Harvested', data: monthlyData, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.2)', fill: true, tension: 0.4 }] },
          options: { responsive: true }
        });

        // Yearly Harvest
        const years = data.yearlyHarvest.map(d => d.year);
        const yearlyData = data.yearlyHarvest.map(d => d.quantity);
        if (yearlyHarvestInstance) yearlyHarvestInstance.destroy();
        yearlyHarvestInstance = new Chart(yearlyHarvestChart.value, {
          type: 'line',
          data: { labels: years, datasets: [{ label: 'Fish Harvested', data: yearlyData, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.2)', fill: true, tension: 0.4 }] },
          options: { responsive: true }
        });

        // Revenue vs Expenses
        const monthsRevenue = data.monthlyRevenue?.map(d => d.month) || [];
        const revenueData = data.monthlyRevenue?.map(d => d.revenue) || [];
        const expensesData = data.monthlyRevenue?.map(d => d.expenses) || [];
        if (revenueChartInstance) revenueChartInstance.destroy();
        revenueChartInstance = new Chart(revenueChart.value, {
          type: 'bar',
          data: { labels: monthsRevenue, datasets: [{ label: 'Revenue', data: revenueData, backgroundColor: 'rgba(16,185,129,0.7)' }, { label: 'Expenses', data: expensesData, backgroundColor: 'rgba(239,68,68,0.7)' }] },
          options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
      }

      // Fingerlings Production
      const fingerlingsMonths = data.fingerlingsProduction.monthlyTrend.map(d => d.month);
      const fingerlingsData = data.fingerlingsProduction.monthlyTrend.map(d => d.quantity);
      if (fingerlingsChartInstance) fingerlingsChartInstance.destroy();
      fingerlingsChartInstance = new Chart(fingerlingsChart.value, {
        type: 'bar',
        data: { labels: fingerlingsMonths, datasets: [{ label: 'Fingerlings Harvested', data: fingerlingsData, backgroundColor: 'rgba(59,130,246,0.6)' }] },
        options: { responsive: true }
      });
    };

    onMounted(async () => {
      await fetchPonds();
      fetchData();
    });

    watch([selectedPond, selectedYear, selectedMonth], fetchData);

    return { selectedPond, selectedYear, selectedMonth, filterOptions, ponds, summary, isBreederPond, monthlyHarvestChart, yearlyHarvestChart, revenueChart, fingerlingsChart };
  }
};
</script>

<style>
/* FULL DASHBOARD CONTAINER */
.dashboard {
  font-family: "Poppins", sans-serif;
  background: #eef5ff;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;       /* center horizontally */
  padding: 40px 20px;        /* balanced top/bottom and sides */
  box-sizing: border-box;
}

/* CENTER ALL CONTENT WITH MAX WIDTH */
.dashboard > * {
  width: 100%;
  max-width: 1200px;        /* keeps content centered and balanced */
  margin: 0 auto;
}

/* TITLE */
.dashboard h1 {
  text-align: center;
  color: #1a4fd4;
  font-size: 2rem;
  margin-bottom: 30px;
}

/* FILTERS */
.filters {
  display: flex;
  justify-content: center;  /* center the filters */
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 35px;
}

.filters select {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #d0d7e2;
  background: #fff;
  min-width: 160px;
  transition: 0.2s ease;
}

.filters select:hover {
  border-color: #1d4ed8;
  box-shadow: 0 0 6px rgba(29,78,216,.25);
}

/* CARDS */
.cards {
  display: flex;
  justify-content: center;   /* center the cards */
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 45px;
}

.card {
  background: #ffffff;
  width: 240px;              /* fixed width for uniformity */
  padding: 20px;
  border-radius: 14px;
  border: 1px solid #e6ecf5;
  text-align: center;
  box-shadow: 0 6px 16px rgba(0,0,0,0.06);
  transition: transform 0.15s ease;
}

.card:hover {
  transform: translateY(-4px);
}

.card h3 {
  margin-bottom: 8px;
  color: #0f172a;
  font-weight: 600;
}

.card p {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1d4ed8;
}

/* CHARTS */
.charts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;      /* center chart boxes */
  gap: 25px;
  margin-bottom: 40px;
}

.chart-box {
  background: #ffffff;
  width: 100%;
  max-width: 520px;             /* uniform chart width */
  padding: 18px;
  border-radius: 14px;
  border: 1px solid #e6ecf5;
  box-shadow: 0 6px 16px rgba(0,0,0,0.05);
}

.chart-box h3 {
  text-align: center;
  font-weight: 600;
  margin-bottom: 15px;
  color: #1e293b;
}

/* RESPONSIVE FIX FOR LARGE PADDING ON BIG SCREENS */
@media (min-width: 1400px) {
  .dashboard {
    padding-left: 80px;
    padding-right: 80px;
  }
}

@media (max-width: 768px) {
  .cards, .charts {
    flex-direction: column;
    align-items: center;
  }
  .card, .chart-box {
    max-width: 90%;
  }
}

</style>
