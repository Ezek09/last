<template>
  <div class="login-page">

    <div class="login-box">
      <h2>Admin Login</h2>

      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

      <input 
        v-model="username" 
        type="text" 
        placeholder="Username" 
        class="input-box"
      />

      <input 
        v-model="password" 
        type="password" 
        placeholder="Password" 
        class="input-box"
      />

      <button class="login-btn" @click="login">Login</button>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
const errorMsg = ref('')

onMounted(() => {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  if (token && role === 'admin') {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    router.push('/admin/createponds')
  }
})

const login = async () => {
  errorMsg.value = ''
  try {
    const response = await axios.post('http://192.168.1.57:8000/api/login', {
      username: username.value,
      password: password.value
    })

    const result = response.data

    if (result.user && result.token) {
      if (result.user.role !== 'admin') {
        errorMsg.value = 'Access denied. Admins only.'
        return
      }

      localStorage.setItem('user_id', result.user.id)
      localStorage.setItem('role', result.user.role)
      localStorage.setItem('fullname', result.user.fullname)
      localStorage.setItem('token', result.token)

      axios.defaults.headers.common['Authorization'] = `Bearer ${result.token}`

      router.push('/admin/createponds')
    } else {
      errorMsg.value = result.message || 'Login failed.'
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Login failed. Please try again.'
  }
}
</script>

<style>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f1f1f1;
}

.login-box {
  width: 350px;
  padding: 25px;
  border-radius: 10px;
  background: white;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  text-align: center;
}

.input-box {
  width: 100%;
  padding: 10px;
  margin-top: 15px;
  border-radius: 5px;
  border: 1px solid #aaa;
}

.login-btn {
  margin-top: 20px;
  width: 100%;
  padding: 10px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.error {
  color: red;
  margin-bottom: 10px;
}
</style>
