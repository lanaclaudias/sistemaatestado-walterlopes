<template>
  <div class="login-container">
    <h2 v-if="tela === 'login'">Login</h2>
    <h2 v-else>Recuperar Senha</h2>
    
    <form v-if="tela === 'login'" @submit.prevent="login">
      <input v-model="email" type="email" placeholder="E-mail" required class="form-input" />
      <input v-model="senha" type="password" placeholder="Senha" required class="form-input" />
      <button type="submit" class="btn-login">Entrar</button>
    </form>
    
    <form v-else @submit.prevent="recuperarSenha">
      <input v-model="emailRecuperar" type="email" placeholder="Digite seu e-mail" required class="form-input" />
      <button type="submit" class="btn-login">Enviar recuperação</button>
      <button type="button" class="btn-cancelar" @click="tela = 'login'">Voltar ao login</button>
      <p v-if="recuperarMsg" class="erro">{{ recuperarMsg }}</p>
    </form>
         <p v-if="erro" class="erro">{{ erro }}</p>
    <button v-if="tela === 'login'" type="button" class="btn-recuperar" @click="tela = 'recuperar'">Esqueci minha senha</button>
   <p v-if="tela === 'login'">
<p v-if="tentativas > 0 && tela === 'login'" class="tentativas">
      Tentativas de login: {{ tentativas }}
    </p>

    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const emit = defineEmits(['login-success']) 

const tela = ref('login')
const email = ref('')
const senha = ref('')
const erro = ref('')
const tentativas = ref(0)

const emailRecuperar = ref('')
const recuperarMsg = ref('')

const login = async () => {
    erro.value = ''
  try {
    const res = await axios.post('http://localhost:3001/login', { email: email.value, senha: senha.value })
    if (res.data.success) {

  const { usuario,token } = res.data  
        localStorage.setItem('token', token)
      localStorage.setItem('usuario', JSON.stringify(usuario))
      localStorage.setItem('userType', usuario.papel || 'user')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      emit('login-success')
  const userType = usuario.papel || usuario.tipo || 'user'
   const destino = userType === 'admin' ? { name: 'TabelaCATs' } : { name: 'TabelaCATs' }
      
      await router.replace(destino)
    } else {
      tentativas.value++
      erro.value = res.data.message || 'Usuário ou senha inválidos'
    }
  } catch (e) {
    console.error('Erro de login:', e)
    tentativas.value++
    if (e.response) {
      if (e.response.status === 401) {
        erro.value = 'E-mail ou senha incorretos'
      } else if (e.response.status === 500) {
        erro.value = 'Erro interno do servidor. Tente novamente.'
      } else {
        erro.value = e.response.data?.message || 'Erro ao fazer login'
      }
    } else if (e.request) {
      erro.value = 'Erro de conexão. Verifique sua internet.'
    } else {
      erro.value = 'Erro inesperado. Tente novamente.'
    }
  }
}

const recuperarSenha = async () => {
  recuperarMsg.value = ''
  try {
    const tenantId = localStorage.getItem('tenantId') || localStorage.getItem('empresaId') || ''
    const url = tenantId
      ? `http://localhost:3001/api/tenant/${tenantId}/usuarios/solicitar-redefinicao`
      : 'http://localhost:3001/recuperar-senha'
    const res = await axios.post(url, { email: emailRecuperar.value.trim().toLowerCase() })
    recuperarMsg.value = res.data?.message || 'Se o e‑mail existir, você receberá instruções.'
  } catch (e) {
    if (e.response && e.response.data && e.response.data.message) {
      recuperarMsg.value = e.response.data.message
    } else {
      recuperarMsg.value = 'Se o e‑mail existir, você receberá instruções.'
    }
    console.error('recuperarSenha error', e)
  }
}
</script>

<style scoped>

.login-container {
  max-width: 420px;
  width: 100%;
  margin: 40px auto;
  padding: 28px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(44, 62, 80, 0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-sizing: border-box;
}


.login-container h2 {
  margin: 0 0 6px 0;
  color: #2c3e50;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-align: center;
}


.form-input {
  width: 100%;
  padding: 12px 14px;
  margin: 0;
  border: 1.5px solid #e6eef8;
  border-radius: 10px;
  font-size: 14px;
  background: #fbfeff;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
  box-sizing: border-box;
}

.form-input + .form-input {
  margin-top: 12px;
}

.form-input:focus {
  border-color: #2b8de6;
  outline: none;
  background: #f0f8ff;
  box-shadow: 0 6px 18px rgba(43, 141, 230, 0.06);
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  align-items: center;
  margin-top: 6px;
}


.btn-login {
  min-width: 140px;
  padding: 10px 16px;
 
  background: linear-gradient(135deg, #142e46, #1a3a5e);
  color: white;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.12s, box-shadow 0.12s;
  box-shadow: 0 6px 18px rgba(39, 174, 96, 0.08);
}

.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(39, 174, 96, 0.12);
}


.btn-recuperar,
.btn-cancelar {
  width: 100%;
  padding: 10px 12px;
  background: #ffffff;
  color: #2c3e50;
  border: 1px solid #e6eef8;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancelar {
  background: #f4f6f8;
  color: #556172;
}


.login-container p {
  margin: 8px 0 0 0;
  font-size: 0.95rem;
  text-align: center;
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
  margin-top: 10px;
  width: 100%;
  text-align: center;
  font-size: 0.95rem;
  box-sizing: border-box;
}


@media (max-width: 520px) {
  .login-container {
    padding: 18px;
    margin: 16px;
  }
  .actions {
    flex-direction: column;
  }
  .btn-login {
    width: 100%;
    min-width: 0;
  }
}
.login-wrap {
    width: 420px;
    max-width: 90%;
    background: #304c65;
    backdrop-filter: blur(12px);
    padding: 28px 24px;
    border-radius: 16px;
    color: #fff;
    box-shadow: 0 16px 40px rgb(255 255 255 / 25%);
    animation: fadeInCard-08e32229 0.4s ease;
}
.erro {
  color: #c0392b;
  background: #fdecea;
  padding: 10px 12px;
  border-radius: 8px;
  margin: 10px 0;
  width: 100%;
  text-align: center;
  font-size: 0.9rem;
  box-sizing: border-box;
  border-left: 4px solid #e74c3c;
}

.tentativas {
  color: #f39c12;
  background: #fef9e7;
  padding: 8px 12px;
  border-radius: 6px;
  margin: 8px 0 0 0;
  text-align: center;
  font-size: 0.85rem;
  border-left: 4px solid #f39c12;
}

/* Animação para as mensagens */
.erro, .tentativas {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>