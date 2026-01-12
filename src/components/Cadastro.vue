
<template>
  <div class="login-container">
    <h2>Cadastro de usuários</h2>
   <form @submit.prevent="cadastrar">
  <input v-model="nome" type="text" placeholder="Nome completo" required class="form-input" />
  <input v-model="email" type="email" placeholder="E-mail" required class="form-input" />
  <input v-model="senha" type="password" placeholder="Senha" required class="form-input" />
  <input v-model="confirmarSenha" type="password" placeholder="Confirme a senha" required class="form-input" />
  <select v-model="tipo" required class="form-input">
    <option value="">Selecione o tipo de usuário</option>
    <option value="user">Usuário</option>
    <option value="admin">Administrador</option>
  </select>
  <button type="submit" class="btn-login">Cadastrar</button>
</form>
    <p v-if="erro" class="erro">{{ erro }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const nome = ref('')
const email = ref('')
const senha = ref('')
const confirmarSenha = ref('')
const tipo = ref('')
const erro = ref('')






async function criarUsuarioTenant(payload) {
  const token = localStorage.getItem('token')
  if (!token) throw new Error('Token ausente - faça login como admin da empresa')
  return axios.post('http://localhost:3001/api/tenant/usuarios', payload, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  })
}


async function cadastrar() {
  erro.value = ''
  if (senha.value !== confirmarSenha.value) {
    erro.value = 'As senhas não conferem.'
    return
  }
  const payload = {
    nome: nome.value,
    email: email.value,
    senha: senha.value,
    papel: tipo.value || 'user'
  }

try {
  const resp = await criarUsuarioTenant(payload)
  alert('Usuário criado com sucesso')
} catch (e) {
  if (e.response && e.response.status === 409) {
    alert(e.response.data.message || 'Usuário já existe no tenant')
  } else {
    console.error(e)
    alert('Erro ao criar usuário. Verifique o console.')
  }
}}
</script>
<style scoped>

.login-container {
  max-width: 420px;
  width: 100%;
  margin: 32px auto;
  padding: 28px;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 12px 30px rgba(32, 45, 67, 0.08);
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
  align-items: stretch;
  font-family: 'Segoe UI', Roboto, Arial, sans-serif;
}


.login-container h2 {
  margin: 0 0 4px 0;
  color: #213547;
  font-size: 1.5rem;
  font-weight: 700;
  text-align: center;
  letter-spacing: 0.2px;
}


form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}


.form-input {
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid #e6eef8;
  border-radius: 10px;
  font-size: 14px;
  background: #fbfeff;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
  box-sizing: border-box;
  color: #213547;
}

.form-input:focus {
  border-color: #2b8de6;
  outline: none;
  background: #f0f8ff;
  box-shadow: 0 8px 24px rgba(43, 141, 230, 0.06);
}


.btn-login {
  align-self: center;
  min-width: 140px;
  padding: 10px 18px;
background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.12s, box-shadow 0.12s;
  box-shadow: 0 8px 22px rgba(39, 174, 96, 0.08);
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 34px rgba(39, 174, 96, 0.12);
}


.actions-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  width: 100%;
}

.link-center {
  display: block;
  text-align: center;
  margin-top: 6px;
  font-size: 0.95rem;
}

.login-container a {
  color: #2b8de6;
  text-decoration: none;
  font-weight: 700;
}
.login-container a:hover {
  text-decoration: underline;
}


.erro {
  color: #c0392b;
  background: #fdecea;
  padding: 10px 12px;
  border-radius: 8px;
  margin-top: 6px;
  width: 100%;
  text-align: center;
  font-size: 0.95rem;
  box-sizing: border-box;
}


@media (max-width: 520px) {
  .login-container {
    padding: 18px;
    margin: 12px;
  }
  .btn-login {
    width: 100%;
    min-width: 0;
  }
  .actions-row {
    flex-direction: column-reverse;
    gap: 8px;
  }
}
</style>