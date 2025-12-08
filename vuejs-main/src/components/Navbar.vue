<template>
  <aside class="sidebar">
    <h2 class="sidebar-title">FFMS Admin</h2>
    <ul class="menu">
      <li><router-link to="/admin/dashboard">Dashboard</router-link></li>
      <li><router-link to="/admin/createponds">Create Pond</router-link></li>
      <li><router-link to="/admin/inventory">Inventory</router-link></li>
      <li><router-link to="/admin/activitylogs">Activity Log</router-link></li>
      <li><router-link to="/admin/reports">Reports</router-link></li>
      <li><router-link to="/admin/approveusers">Approval</router-link></li>
      <li><router-link to="/worker/tasks">Task</router-link></li>
    </ul>
  </aside>
</template>

<script>
export default {
  name: "Sidebar",
};
</script>

<style scoped>
/* Sidebar Container */
.sidebar {
  width: 240px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  background: #407ba8; /* Dark gray */
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 2rem 1rem;
  box-shadow: 2px 0 10px rgba(0,0,0,0.3);
  border-radius: 0 20px 20px 0;
  transition: all 0.3s ease;
}

/* Sidebar Title */
.sidebar-title {
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 2rem;
  text-align: center;
  letter-spacing: 1px;
  color: #3498db; /* Light blue accent */
}

/* Menu List */
.menu {
  list-style: none;
  padding: 0;
  margin: 0;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Menu Items */
.menu li {
  display: block;
}

/* Menu Links */
.menu a {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  color: #dfe6e9;
  text-decoration: none;
  transition: all 0.2s ease;
}

/* Hover / Active */
.menu a.router-link-exact-active,
.menu a:hover {
  background: #3498db; /* Light blue */
  color: #fff; /* White text on hover */
  font-weight: 600;
  transform: translateX(5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

/* Optional: Add icons style if you add icons later */
.menu a i {
  margin-right: 10px;
  font-size: 1.2rem;
}
</style>
