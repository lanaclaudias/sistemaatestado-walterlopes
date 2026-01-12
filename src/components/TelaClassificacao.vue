<template>
  <div class="classificacao-container">
    <h1>Classificação de participações Licitatórios</h1>
    

    <div class="formulario-container">
      <h2>➕ Cadastrar Novo Processo</h2>
      
      <form @submit.prevent="adicionarProcesso" class="processo-form formulario-grid">
  <div class="input-group">
    <label for="orgao">Órgão *</label>
    <input 
      id="orgao"
      type="text" 
      v-model="novoProcesso.orgao" 
      placeholder="Ex: Prefeitura Municipal, SESC, etc."
      required
      class="form-input"
    >
  </div>
  <div class="input-group">
    <label for="estado">Estado *</label>
  <select id="estado" v-model="novoProcesso.estado" required class="form-select">
  <option value="">Selecione o Estado</option>
  <option value="AC">Acre</option>
  <option value="AL">Alagoas</option>
  <option value="AP">Amapá</option>
  <option value="AM">Amazonas</option>
  <option value="BA">Bahia</option>
  <option value="CE">Ceará</option>
  <option value="DF">Distrito Federal</option>
  <option value="ES">Espírito Santo</option>
  <option value="GO">Goiás</option>
  <option value="MA">Maranhão</option>
  <option value="MT">Mato Grosso</option>
  <option value="MS">Mato Grosso do Sul</option>
  <option value="MG">Minas Gerais</option>
  <option value="PA">Pará</option>
  <option value="PB">Paraíba</option>
  <option value="PR">Paraná</option>
  <option value="PE">Pernambuco</option>
  <option value="PI">Piauí</option>
  <option value="RJ">Rio de Janeiro</option>
  <option value="RN">Rio Grande do Norte</option>
  <option value="RS">Rio Grande do Sul</option>
  <option value="RO">Rondônia</option>
  <option value="RR">Roraima</option>
  <option value="SC">Santa Catarina</option>
  <option value="SP">São Paulo</option>
  <option value="SE">Sergipe</option>
  <option value="TO">Tocantins</option>
  </select>
  </div>
  <div class="input-group">
    <label for="numeroProcesso">Número do Processo *</label>
    <input 
      id="numeroProcesso"
      type="text" 
      v-model="novoProcesso.numeroProcesso" 
      placeholder="Ex: 001/2024, 2024.001.001"
      required
      class="form-input"
    >
  </div>
  <div class="input-group">
    <label for="valorReferencia">Valor de Referência (R$) *</label>
    <input 
      id="valorReferencia"
      type="text" 
      v-model="novoProcesso.valorReferencia" 
      placeholder="20000 (digite apenas números)"
      @input="formatarInputValor('valorReferencia', $event)"
      required
      class="form-input valor-input"
    >
    <small class="input-hint">Digite apenas números (ex: 20000 para R$ 20.000,00)</small>
  </div>
  <div class="input-group full-width">
    <label for="objeto">Objeto *</label>
    <textarea 
      id="objeto"
      v-model="novoProcesso.objeto" 
      placeholder="Descrição completa do objeto da licitação..."
      required
      rows="3"
      class="form-textarea"
    ></textarea>
  </div>
  <div class="input-group full-width">
    <label for="resumoObjeto">Resumo do Objeto</label>
    <input 
      id="resumoObjeto"
      type="text" 
      v-model="novoProcesso.resumoObjeto" 
      placeholder="Resumo breve do objeto (opcional)"
      class="form-input"
    >
  </div>
  <div class="input-group full-width">
  <label>Licitantes e Propostas *</label>
  <div v-for="(l, i) in novoProcesso.licitantes" :key="i" class="licitante-row">
  <select
    v-model="l.nome"
    class="form-input licitante-nome"
    @change="onSelectLicitante(i)"
    required
  >
    <option value="">Selecione o licitante</option>
    <option
      v-for="licitante in licitantesUnicos"
      :key="licitante"
      :value="licitante"
    >
      {{ licitante }}
    </option>
    <option value="__outro__">Outro licitante...</option>
  </select>
  <input
    v-if="l.nome === '__outro__'"
    type="text"
    v-model="l.novoNome"
    placeholder="Digite o nome do licitante"
    class="form-input licitante-nome"
    @change"l.nome = l.novoNome
    required
  />
  <input
    type="number"
    v-model.number="l.valor"
    placeholder="Valor da proposta"
    class="form-input valor-input licitante-valor"
    required
    min="0"
  />
  <button type="button" @click="removerLicitante(i)" class="btn-remover" v-if="novoProcesso.licitantes.length > 1">🗑️</button>
</div>
  <button type="button" @click="adicionarLicitante" class="btn-adicionar-licitante">➕ Adicionar Licitante</button>
</div>
    
  <div class="formulario-acoes full-width">
    <button type="submit" :disabled="!formularioValido" class="btn-adicionar">
      ➕ Cadastrar Processo
    </button>
    <button type="button" @click="limparFormulario" class="btn-limpar">
      🧹 Limpar Formulário
    </button>
  </div>
</form>
    </div>

    <div class="processos-lista" v-if="processos.length > 0">
      <div class="lista-header">
        <h2>📋 Processos Cadastrados ({{ processosVisiveis.length }})</h2>
        
      <div class="filtros-container">
  <div class="filtro-group">
    <select v-model="filtros.orgao" class="filtro-select">
      <option value="">Todos os Órgãos</option>
      <option v-for="orgao in orgaosDisponiveis" :key="orgao" :value="orgao">
        {{ orgao }}
      </option>
    </select>
  </div>
  <div class="filtro-group">
    <select v-model="filtros.valorFaixa" class="filtro-select">
      <option value="">Todos os Valores</option>
      <option value="1M-10M">De 1 milhão até 10 milhões</option>
      <option value="10M-50M">De 10 milhões até 50 milhões</option>
      <option value="50M-500M">De 50 milhões até 500 milhões</option>
      <option value="500M+">Acima de 500 milhões</option>
    </select>
  </div>
<div class="filtro-group">
  <label>Buscar por Licitante:</label>
  <select v-model="filtros.buscaLicitante" @change="aplicarFiltros" class="filter-select">
    <option value="">Todos os Licitantes</option>
    <option v-for="licitante in licitantesUnicos" :key="licitante" :value="licitante">
      {{ licitante }}
    </option>
  </select>
 
</div>
  <div class="filtro-group">
    <select v-model="filtros.estado" class="filtro-select">
      <option value="">Todos os Estados</option>
      <option v-for="estado in estadosDisponiveis" :key="estado" :value="estado">
        {{ estado }}
      </option>
    </select>
  </div>
  <div class="filtro-group">
  <label>Buscar por Ano:</label>
  <select v-model="anoSelecionado" @change="aplicarFiltros" class="filter-select">
    <option value="">Todos os Anos</option>
    <option v-for="ano in anosUnicos" :key="ano" :value="ano">
      {{ ano }}
    </option>
  </select>
  
</div>
</div>
      </div>
      
      <div class="tabela-container">
        <table class="processos-table">
        <thead>
  <tr>
    <th>Data do Cadastro</th>
    <th>Órgão</th>
    <th>Estado</th>
    <th>Nº Processo</th>
    <th>Objeto</th>
    <th>Valor Ref. (R$)</th>
    <th>Licitante</th>
    <th>Valor Prop. (R$)</th>
    <th>Desconto</th>
    <th>% Desconto</th>

    <th>Ações</th>
  </tr>
</thead>
<tbody>
  <tr
    v-for="(processo, index) in processosVisiveis"
    :key="index"
    :class="{
      'economia': processo.desconto > 0,
      'prejuizo': processo.desconto < 0,
      'walter-vencedor': processo.licitantes.length &&
        processo.licitantes.some(l =>
          l.nome && l.nome.trim().toLowerCase() === 'walter lopes engenharia ltda' &&
          Number(l.valor) === Math.min(...processo.licitantes.map(x => Number(x.valor)))
        )
    }"
  >
    <td>{{ processo.dataCadastro }}</td>
    <td class="orgao-cell">{{ processo.orgao }}</td>
    <td class="estado-cell">{{ processo.estado }}</td>
    <td class="processo-cell">{{ processo.numeroProcesso }}</td>
    <td class="objeto-cell">
      <div class="objeto-content">
        <div class="objeto-texto">{{ processo.resumoObjeto || processo.objeto }}</div>
        <button v-if="processo.objeto.length > 100" @click="toggleDetalhe(index)" class="btn-detalhe">
          {{ mostrarDetalhes[index] ? 'Menos' : 'Mais' }}
        </button>
      </div>
      <div v-if="mostrarDetalhes[index]" class="objeto-completo">
        {{ processo.objeto }}
      </div>
    </td>
    <td class="valor-cell">{{ formatarMoeda(processo.valorReferencia) }}</td>
    <td>
      <ul>
        <li
          v-for="(l, lIdx) in processo.licitantes"
          :key="lIdx"
          :class="{
            'walter-highlight': l.nome && l.nome.trim().toLowerCase() === 'walter lopes engenharia ltda'
          }"
        >
          {{ l.nome }}
        </li>
      </ul>
    </td>
    <td>
      <ul>
        <li
          v-for="(l, lIdx) in processo.licitantes"
          :key="lIdx"
          :class="{
            'walter-highlight': l.nome && l.nome.trim().toLowerCase() === 'walter lopes engenharia ltda'
          }"
        >
          {{ formatarMoeda(l.valor) }}
        </li>
      </ul>
    </td>
    <td>
      <ul>
        <li
          v-for="(l, lIdx) in processo.licitantes"
          :key="lIdx"
          :class="{
            'walter-highlight': l.nome && l.nome.trim().toLowerCase() === 'walter lopes engenharia ltda'
          }"
        >
          {{ formatarMoeda(processo.valorReferencia - (l.valor || 0)) }}
        </li>
      </ul>
    </td>
    <td>
      <ul>
        <li
          v-for="(l, lIdx) in processo.licitantes"
          :key="lIdx"
          :class="{
            'walter-highlight': l.nome && l.nome.trim().toLowerCase() === 'walter lopes engenharia ltda'
          }"
        >
          {{ processo.valorReferencia > 0 ? (((processo.valorReferencia - (l.valor || 0)) / processo.valorReferencia) * 100).toFixed(2) : '0.00' }}%
        </li>
      </ul>
    </td>
    <td class="acoes-cell">
      <button @click="removerProcesso(index)" class="btn-remover">🗑️</button>
    </td>
  </tr>
</tbody>
        </table>
      </div>
    </div>


    
    <div class="resumo-estatistico" v-if="processos.length > 0">
      <h2>📊 Resumo Estatístico</h2>
      
   
<div class="estatisticas-grid">
  <div class="estatistica-card total">
    <h3>Participações licitações</h3>
    <p class="numero">{{ totalParticipacoesWalterLopes }}</p>
  </div>

<div class="estatistica-card total">
  <h3>Processos Indeferidos</h3>
  <p class="numero">{{ totalIndeferidos }}</p>
  <p class="percentual">{{ percentualIndeferidos }}% do total</p>
</div>
  <
 

</div></div>


    <div v-if="processos.length === 0" class="estado-vazio">
      <div class="vazio-icon">📋</div>
      <h3>Nenhum processo cadastrado</h3>
      <p>Comece adicionando o primeiro processo licitatório usando o formulário acima.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import axios from 'axios'

const baseURL = import.meta.env.PROD ? '' : 'http://localhost:3001'

const processos = ref([])
const mostrarDetalhes = ref({})

const novoProcesso = reactive({
  orgao: '',
  estado: '',
  numeroProcesso: '',
  objeto: '',
  resumoObjeto: '',
  valorReferencia: '',
  licitantes: [
    { nome: '', valor: '' }
  ]
})

const filtros = reactive({
  orgao: '',
  valorFaixa: '',
   buscaLicitante: '',
  estado: '',
  dataCadastro: ''
});
const orgaosDisponiveis = computed(() => {
  const lista = [...new Set(processos.value.map(p => p.orgao))];
  return lista.sort();
});
function onSelectLicitante(idx) {
  const l = novoProcesso.licitantes[idx];
  if (l.nome !== '__outro__') {
    l.novoNome = '';
  }
}

function adicionarLicitante() {
  novoProcesso.licitantes.push({ nome: '', valor: '' });
}

function removerLicitante(idx) {
  if (novoProcesso.licitantes.length > 1) {
    novoProcesso.licitantes.splice(idx, 1);
  }
}

const vitoriasWalterPorAno = computed(() => {
  const resultado = {};
  processos.value.forEach(processo => {
    if (!processo.licitantes || processo.licitantes.length === 0) return;
    const menor = Math.min(...processo.licitantes.map(l => Number(l.valor)));
    const vencedor = processo.licitantes.find(l =>
      l.nome && l.nome.trim().toLowerCase() === nomeWalter && Number(l.valor) === menor
    );
    if (vencedor) {

      const partes = (processo.dataCadastro || '').split('/');
      const ano = partes.length === 3 ? partes[2] : 'Desconhecido';
      resultado[ano] = (resultado[ano] || 0) + 1;
    }
  });
  return resultado;
});
const nomeWalter = 'walter lopes engenharia ltda';


const totalParticipacoesWalterLopes = computed(() => {
  return processos.value.reduce((total, processo) => {
    return total + processo.licitantes.filter(l => l.nome && l.nome.trim().toLowerCase() === nomeWalter).length;
  }, 0);
});



const totalIndeferidos = computed(() => {
  return processos.value.reduce((total, processo) => {
  
    const walter = processo.licitantes.find(l => l.nome && l.nome.trim().toLowerCase() === nomeWalter);
    if (!walter) return total;


    const menorValor = Math.min(...processo.licitantes.map(l => Number(l.valor)));
    if (Number(walter.valor) > menorValor) {
      return total + 1;
    }
    return total;
  }, 0);
});

const licitantesUnicos = computed(() => {
  const todosLicitantes = processos.value.flatMap(processo =>
    processo.licitantes.map(l => l.nome.trim()).filter(nome => nome) 
  );
  return [...new Set(todosLicitantes)];
});

const anosUnicos = computed(() => {
  const todosAnos = processos.value
    .map(processo => {
      const data = processo.dataCadastro || '';
      const partes = data.split('/');
      return partes.length === 3 ? partes[2] : null; 
    })
    .filter(ano => ano); 
  return [...new Set(todosAnos)];
});


const percentualIndeferidos = computed(() => {

  const totalParticipou = processos.value.filter(processo =>
    processo.licitantes.some(l => l.nome && l.nome.trim().toLowerCase() === nomeWalter)
  ).length;
  if (totalParticipou === 0) return '0.00';
  return ((totalIndeferidos.value / totalParticipou) * 100).toFixed(2);
});


const valorTotalGanhoWalterLopes = computed(() => {
  return processos.value.reduce((total, processo) => {
    if (!processo.licitantes || processo.licitantes.length === 0) return total;
    const menor = Math.min(...processo.licitantes.map(l => Number(l.valor)));
    const licitanteVencedor = processo.licitantes.find(l => Number(l.valor) === menor);
    if (licitanteVencedor && licitanteVencedor.nome && licitanteVencedor.nome.trim().toLowerCase() === nomeWalter) {
      return total + Number(licitanteVencedor.valor);
    }
    return total;
  }, 0);
});

const formularioValido = computed(() => {
  return novoProcesso.orgao.trim() &&
    novoProcesso.estado &&
    novoProcesso.numeroProcesso.trim() &&
    novoProcesso.objeto.trim() &&
    novoProcesso.valorReferencia &&
    novoProcesso.licitantes.length > 0 &&
    novoProcesso.licitantes.every(l => l.nome.trim() && l.valor && parseFloat(l.valor) > 0)
})

const estadosDisponiveis = computed(() => {
  const estados = [...new Set(processos.value.map(p => p.estado))]
  return estados.sort()
})

const processosVisiveis = computed(() => {
  let resultado = processos.value;

  
  if (filtros.orgao) {
    resultado = resultado.filter(p => p.orgao === filtros.orgao);
  }




  if (filtros.valorFaixa) {
    if (filtros.valorFaixa === '1M-10M') {
      resultado = resultado.filter(p => p.valorReferencia >= 1_000_000 && p.valorReferencia < 10_000_000);
    } else if (filtros.valorFaixa === '10M-50M') {
      resultado = resultado.filter(p => p.valorReferencia >= 10_000_000 && p.valorReferencia < 50_000_000);
    } else if (filtros.valorFaixa === '50M-500M') {
      resultado = resultado.filter(p => p.valorReferencia >= 50_000_000 && p.valorReferencia < 500_000_000);
    } else if (filtros.valorFaixa === '500M+') {
      resultado = resultado.filter(p => p.valorReferencia >= 500_000_000);
    }
  }


if (filtros.buscaLicitante && filtros.buscaLicitante.trim()) {
  const termo = filtros.buscaLicitante.toLowerCase();
  resultado = resultado.filter(p =>
    p.licitantes.some(l => l.nome && l.nome.toLowerCase().includes(termo))
  );
}

 
  if (filtros.estado) {
    resultado = resultado.filter(p => p.estado === filtros.estado);
  }

if (filtros.dataCadastro) {
  resultado = resultado.filter(p => {

    const [dia, mes, ano] = p.dataCadastro.split('/');
    const dataFormatada = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
    return dataFormatada === filtros.dataCadastro;
  });
}

  return resultado;
});
const valorTotalReferencia = computed(() => {
  return processos.value.reduce((total, p) => total + parseFloat(p.valorReferencia), 0)
})

const valorTotalPropostas = computed(() => {
  return processos.value.reduce((total, p) => total + parseFloat(p.valorProposta), 0)
})

const descontoTotal = computed(() => {
  return valorTotalReferencia.value - valorTotalPropostas.value
})

const percentualDescontoTotal = computed(() => {
  if (valorTotalReferencia.value === 0) return 0
  return ((descontoTotal.value / valorTotalReferencia.value) * 100).toFixed(2)
})




const adicionarProcesso = async () => {
  if (!formularioValido.value) return;

const dadosProcesso = {
  orgao: novoProcesso.orgao,
  estado: novoProcesso.estado,
  numeroProcesso: novoProcesso.numeroProcesso,
  objeto: novoProcesso.objeto,
  resumoObjeto: novoProcesso.resumoObjeto,
  valorReferencia: parseFloat(novoProcesso.valorReferencia),
  licitantes: novoProcesso.licitantes
    .map(l => ({
      nome: l.novoNome && l.nome === '__outro__' ? l.novoNome : l.nome,
      valorProposta: Number(l.valor)
    }))
    .filter(l => l.nome && l.nome !== '__outro__')
};


  try {
    console.log('Valores originais:', {
      valorReferencia: novoProcesso.valorReferencia,
      valorProposta: novoProcesso.valorProposta
    })

 

    console.log('Enviando para o banco:', dadosProcesso);


    const response = await axios.post(`${baseURL}/processos`, dadosProcesso);
    
    if (response.data.success) {
      console.log('Resposta do servidor:', response.data);
      
   
      const novoProcessoCompleto = {
        id: response.data.processo.id,
        orgao: novoProcesso.orgao,
        estado: novoProcesso.estado,
        numeroProcesso: novoProcesso.numeroProcesso,
        objeto: novoProcesso.objeto,
        resumoObjeto: novoProcesso.resumoObjeto,
        valorReferencia: parseFloat(novoProcesso.valorReferencia),
        licitante: novoProcesso.licitante,
        valorProposta: parseFloat(novoProcesso.valorProposta),
        desconto: response.data.processo.desconto,
        percentualDesconto: parseFloat(response.data.processo.percentual_desconto).toFixed(2),
        dataCadastro: new Date(response.data.processo.data_cadastro).toLocaleDateString('pt-BR')
      };

      processos.value.unshift(novoProcessoCompleto);
      
  
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value));
      
  
      limparFormulario();
      
      alert('✅ Processo cadastrado com sucesso no banco de dados!');
    }
  } catch (error) {
    console.error('Erro ao salvar processo:', error);
    
   
    const processo = {
      id: Date.now(),
      ...novoProcesso,
      valorReferencia: parseFloat(novoProcesso.valorReferencia),
      valorProposta: parseFloat(novoProcesso.valorProposta),
      dataCadastro: new Date().toLocaleDateString('pt-BR')
    };

    processo.desconto = processo.valorReferencia - processo.valorProposta;
    processo.percentualDesconto = ((processo.desconto / processo.valorReferencia) * 100).toFixed(2);

    processos.value.unshift(processo);
    localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value));
    
    limparFormulario();
    
    alert('⚠️ Processo salvo apenas localmente. Erro na conexão com o banco de dados.');
  }
};

const limparFormulario = () => {
  Object.keys(novoProcesso).forEach(key => {
    novoProcesso[key] = ''
  })
}



const removerProcesso = async (index) => {
  if (!confirm('Tem certeza que deseja remover este processo?')) return;
  
  const processo = processos.value[index];
  
  try {

    if (processo.id) {
      await axios.delete(`${baseURL}/processos/${processo.id}`);
      console.log('Processo removido do banco de dados');
    }

    processos.value.splice(index, 1);
    localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value));
    alert('✅ Processo removido com sucesso!');
  } catch (error) {
    console.error('Erro ao remover processo do banco:', error);
    processos.value.splice(index, 1);
    localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value));
    alert('⚠️ Processo removido localmente. Erro na conexão com o banco.');
  }
}

const toggleDetalhe = (index) => {
  mostrarDetalhes.value[index] = !mostrarDetalhes.value[index]
}

const formatarMoeda = (valor) => {
  console.log('formatarMoeda recebeu:', valor, typeof valor)
  const resultado = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor)
  console.log('formatarMoeda retornou:', resultado)
  return resultado
}

const formatarInputValor = (campo, evento) => {
  let valor = evento.target.value;
  

  valor = valor.replace(/\D/g, '');
  

  if (!valor) {
    novoProcesso.value[campo] = '';
    evento.target.value = '';
    return;
  }

 
  

  const valorNumerico = parseFloat(valor);
  novoProcesso.value[campo] = valorNumerico;
  

  evento.target.value = valor;
}


const carregarDados = async () => {
  try {

    console.log('Tentando carregar dados do banco...');
    const response = await axios.get(`${baseURL}/processos`);
    
    if (response.data && Array.isArray(response.data)) {
      console.log('Dados carregados do banco:', response.data);
      
     
   processos.value = response.data.map(processo => ({
  id: processo.id,
  orgao: processo.orgao,
  estado: processo.estado,
  numeroProcesso: processo.numero_processo,
  objeto: processo.objeto,
  resumoObjeto: processo.resumo_objeto,
  valorReferencia: processo.valor_referencia ? Number(processo.valor_referencia) : 0,
  
 licitantes: (processo.licitantes
  ? processo.licitantes
  : [{
      nome: processo.licitante || '',
      valorProposta: processo.valor_proposta ? Number(processo.valor_proposta) : 0
    }]
).map(l => ({
  nome: l.nome,
  valor: l.valorProposta !== undefined ? Number(l.valorProposta) : (l.valor ? Number(l.valor) : 0)
})),
  desconto: processo.desconto ? Number(processo.desconto) : 0,
  percentualDesconto: processo.percentual_desconto ? Number(processo.percentual_desconto).toFixed(2) : '0.00',
  dataCadastro: processo.data_cadastro
    ? new Date(processo.data_cadastro).toLocaleDateString('pt-BR')
    : ''
}));
      localStorage.setItem('processos-licitatorios', JSON.stringify(processos.value));
      
      console.log(`✅ ${processos.value.length} processos carregados do banco de dados`);
    }
  } catch (error) {
    console.error('Erro ao carregar dados do banco:', error);
    console.log('Tentando carregar do localStorage...');
    
    
    const dadosSalvos = localStorage.getItem('processos-licitatorios');
    if (dadosSalvos) {
      processos.value = JSON.parse(dadosSalvos);
      console.log(`📦 ${processos.value.length} processos carregados do localStorage`);
    } else {
      console.log('Nenhum dado encontrado');
    }
  }
};


onMounted(() => {
  carregarDados()
})
</script>

<style scoped>
.classificacao-container {
  width: 100%;
  max-width: 100vw;
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

h1 {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 32px;
  font-size: 2.5rem;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}



.formulario-container {
  background: linear-gradient(135deg, #fbfdff 0%, #eef6ff 100%);
  padding: 32px;
  border-radius: 16px;
  margin: 28px 0;
  box-shadow: 0 10px 30px rgba(23, 78, 148, 0.06);
  border: 1px solid rgba(30, 110, 200, 0.06);
  overflow: hidden;
}

.formulario-container h2 {
  margin: 0 0 18px 0;
  font-size: 1.25rem;
  font-weight: 800;
  color: #133b66;
  display: inline-block;
  padding-bottom: 8px;
  border-bottom: 3px solid rgba(25,118,210,0.12);
}


.formulario-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  align-items: start;
}


.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 12px;
  font-weight: 700;
  color: #1d3e63;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}


.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid #e6eef8;
  background: #fff;
  font-size: 14px;
  color: #213547;
  box-shadow: 0 3px 10px rgba(30,110,200,0.03);
  transition: border-color .18s, box-shadow .18s, transform .08s;
  box-sizing: border-box;
}

.form-textarea {
  min-height: 84px;
  resize: vertical;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #1976d2;
  box-shadow: 0 8px 30px rgba(25,118,210,0.08);
  transform: translateY(-1px);
}


.input-hint {
  font-size: 12px;
  color: #607d8b;
  margin-top: 4px;
  font-style: italic;
}


.licitante-row {
  display: grid;
  grid-template-columns: 1.6fr 1.6fr 1fr 48px;
  gap: 10px;
  align-items: center;
  width: 100%;
}

.licitante-nome,
.licitante-valor {
  width: 100%;
}


.licitante-row input[ v-if ],
.licitante-row select[ v-if ] {
  min-width: 0;
}


.btn-adicionar-licitante,
.btn-remover {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: none;
  cursor: pointer;
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 700;
  background: linear-gradient(90deg, #1976d2, #64b5f6);
  color: #ffffff;
  box-shadow: 0 6px 18px rgba(25,118,210,0.08);
  transition: transform .12s, box-shadow .12s;
}
.btn-adicionar-licitante:hover,
.btn-remover:hover {
  transform: translateY(-3px);
}

.formulario-acoes {
  grid-column: 1 / -1;
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 6px;
}

.btn-adicionar,
.btn-limpar {
  padding: 14px 28px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 30px rgba(25,118,210,0.06);
  transition: transform .12s, box-shadow .12s;
}

.btn-adicionar {
  background: linear-gradient(135deg, #1976d2, #26a69a);
  color: #fff;
}
.btn-adicionar:hover:not(:disabled) {
  transform: translateY(-3px) scale(1.02);
}

.btn-limpar {
  background: linear-gradient(135deg, #bdbdbd, #9aa6b2);
  color: #fff;
}
.btn-limpar:hover {
  transform: translateY(-3px);
}


.btn-adicionar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}


.formulario-container .form-input[aria-invalid="true"] {
  border-color: #e74c3c;
  box-shadow: 0 8px 24px rgba(231,76,60,0.06);
}


@media (max-width: 820px) {
  .formulario-grid {
    gap: 14px;
  }
  .licitante-row {
    grid-template-columns: 1fr;
    grid-auto-rows: auto;
  }
  .btn-adicionar-licitante {
    width: 100%;
    margin-top: 8px;
  }
  .formulario-acoes {
    flex-direction: column;
    gap: 10px;
  }
}


.form-input:focus-visible,
.form-select:focus-visible,
.form-textarea:focus-visible {
  outline: 3px solid rgba(25,118,210,0.12);
  outline-offset: 2px;
}


.input-group .input-hint {
  margin-left: 2px;
  font-size: 12px;
  color: #506a80;
}



.processos-lista {
  background: white;
  padding: 32px;
  border-radius: 20px;
  margin: 32px 0;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  border: 1px solid #ecf0f1;
}

.lista-header {
  margin-bottom: 24px;
}

.lista-header h2 {
  color: #2c3e50;
  border-bottom: 3px solid #3498db;
  padding-bottom: 12px;
  margin-bottom: 24px;
  font-size: 1.5rem;
  font-weight: 600;
}

.filtros-container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  align-items: flex-end;
}
.filtro-group {
  display: flex;
  flex-direction: column;
  min-width: 180px;
  flex: 1 1 180px;
}
.filtro-input, .filtro-select {
  padding: 12px 16px;
  border: 2px solid #e0e6ed;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: #fff;
  margin-top: 4px;
}
.filtro-input:focus, .filtro-select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}


.tabela-container {
  width: 100%;
  overflow-x: auto;
  padding: 0;
}
.processos-table {
  min-width: 900px; 
  width: max-content;
  border-collapse: collapse;
  background: white;
}

.processos-table th,
.processos-table td {
  white-space: nowrap; 
  padding: 8px 12px;
  border: 1px solid #ddd;
  text-align: center;
}
.processos-table th {
  font-size: 12px; 
}

.processos-table tr:nth-child(even) {
  background: #f8fafc;
}

.processos-table tr:hover {
  background: #ebf3fd;
  transition: background 0.3s ease;
}

.processos-table tr.economia {
  border-left: 4px solid #27ae60;
}

.processos-table tr.prejuizo {
  border-left: 4px solid #e74c3c;
}

.objeto-content {
  max-width: 300px;
}

.objeto-texto {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.objeto-completo {
  margin-top: 8px;
  font-size: 12px;
  color: #7f8c8d;
  line-height: 1.4;
}

.btn-detalhe {
  background: #3498db;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  margin-top: 4px;
}

.desconto-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
  display: inline-block;
}

.desconto-badge.economia {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
  color: white;
}

.desconto-badge.prejuizo {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
}


.desconto-info {
  text-align: center;
  padding: 8px;
}

.desconto-valor {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}

.desconto-valor.economia {
  color: #27ae60;
}

.desconto-valor.prejuizo {
  color: #e74c3c;
}

.desconto-percentual {
  font-size: 12px;
  font-weight: 600;
  font-style: italic;
}

.desconto-percentual.economia {
  color: #229954;
}

.desconto-percentual.prejuizo {
  color: #c0392b;
}

.desconto-cell {
  min-width: 120px;
}

.btn-editar, .btn-remover {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
  margin: 0 4px;
}
.btn-remover {
  background: #ffffff;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  margin-left: 6px;
  transition: background 0.2s;
}
.btn-adicionar-licitante {
  width: 60%;
  margin: 12px auto 0 auto;
  display: block;
  background: linear-gradient(90deg, #26a69a, #64b5f6);
  color: white;
  border: none;
  padding: 12px 0;
  font-size: 15px;
  font-weight: 700;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(38, 166, 154, 0.10);
  transition: background 0.3s, transform 0.2s;
}
.btn-adicionar-licitante:hover {
  background: linear-gradient(90deg, #1976d2, #26a69a);
  transform: scale(1.04);
}
.btn-editar:hover {
  background: #3498db;
  color: white;
}

.btn-remover:hover {
  background: #e74c3c;
  color: white;
}


.resumo-estatistico {
  background: white;
  padding: 32px;
  border-radius: 20px;
  margin: 32px 0;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  border: 1px solid #ecf0f1;
}

.resumo-estatistico h2 {
  color: #2c3e50;
  border-bottom: 3px solid #3498db;
  padding-bottom: 12px;
  margin-bottom: 24px;
  font-size: 1.5rem;
  font-weight: 600;
}

.estatisticas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}

.estatistica-card {
  padding: 24px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  border: 2px solid #ecf0f1;
  transition: all 0.3s ease;
}

.estatistica-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.15);
}

.estatistica-card.total {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  border-color: #3498db;
}

.estatistica-card.valor {
  background: linear-gradient(135deg, #9b59b6, #8e44ad);
  color: white;
  border-color: #9b59b6;
}

.estatistica-card.economia {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
  color: white;
  border-color: #27ae60;
}

.estatistica-card.prejuizo {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  border-color: #e74c3c;
}

.estatistica-card h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.estatistica-card .numero {
  font-size: 2rem;
  font-weight: 700;
  margin: 8px 0;
}

.estatistica-card .percentual {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 8px 0 0 0;
}


.estado-vazio {
  text-align: center;
  padding: 64px 24px;
  color: #7f8c8d;
}

.vazio-icon {
  font-size: 4rem;
  margin-bottom: 24px;
}

.estado-vazio h3 {
  font-size: 1.5rem;
  margin-bottom: 16px;
}

.estado-vazio p {
  font-size: 1.1rem;
  max-width: 400px;
  margin: 0 auto;
}

@media (max-width: 900px) {
 .tabela-container {
  width: 100%;
  overflow-x: auto;
  padding: 0;
}
  .processos-table {
    display: block;
    width: 100%;
    min-width: 600px;
    overflow-x: auto;
    font-size: 12px;
  }
  .processos-table th,
  .processos-table td {
    padding: 6px 2px;
    font-size: 12px;
    white-space: nowrap;
  }
  .processos-table td ul {
    flex-direction: column;
    align-items: flex-start;
  }
  .objeto-content {
    max-width: 180px;
  }
}
.walter-highlight {
  background: linear-gradient(90deg, #e8fff1 60%, #b6f5c7 100%);
  border-left: 4px solid #27ae60;
  font-weight: bold;
  color: #2c3e50;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100px; 
  display: block;   
  direction: ltr;   
  text-align: left; 
  padding: 0 2px;
  box-sizing: border-box;
}
.processos-table td ul {
  padding: 0;
  margin: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.processos-table td li {
  width: 100%;
  text-align: center;
}
.walter-vencedor {
  background: linear-gradient(90deg, #e8fff1 60%, #b6f5c7 100%) !important;
  border-left: 6px solid #27ae60 !important;
}
.estatistica-card.indeferido {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  border-color: #e74c3c;
}

.filter-select {
  width: 100%;
  padding: 12px;
  border: 2px solid #ecf0f1;
  border-radius: 8px;
  font-size: 14px;
  background: #f8f9fa;
  transition: border-color 0.3s;
}

.filter-select:focus {
  border-color: #3498db;
  outline: none;
}
.valor-input {
  background: linear-gradient(90deg, #e0f7fa 80%, #fff 100%);
  border: 2px solid #26a69a;
  font-weight: 700;
}
.licitante-row {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}
.licitante-nome {
  flex: 2;
}

.licitante-valor {
  flex: 1;
}

.tabela-cats-container {
  margin: 20px;
}

.tabela-wrapper {
  width: 100%;
  overflow-x: auto;  
  -webkit-overflow-scrolling: touch; 
}

.tabela-cats {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px; 
}

.tabela-cats th, 
.tabela-cats td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
  white-space: nowrap;
}

.tabela-cats th {
  background-color: #f4f4f4;
  font-weight: bold;
}


</style>
