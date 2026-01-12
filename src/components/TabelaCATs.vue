<template>
  <div class="tabela-cats-container">
    <h3>CAT's Cadastradas</h3>



    <div class="filtros">
      <select v-model="filtros.empresa">
        <option value="">Todas as Empresas</option>
        <option v-for="empresa in empresas" :key="empresa" :value="empresa">
          {{ empresa }}
        </option>
      </select>

      <select v-model="filtros.segmento">
        <option value="">Todos os Segmentos</option>
        <option v-for="segmento in segmentos" :key="segmento" :value="segmento">
          {{ segmento }}
        </option>
      </select>

      <select v-model="filtros.proprietario">
        <option value="">Todos os Proprietários</option>
        <option v-for="proprietario in proprietarios" :key="proprietario" :value="proprietario">
          {{ proprietario }}
        </option>
      </select>

      <select v-model="filtros.profissao">
        <option value="">Todas as Profissões</option>
        <option v-for="profissao in profissoes" :key="profissao" :value="profissao">
          {{ profissao }}
        </option>
      </select>

      <select v-model="filtros.funcoes">
        <option value="">Todas as Funções</option>
        <option v-for="funcao in funcoes" :key="funcao" :value="funcao">
          {{ funcao }}
        </option>
      </select>

      <input
        type="text"
        v-model="filtros.area"
        placeholder="Área (ex: 200)"
      />

         <select v-model="filtros.tipo">
        <option value="">Todos os Tipos</option>
        <option v-for="tipo in tipos" :key="tipo" :value="tipo">
          {{ tipo }}
        </option>
      </select>
      <input
        type="text"
        v-model="filtros.palavraChave"
        placeholder="Palavra-chave"
      />
<select v-model="filtros.palavraChave">
  <option value="">Favoritos</option>
  <option v-for="palavra in palavrasChaveFavoritas" :key="palavra" :value="palavra">
    {{ palavra }}
  </option>
</select>
  <button @click="aplicarFiltros">salvar palavra-chave</button>
<button
    type="button"
    class="btn-limpar-favoritos"
    @click="limparFavoritos"
    :disabled="palavrasChaveFavoritas.length === 0"
    title="Limpar favoritos"
  >
    Limpar Favoritos
  </button>
   

     
        <button @click="limparFiltros" class="btn-limpar-filtros">Limpar Filtros</button>
    </div>


    
    <table class="tabela-cats">
      <thead>
        <tr>
          <th>ATESTADO</th>
          <th>EMPRESA</th>
          <th>SEGMENTO</th>
          <th>ÁREA</th>
          <th>PROPRIETÁRIO</th>
          <th>PROFISSÃO</th>
          <th>FUNÇÕES</th>
          <th>ITENS</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="registrosFiltrados.length === 0">
          <td colspan="8">Nenhum registro encontrado.</td>
        </tr>
        <template v-for="(cat, index) in registrosFiltrados" :key="index">
          <tr>
            <td>{{ cat.nome_obra }}</td>
            <td>{{ cat.empresa }}</td>
            <td>{{ cat.segmento }}</td>
            <td>{{ cat.area_total }}</td>
            <td>{{ cat.proprietario }}</td>
            <td>{{ cat.profissao }}</td>
            <td>{{ Array.isArray(cat.funcoes) ? cat.funcoes.join(', ') : cat.funcoes }}</td>
            <td>
              <button @click="toggleItens(index)" class="toggle-items-btn">
                {{ cat.mostrarItens ? '▼' : '▶' }}
              </button>
            </td>
          </tr>
          <tr v-if="cat.mostrarItens">
            <td colspan="8">
         <div class="itens-container">
<div
  v-for="(item, idx) in cat.itensSelecionados.filter(i =>
    (!filtros.tipo || i.tipo === filtros.tipo) &&
    (!filtros.palavraChave ||
      (
        (i.descricao && i.descricao.toLowerCase().includes(filtros.palavraChave.toLowerCase())) ||
        (i.subtopico && i.subtopico.toLowerCase().includes(filtros.palavraChave.toLowerCase()))
      )
    )
  )"
  :key="idx"
  class="item-linha"
>
        <template v-if="item.tipo !== 'n/a' && parseFloat(item.quantidade) > 0">

      <input type="checkbox" v-model="item.selecionado" @change="onItemToggle(cat, item)" />
       {{ item.descricao }}
       | Tipo: {{ item.tipo }}
       | Qtde: {{ item.quantidade }}
     </template>
    <template v-else>
      <strong>{{ item.subtopico }}</strong> - {{ item.descricao }}
    </template>
  </div>
</div>

            </td>
          </tr>
        </template>
      </tbody>
    </table>
<!-- BLOCO DE INSERÇÃO DE ITENS MANUAIS -->
<div class="insercao-itens">
  <button @click="mostrarInsercao = !mostrarInsercao" class="btn-toggle">
    {{ mostrarInsercao ? "▼ Ocultar Inserção" : "▶ Inserir critério" }}
  </button>

  <div v-if="mostrarInsercao" class="tabela-insercao-wrapper">
    <table class="tabela-insercao">
      <thead>
        <tr>
          <th>Critério</th>
          <th>Tipo</th>
          <th>Quantidade</th>
          <th>Atestado (CAT)</th>
          <th>Total</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
      <tr 
  v-for="(linha, idx) in linhasInsercao" 
  :key="idx" 
  @click="linhaSelecionada = idx"

  :class="{ selecionada: linhaSelecionada === idx, atingido: linha.total >= linha.quantidade && linha.quantidade > 0 }"
>
          <td>
            <input type="text" v-model="linha.criterio" placeholder="Digite o critério" />
          </td>
          <td>
            <select v-model="linha.tipo" @change="recomputeAllRows">
              <option value="">Selecione</option>
              <option v-for="tipo in tipos" :key="tipo" :value="tipo">{{ tipo }}</option>
            </select>
          </td>
          <td>

           <input type="number" v-model.number="linha.quantidade" min="0" @input="recomputeAllRows" />
          </td>
          <td>

            <input 
              type="text" 
           v-model="linha.atestado" 
            placeholder="Clique nos itens da tabela para preencher (preenchimento automático)"
          />
          </td>
          <td>

           {{ linha.total && linha.total > 0 ? (String(linha.total % 1 === 0 ? linha.total : linha.total.toFixed(2)) + ' ' + (linha.tipo || '')) : '-' }}
          </td>
          <td>
            <button @click.stop="adicionarLinha" v-if="idx === linhasInsercao.length - 1">+</button>
            <button @click.stop="removerLinha(idx)" v-if="linhasInsercao.length > 1">🗑</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

  <div class="valor-total" style="display: flex; align-items: center; gap: 16px;">
 
  <button class="btn-comprovante" @click="gerarComprovantePDF">
    Gerar Comprovante
  </button>
</div>
  </div>
</template>

<script>
import jsPDF from "jspdf";
import axios from 'axios'
export default {
  name: "TabelaCATs",
  data() {
    return {
      registros: [],
      filtros: {
        empresa: "",
        segmento: "",
        proprietario: "",
        profissao: "",
        funcoes: "",
        area: "",
        palavraChave: "",
        tipo: "",
       
      },
      empresas: [],
      segmentos: [],
      proprietarios: [],
      profissoes: [],
      funcoes: [],
      tipos: [],
      linhaSelecionada: null,
      palavrasChaveFavoritas: [],
      mostrarInsercao: false,
 linhasInsercao: [
    { criterio: "", tipo: "", quantidade: 0, atestado: "", total: 0, locked: false, atingido: false }
    ],
  linhaSelecionada: 0,
    };
  },
computed: {
    totalQuantidadeSelecionada() {
    const totalPorTipo = {};

    (this.registros || []).forEach((cat) => {
      const itensSelecionados = Array.isArray(cat.itensSelecionados) ? cat.itensSelecionados.filter((item) => item && item.selecionado) : [];

      itensSelecionados.forEach((item) => {
        let quantidade = 0;

        if (item && item.quantidade !== undefined && item.quantidade !== null && item.quantidade !== '') {
          if (typeof item.quantidade === 'string') {
            let quantidadeStr = item.quantidade.toString().trim();

            if (quantidadeStr.includes(',') && quantidadeStr.includes('.')) {
              quantidadeStr = quantidadeStr.replace(/\./g, '').replace(',', '.');
            } else if (quantidadeStr.includes(',') && !quantidadeStr.includes('.')) {
              quantidadeStr = quantidadeStr.replace(',', '.');
            }

            quantidadeStr = quantidadeStr.replace(/[^\d.-]/g, '');
            quantidade = parseFloat(quantidadeStr) || 0;
          } else {
            quantidade = parseFloat(item.quantidade) || 0;
          }
        }

        const tipo = (item && item.tipo) ? item.tipo : "UN";
        if (!totalPorTipo[tipo]) totalPorTipo[tipo] = 0;
        totalPorTipo[tipo] += quantidade;
      });
    });

    return Object.entries(totalPorTipo)
      .filter(([_, total]) => total > 0)
      .map(([tipo, total]) => (total % 1 === 0 ? total.toString() : total.toFixed(2)) + ' ' + tipo)
      .join(', ');
  },
selecionarAtestado(cat) {
  if (this.linhaSelecionada !== null) {
    this.linhasInsercao[this.linhaSelecionada].atestado = cat.nome_obra;
  }
},
registrosFiltrados() {
  const lista = Array.isArray(this.registros) ? this.registros : []
  const filtroEmpresa = (this.filtros.empresa || '').toString().trim().toLowerCase()
  const filtroSegmento = (this.filtros.segmento || '').toString().trim().toLowerCase()
  const filtroProprietario = (this.filtros.proprietario || '').toString().trim().toLowerCase()
  const filtroProfissao = (this.filtros.profissao || '').toString().trim().toLowerCase()
  const filtroFuncao = (this.filtros.funcoes || '').toString().trim().toLowerCase()
  const filtroTipo = (this.filtros.tipo || '').toString().trim().toLowerCase()
  const filtroArea = (this.filtros.area || '').toString().trim()
  const palavra = (this.filtros.palavraChave || '').toString().trim().toLowerCase()

  return lista.filter((cat) => {
    const areaStr = cat && cat.area_total != null ? String(cat.area_total).replace(',', '.') : ''
    const itens = Array.isArray(cat.itensSelecionados) ? cat.itensSelecionados : []


    if (filtroEmpresa && String(cat.empresa || '').toLowerCase() !== filtroEmpresa) return false
    if (filtroSegmento && String(cat.segmento || '').toLowerCase() !== filtroSegmento) return false
    if (filtroProprietario && String(cat.proprietario || '').toLowerCase() !== filtroProprietario) return false
    if (filtroProfissao && String(cat.profissao || '').toLowerCase() !== filtroProfissao) return false

    if (filtroFuncao) {
      const funcoes = Array.isArray(cat.funcoes) ? cat.funcoes.map(f => String(f).toLowerCase()) : []
      if (!funcoes.includes(filtroFuncao)) return false
    }

    if (filtroArea) {
      if (!areaStr.includes(filtroArea.replace(',', '.'))) return false
    }

    if (filtroTipo) {
      if (!itens.some(item => String(item.tipo || '').toLowerCase() === filtroTipo)) return false
    }

    if (palavra) {
      const inNome = String(cat.nome_obra || '').toLowerCase().includes(palavra)
      const inItens = itens.some(i => (String(i.descricao || '') + ' ' + String(i.subtopico || '')).toLowerCase().includes(palavra))
      if (!inNome && !inItens) return false
    }

    return true
  })
},
  },
  methods: {


      debugItens() {
    console.log('=== DEBUG COMPLETO ===');
    this.registros.forEach((cat, catIndex) => {
      console.log(`CAT ${catIndex} - ${cat.nome_obra}:`);
      cat.itensSelecionados.forEach((item, itemIndex) => {
        console.log(`  Item ${itemIndex}:`, {
          descricao: item.descricao,
          quantidade: item.quantidade,
          tipo: typeof item.quantidade,
          selecionado: item.selecionado,
          tipo_item: item.tipo
        });
      });
    });
  },


 parseQuantityValue(v) {
    if (v === null || v === undefined || v === '') return 0
    if (typeof v === 'number') return v
    let s = String(v).trim()
    if (s === '') return 0
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.')
    else if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.')
    s = s.replace(/[^\d.-]/g, '')
    const n = parseFloat(s)
    return isNaN(n) ? 0 : n
  },


  
  adicionarLinha() {
    // marca todas as linhas existentes como salvas / congeladas
    this.linhasInsercao.forEach(r => { r.locked = true })

    // zera seleção de todos os itens nas CATs (limpa checkboxes)
    this.registros.forEach(cat => {
      if (Array.isArray(cat.itensSelecionados)) {
        cat.itensSelecionados.forEach(item => {
          item.selecionado = false
        })
      }
    })

    // cria nova linha desbloqueada (onde próximas seleções irão para)
    this.linhasInsercao.push({ criterio: "", tipo: "", quantidade: 0, atestado: "", total: 0, locked: false, atingido: false })

    // seleciona a nova linha
    this.linhaSelecionada = this.linhasInsercao.length - 1

    // garante recomputo imediato para atualizar totais (ficar zerado)
    this.$nextTick(() => {
      if (this.recomputeAllRows) this.recomputeAllRows()
    })
  },
  removerLinha(idx) {
    this.linhasInsercao.splice(idx, 1);
  },

    limparFavoritos() {
  this.palavrasChaveFavoritas = [];
  localStorage.removeItem('palavrasChaveFavoritas');

  if (this.filtros.palavraChave && !this.palavrasChaveFavoritas.includes(this.filtros.palavraChave)) {
    this.filtros.palavraChave = "";
  }
},
 computeRowAggregation(row) {
    const atestadosSet = new Set()
    let total = 0

    // lista de atestado-nome que a linha está "apontando" — se vazio, será construído a partir dos itens selecionados
    const manualAtestados = String(row.atestado || '').split(',').map(s => s.trim()).filter(Boolean)

    this.registros.forEach(cat => {
      const catName = String(cat.nome_obra || cat.nomeObra || '')
      // verifica se há itens selecionados no cat que satisfaçam o tipo da linha (ou linha.tipo vazio)
      const matchingItems = (cat.itensSelecionados || []).filter(item => {
        if (!item || !item.selecionado) return false
        if (row.tipo && String(row.tipo) !== '' && String(item.tipo) !== String(row.tipo)) return false
        return true
      })

      if (matchingItems.length === 0) return

      // se linha.atestado foi preenchido manualmente e não contém este catName, só adicionar se manualAtestados inclui ou estiver vazio
      if (manualAtestados.length === 0 || manualAtestados.includes(catName)) {
        matchingItems.forEach(item => {
          const q = this.parseQuantityValue(item.quantidade)
          total += q
        })
        atestadosSet.add(catName)
      }
    })
    manualAtestados.forEach(a => { if (a) atestadosSet.add(a) })

    return { total, atestados: Array.from(atestadosSet) }
  },
  recomputeAllRows() {
   this.linhasInsercao.forEach(row => {
     // não recalcula linhas já congeladas/lockadas
     if (row.locked) return
     const agg = this.computeRowAggregation(row)
     row.total = agg.total
     if (!row.atestado || row.atestado.trim() === '') {
       row.atestado = agg.atestados.join(', ')
     } else {
        const existing = row.atestado.split(',').map(s => s.trim()).filter(Boolean)
        const merged = Array.from(new Set([...existing, ...agg.atestados])).filter(Boolean)
        row.atestado = merged.join(', ')
      }
     row.atingido = (row.quantidade > 0 && row.total >= row.quantidade)
   })
 },
 onItemToggle(cat, item) {
 
   this.$nextTick(() => {
     // determina linha alvo: prefira linhaSelecionada se existir e não estiver locked,
      // senão procura a primeira linha desbloqueada
      let targetIndex = null
     if (this.linhaSelecionada !== null && this.linhasInsercao[this.linhaSelecionada] && !this.linhasInsercao[this.linhaSelecionada].locked) {
       targetIndex = this.linhaSelecionada
     } else {
      targetIndex = this.linhasInsercao.findIndex(r => !r.locked)
     }
     // recomputa todas as linhas desbloqueadas
     if (this.recomputeAllRows) this.recomputeAllRows()

    // se há linha alvo, adiciona o nome do atestado apenas nela (se tipo compatível)
    if (targetIndex !== -1 && targetIndex !== null) {
     const row = this.linhasInsercao[targetIndex]
       if (item.selecionado) {
        if (!row.tipo || row.tipo === '' || String(row.tipo) === String(item.tipo)) {
          const name = String(cat.nome_obra || cat.nomeObra || '')
          const atestados = row.atestado ? row.atestado.split(',').map(s=>s.trim()).filter(Boolean) : []
           if (!atestados.includes(name)) {
            atestados.push(name)
            row.atestado = atestados.join(', ')
            }
         }
       } else {
         // se desmarcou, recomputeAllRows já ajustou os totais; opcionalmente podemos limpar atestado se não contribui mais
        // aqui mantemos o nome caso tenha sido digitado manualmente
      }
    }
   })
  },
gerarComprovantePDF() {
  const doc = new jsPDF();
  let y = 20;

  // cabeçalho
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Comprovante de CAT Selecionada(s)", 105, y, { align: "center" });
  y += 15;

  
  // seção de critérios/inserções
  if (this.linhasInsercao && this.linhasInsercao.length) {
    y += 10;
    if (y > 220) { doc.addPage(); y = 20; }
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Critérios Aplicados:", 10, y);
    y += 12;

    // cabeçalho da tabela
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const headers = ["Critério", "Tipo", "Qtd (Meta)", "Atestado(s)", "Total", "Status"];
    const colWidths = [42, 20, 25, 55, 25, 25]; // ajustado para caber melhor
    let xPos = 10;
    
    headers.forEach((header, i) => {
      doc.text(header, xPos, y);
      xPos += colWidths[i];
    });
    y += 8;
    
    // linha separadora
    doc.setDrawColor(200, 200, 200);
    doc.line(10, y - 2, 192, y - 2);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    this.linhasInsercao.forEach(row => {
      if (y > 270) { 
        doc.addPage(); 
        y = 20;
        // reimprime cabeçalho na nova página
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        xPos = 10;
        headers.forEach((header, i) => {
          doc.text(header, xPos, y);
          xPos += colWidths[i];
        });
        y += 8;
        doc.setDrawColor(200, 200, 200);
        doc.line(10, y - 2, 192, y - 2);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
      }
      
      const criterioText = row.criterio || '-';
      const tipoText = row.tipo || '-';
      const qtdAlvo = (row.quantidade != null && row.quantidade !== '') ? String(row.quantidade) : '-';
      const atestadosText = (row.atestado && String(row.atestado).trim() !== '') ? String(row.atestado) : '-';
      const totalText = (row.total != null) ? (row.total % 1 === 0 ? String(row.total) : String(Number(row.total).toFixed(2))) : '0';

      // quebra texto longo em múltiplas linhas
      const criterioLinhas = doc.splitTextToSize(criterioText, colWidths[0] - 2);
      const atestadosLinhas = doc.splitTextToSize(atestadosText, colWidths[3] - 2);
      const maxLinhas = Math.max(criterioLinhas.length, atestadosLinhas.length, 1);

      // escreve as colunas
      xPos = 10;
      
      // critério (pode ter múltiplas linhas)
      criterioLinhas.forEach((linha, idx) => {
        doc.text(linha, xPos, y + (idx * 5));
      });
      xPos += colWidths[0];
      
      // tipo
      doc.text(tipoText, xPos, y);
      xPos += colWidths[1];
      
      // quantidade
      doc.text(qtdAlvo, xPos, y);
      xPos += colWidths[2];
      
      // atestados (pode ter múltiplas linhas)
      atestadosLinhas.forEach((linha, idx) => {
        doc.text(linha, xPos, y + (idx * 5));
      });
      xPos += colWidths[3];
      
      // total
      doc.text(totalText, xPos, y);
      xPos += colWidths[4];

      // status com cor
      if (row.atingido || (row.quantidade > 0 && row.total >= row.quantidade)) {
        doc.setFontSize(8);
        doc.setTextColor(34, 139, 34); // verde
        doc.text("ATINGIDO", xPos, y);
        doc.setTextColor(0, 0, 0); // volta cor normal
        doc.setFontSize(9);
        } else if (row.quantidade > 0) {
  // critério não atingido - mostra em vermelho
  doc.setFontSize(8);
  doc.setTextColor(220, 53, 69); // vermelho
  doc.text("NÃO ATINGIDO", xPos, y);
  doc.setTextColor(0, 0, 0); // volta cor normal
  doc.setFontSize(9);
      } else {
        doc.text("-", xPos, y);
      }

      y += Math.max(8, maxLinhas * 5);
    });
  }

  // observação no final
  y += 15;
  if (y > 260) { doc.addPage(); y = 20; }
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("OBSERVAÇÃO:", 10, y);
  y += 8;
  
  doc.setFontSize(10);

  doc.setFont("helvetica", "italic");
  doc.setTextColor(220, 53, 69);
  const observacao = "Verifique previamente se a soma dos atestados pode ser efetuada";
  const obsLinhas = doc.splitTextToSize(observacao, 190);
  obsLinhas.forEach(linha => {
    doc.text(linha, 10, y);
    y += 6;
  });

  // salvar
  doc.save("comprovante_CAT.pdf");
},
 async buscarRegistros() {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('http://localhost:3001/api/cadastrar-cat', {
      headers: { Authorization: token ? `Bearer ${token}` : '' }
    })
    console.log('[buscarRegistros] status:', res.status, 'data:', res.data)
    const data = res.data
    let rows = []

    if (Array.isArray(data)) {
      rows = data
    } else if (data && data.success && Array.isArray(data.rows)) {
      rows = data.rows
    } else if (res.status === 401 || (data && data.message && data.message.toLowerCase().includes('token'))) {
      alert('Sessão expirada. Faça login novamente.')
      localStorage.removeItem('token')
      this.$router.push({ name: 'Login' })
      return
    } else {
      console.warn('Resposta inesperada ao buscar cadastrar-cat:', data)
      rows = []
    }

    console.log('[buscarRegistros] rows recebidas:', rows)


    const registrosNormalizados = rows.map(r => {
      let rawItens = []
      if (Array.isArray(r.itens_selecionados)) rawItens = r.itens_selecionados
      else if (Array.isArray(r.itensSelecionados)) rawItens = r.itensSelecionados
      else if (typeof r.itens_selecionados === 'string') {
        try { rawItens = JSON.parse(r.itens_selecionados) } catch(e){ rawItens = [] }
      } else if (typeof r.itensSelecionados === 'string') {
        try { rawItens = JSON.parse(r.itensSelecionados) } catch(e){ rawItens = [] }
      }

      const itensNormalizados = (rawItens || []).map(i => {
        const descricao = i.descricao ?? i.description ?? i.name ?? ''
        const tipo = (i.tipo ?? i.type ?? 'n/a') 
        const quantidade = i.quantidade ?? i.qty ?? i.quant ?? ''
        const subtopico = i.subtopico ?? i.subtopic ?? i.section ?? ''
        const selecionado = !!i.selecionado
        return { descricao, tipo, quantidade, subtopico, selecionado, ...i }
      })

      return {
        ...r,
        nome_obra: r.nome_obra ?? r.nomeObra ?? '',
        empresa: r.empresa ?? null,
        segmento: r.segmento ?? '',
        area_total: r.area_total ?? r.areaTotal ?? null,
        proprietario: r.proprietario ?? '',
        profissao: r.profissao ?? '',
        funcoes: Array.isArray(r.funcoes) ? r.funcoes : (r.funcoes ? String(r.funcoes).split(',').map(s=>s.trim()) : []),
        itensSelecionados: itensNormalizados,
        mostrarItens: false
      }
    })


    
    const setUnique = arr => Array.from(new Set(arr.filter(x => x !== null && x !== undefined && x !== ''))).sort()
    this.empresas = setUnique(registrosNormalizados.map(r => r.empresa))
    this.segmentos = setUnique(registrosNormalizados.map(r => r.segmento))
    this.proprietarios = setUnique(registrosNormalizados.map(r => r.proprietario))
    this.profissoes = setUnique(registrosNormalizados.map(r => r.profissao))

    this.funcoes = setUnique(registrosNormalizados.flatMap(r => Array.isArray(r.funcoes) ? r.funcoes : []))

    this.tipos = setUnique(registrosNormalizados.flatMap(r => r.itensSelecionados.map(i => i.tipo)))

    this.registros = registrosNormalizados
    console.log('[buscarRegistros] registros normalizados:', this.registros)
  } catch (err) {
    console.error('Erro ao buscar registros:', err)
    alert('Erro ao buscar registros. Verifique o console.')
    this.registros = []
  }
},
  aplicarFiltros() {
  if (
    this.filtros.palavraChave &&
    !this.palavrasChaveFavoritas.includes(this.filtros.palavraChave)
  ) {
    this.palavrasChaveFavoritas.push(this.filtros.palavraChave);
     localStorage.setItem(
      'palavrasChaveFavoritas',
      JSON.stringify(this.palavrasChaveFavoritas)
    );
  }

},
     limparFiltros() {
    this.filtros = {
      empresa: "",
      segmento: "",
      proprietario: "",
      profissao: "",
      funcoes: "",
      area: "",
      palavraChave: "",
      tipo: "",
    };
  },
    toggleItens(index) {
      this.registros[index].mostrarItens = !this.registros[index].mostrarItens;
    },
  },
  mounted() {
    this.buscarRegistros();
    const favs = localStorage.getItem('palavrasChaveFavoritas');
  if (favs) {
    this.palavrasChaveFavoritas = JSON.parse(favs);
  }
  },
};
</script>

<style scoped>
.tabela-cats-container {
  padding: 32px 20px;
  font-family: 'Segoe UI', Arial, sans-serif;
  background: linear-gradient(135deg, #f7faff 0%, #f4f8fb 100%);
  border-radius: 20px;
  box-shadow: 0 6px 28px rgba(44, 62, 80, 0.1);
  overflow-x: auto;
}

.tabela-cats-container h3 {
  font-size: 24px;
  font-weight: 700;
  color: #2e4760;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #d6e0f5;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 28px;
  padding: 18px 22px;
  background: #ffffff;
  border: 1.5px solid #d6e0f5;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(52, 152, 219, 0.05);
  align-items: flex-end;
}

.filtros select,
.filtros input {
  padding: 12px 16px;
  border: 2px solid #d6e0f5;
  border-radius: 10px;
  font-size: 15px;
  background: #fff;
  transition: all 0.3s ease;
  min-width: 180px;
}

.filtros select:focus,
.filtros input:focus {
  border-color: #2e4760;
  outline: none;
  box-shadow: 0 0 0 4px rgba(25, 118, 210, 0.12);
  background: #f0f7ff;
}

.filtros button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
 background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.filtros button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(25, 118, 210, 0.15);
}

.btn-limpar-filtros {
  background: linear-gradient(90deg, #e74c3c, #ff7675);
}

.btn-limpar-filtros:hover {
  background: linear-gradient(90deg, #c0392b, #e74c3c);
}

/* ===== TABELA ===== */
.tabela-cats {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  margin-top: 20px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 3px 14px rgba(44, 62, 80, 0.08);
}

.tabela-cats th {
  background: #f0f4fb;
  color: #2e4760;
  font-size: 15px;
  font-weight: 700;
  padding: 14px;
  border-bottom: 2px solid #cfd9e8;
  position: sticky;
  top: 0;
  z-index: 2;
}

.tabela-cats td {
  padding: 14px;
  border-bottom: 1px solid #e6ecf5;
  font-size: 14px;
  color: #2e4760;
}

.tabela-cats tbody tr:nth-child(even) {
  background: #fafbfd;
}

.tabela-cats tbody tr:hover {
  background: #eef4fb;
  transition: background 0.3s ease;
}

/* ===== ITENS ===== */
.itens-container {
  margin-top: 12px;
  display: grid;
  gap: 12px;
}

.item-linha {
  background: #ffffff;
  border: 1px solid #d6e0f5;
  border-radius: 10px;
  padding: 12px 14px;
  box-shadow: 0 2px 6px rgba(44, 62, 80, 0.06);
  font-size: 14px;
  transition: all 0.25s ease;
}

.item-linha:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(44, 62, 80, 0.08);
}

/* ===== TOTAL ===== */
.valor-total {
  margin-top: 26px;
  font-size: 18px;
  font-weight: 600;
  color: #2e4760;
  display: flex;
  align-items: center;
  gap: 16px;
    justify-content: center;
    width: 100%;
}

.valor-total strong {
  background: #2e4760;
  color: #fff;
  padding: 8px 14px;
  border-radius: 8px;
}

.btn-comprovante {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  border-radius: 10px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  transition: all 0.25s ease;
    border: none;
}

.btn-comprovante:hover {
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  transform: scale(1.05);
}

.itens-container {
  margin-top: 12px;
  display: grid;
  gap: 12px;
  max-height: 300px;   
  overflow-y: auto;  
  padding-right: 6px; 
}


.itens-container::-webkit-scrollbar {
  width: 8px;
}

.itens-container::-webkit-scrollbar-thumb {
  background: #cfd9e8;
  border-radius: 6px;
}

.itens-container::-webkit-scrollbar-thumb:hover {
  background: #aab8d8;
}

.itens-container::-webkit-scrollbar-track {
  background: transparent;
}
.insercao-itens {
  margin-top: 30px;
  background: #fff;
  border: 1.5px solid #d6e0f5;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(44,62,80,0.08);
}

.btn-toggle {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 12px;
}

.tabela-insercao {
  width: 100%;
  border-collapse: collapse;
}

.tabela-insercao th, .tabela-insercao td {
  border: 1px solid #ffffff;
  padding: 10px;
  font-size: 14px;
  text-align: center;
}

.tabela-insercao th {
  background: #37495d;
  font-weight: 700;
  color: #ffffff;
}
input,
select {

  padding: 10px 12px;
  margin: 6px 0;
  font-size: 14px;
  border: 1px solid #d1d5db; /* cinza claro */
  border-radius: 8px;
  outline: none;
  background-color: #f9fafb; /* cinza bem claro */
  transition: all 0.2s ease-in-out;
}

/* Foco */
input:focus,
select:focus {
  border-color: #3b82f6; /* azul */
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25);
  background-color: #ffffff;
}

/* Placeholder */
input::placeholder {
  color: #9ca3af;
  font-size: 13px;
}

/* Select estilizado */
select {
  appearance: none; /* remove estilo padrão */
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg fill='gray' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E<path d='M5.25 7.5L10 12.25L14.75 7.5H5.25Z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 14px;
  cursor: pointer;
}

/* Hover */
input:hover,
select:hover {
  border-color: #9ca3af;
}

/* Label bonitinha */
label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  display: block;
  margin-bottom: 4px;
}

/* Layout em grid pros filtros */
.filtros-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.selecionada {
  background-color: #e0f2fe !important;
}
.selecionada { background-color: #e8f2ff; }
.atingido { background-color: #e6fbeb !important; border-left: 4px solid #27ae60; }
/* Botão da seta para expandir/colapsar itens */
.toggle-items-btn {
  background: linear-gradient(135deg, #ffffff, #ffffff);
  border: 0.2px solid  #070707;
  border-radius: 8px;
  padding: 8px 12px;
  color: rgb(0, 0, 0);
  font-size: 14px;
  font-weight: 00;
  cursor: pointer;
  transition: all 0.3s ease;
 
  min-width: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-items-btn:hover {
  background: linear-gradient(135deg, #accade, #fdfeff);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.toggle-items-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(52, 152, 219, 0.2);
}

/* Animação suave para a rotação da seta */
.toggle-items-btn {
  position: relative;
  overflow: hidden;
}

.toggle-items-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.toggle-items-btn:hover::before {
  left: 100%;
}
</style>
