import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/Home.vue'
import Login from '../components/Login.vue'
import Cadastro from '../components/Cadastro.vue'
import TelaClassificacao from '../components/TelaClassificacao.vue'
import TabelaCATs from '../components/TabelaCATs.vue'

import RedefinirSenha from '../components/RedefinirSenha.vue'
import CadastroEmpresa from '../components/CadastroEmpresa.vue'
const routes = [
  { path: '/', name: 'Home', component: Home, meta: { hideNav: true } },
  { path: '/login', name: 'Login', component: Login, meta: { hideNav: true } },
   {
    path: '/cadastro',
    name: 'Cadastro',
    component: () => import('../components/Cadastro.vue'),
    meta: { requiresAdmin: true }
  },
 {
    path: '/cadastrar-cat',
    name: 'CadastrarCAT',
    component: () => import('../components/CadastrarCat.vue'),
    meta: { requiresAdmin: true }
  },
  { path: '/tabela-cats', name: 'TabelaCATs', component: TabelaCATs, meta: { requiresAuth: true } },
  { path: '/classificacao', name: 'Classificacao', component: TelaClassificacao, meta: { requiresAuth: true } },
  { path: '/redefinir-senha', name: 'RedefinirSenha', component: RedefinirSenha,meta: { hideNav: false }},
 { path: '/cadastro-empresa', name: 'CadastroEmpresa', component: CadastroEmpresa, meta: { hideNav: false } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const userType = localStorage.getItem('userType')
    if (userType !== 'admin') {
      alert('Acesso negado. Apenas administradores podem acessar esta página.')
      return { name: 'TabelaCATs' }
    }
  }
})
router.beforeEach((to, from, next) => {
  const usuario = !!localStorage.getItem('usuario')
  console.log('GUARD => to:', to.fullPath, 'name:', to.name, 'meta:', to.meta, 'logged:', usuario)

  if (to.meta?.requiresAuth && !usuario) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }


  if (usuario && to.name === 'Login') {
    return next({ name: 'CadastrarCAT' })
  }

  next()
})

export default router