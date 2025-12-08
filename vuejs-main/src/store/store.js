import { createStore } from 'vuex';

export default createStore({
  state: {
    dashboardData: null,
    loading: false,
    error: null
  },
  mutations: {
    setDashboardData(state, payload) {
      state.dashboardData = payload;
    },
    setLoading(state, payload) {
      state.loading = payload;
    },
    setError(state, payload) {
      state.error = payload;
    }
  },
  actions: {
    async fetchDashboard({ commit }, filters) {
      commit('setLoading', true);
      commit('setError', null);
      try {
        const res = await fetch(`http://localhost:8000/api/dashboard?pond_id=${filters.pond_id || 0}&year=${filters.year || ''}&month=${filters.month || ''}&week=${filters.week || ''}`);
        const data = await res.json();
        commit('setDashboardData', data);
      } catch (err) {
        commit('setError', err.message || 'Failed to load dashboard');
      } finally {
        commit('setLoading', false);
      }
    }
  },
  getters: {}
});
