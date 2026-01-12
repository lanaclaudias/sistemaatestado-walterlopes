<template>
  <div class="home-container">
    <!-- Logo / Marca -->
    <div class="home-logo">
      <img src="../assets/prumo.png" alt="Logo do Sistema" />
   
      
    </div>

    <!-- Área de acesso -->
    <div class="home-acesso">
      <transition name="fade">
        <button v-if="!showLogin" class="btn-acessar" @click="abrirLogin">
          Acessar sistema
          <span class="seta">➜</span>
        </button>

        <div v-else class="login-wrap">
          <Login @trocarTela="onTrocarTela" />
       
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Login from './Login.vue'

const showLogin = ref(false)
const route = useRoute()

const abrirLogin = () => {
  showLogin.value = true
}
const fecharLogin = () => {
  showLogin.value = false
}

watch(() => route.fullPath, (p) => {
  if (p !== '/') {
    if (showLogin.value) {
      showLogin.value = false
    }
  }
})
</script>

<style scoped>
/* Container principal */
.home-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100%;
  background: linear-gradient(135deg, #6381c2, #19335f, #a4bae7);
  background-size: 400% 400%;
  animation: fundoAnimado 14s ease infinite;
  color: white;
  text-align: center;
  padding: 20px;
}

@keyframes fundoAnimado {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* Logo e título */
.home-logo {
  margin-bottom: 40px;
  animation: fadeDown 1s ease;
}

.home-logo img {
  max-width: 400px;
  filter: drop-shadow(0 8px 28px rgba(0,0,0,0.35));
  animation: pulseLogo 3s ease-in-out infinite;
}

.home-logo h1 {
  margin-top: 18px;
  font-size: 3rem;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  background: linear-gradient(90deg, #fdfdfd, #cfd9ff, #ffffff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-family: 'Poppins', 'Segoe UI', sans-serif;
  text-shadow: 0 2px 6px rgba(0,0,0,0.2);
}


.home-logo p {
  font-size: 1.1rem;
  color: rgba(255,255,255,0.85);
}

@keyframes pulseLogo {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

/* Acesso */
.home-acesso {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Botão acessar */
.btn-acessar {
  font-size: 1.4rem;
  font-weight: 700;
  padding: 16px 42px;
  background: linear-gradient(135deg, #ffffff, #f1f5ff);
  color: #1e3c72;
  border: none;
  border-radius: 50px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.35s ease;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}

.btn-acessar:hover {
  transform: translateY(-4px) scale(1.05);
  background: linear-gradient(135deg, #f9fbff, #ffffff);
  box-shadow: 0 14px 36px rgba(0,0,0,0.3);
}

.seta {
  font-size: 1.6rem;
  display: inline-block;
  animation: moverSeta 1s infinite;
}
@keyframes moverSeta {
  0% { transform: translateX(0); }
  50% { transform: translateX(8px); }
  100% { transform: translateX(0); }
}




@keyframes fadeInCard {
  from { opacity: 0; transform: translateY(20px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Botão voltar */
.btn-voltar {
  margin-top: 14px;
  width: 100%;
  padding: 12px 14px;
  background: rgba(255,255,255,0.1);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.25s ease;
}

.btn-voltar:hover {
  background: rgba(255,255,255,0.2);
  border-color: rgba(255,255,255,0.5);
}

/* Animações de transição */
.fade-enter-active, .fade-leave-active {
  transition: opacity .3s ease, transform .3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@keyframes fadeDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
