<template>
  <div id="app">
    <!-- Global Navbar -->
    <Navbar />

    <!-- Page content -->
    <router-view></router-view>
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue'
</script>

<style>
body {
  margin: 0;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5faff;
}

/* Optional: some global container styling */
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
