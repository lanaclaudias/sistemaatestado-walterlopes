<template>
  <div class="cadastrar-cat-container">
    <h2 class="titulo">CADASTRAR CAT</h2>


    <div class="form-bloco">
      <div class="campo">
        <label for="obra">Nome da Obra</label>
        <input id="obra" v-model="form.nomeObra" placeholder="Nome da Obra" class="input" />
      </div>
       <div class="campo">
        <label for="empresa">Empresa</label>
       <select id="empresa" v-model="form.empresa" @change="verificarOutraEmpresa" class="select">
          <option disabled value="">Selecione a Empresa</option>
      
          <option v-for="e in empresas" :key="e" :value="e">{{ e }}</option>
          <option value="Outra">Outra Empresa...</option>
        </select>
        <input
          v-if="mostrarOutraEmpresa"
          v-model="novaEmpresa"
          placeholder="Digite o nome da nova empresa"
          class="input"
        />
      </div>
      <div class="campo">
        <label for="segmento">Segmento</label>
        <select id="segmento" v-model="form.segmento" class="select">
          <option disabled value="">Selecionar Segmento</option>
          <option>Escolar</option>
          <option>Hoteleiro</option>
          <option>Hospitalar</option>
          <option>Presídio / Case</option>
          <option>Industrial</option>
          <option>Infraestrutura</option>
          <option>Igreja</option>
        </select>
      </div>
      <div class="campo">
        <label for="areaTotal">Área Total (m²)</label>
        <input id="areaTotal" v-model="form.areaTotal" placeholder="Área Total m²" type="number" class="input" />
      </div>
    </div>

      <div class="form-bloco">
      <div class="campo">
        <label for="proprietario">Proprietário</label>
        <!-- agora é input para inserir manualmente -->
        <input id="proprietario" v-model="form.proprietario" placeholder="Nome do Proprietário" class="input" />
      </div>

      <div class="campo">
        <label for="profissao">Profissão</label>
        <!-- agora é input editável para inserir a profissão -->
        <input id="profissao" v-model="form.profissao" placeholder="Profissão" class="input" />
      </div>
    </div>


    <div v-if="form.proprietario" class="form-bloco">
      <label>Funções</label>
      <div class="funcoes-botoes">
        <button
          v-for="func in funcoes"
          :key="func"
          type="button"
          @click="toggleFuncao(func)"
          :class="{ ativo: form.funcoes.includes(func) }"
          class="btn-funcao"
        >
          {{ func }}
        </button>
      </div>
    </div>

    <div class="form-bloco">
      <label>Importar Edital (Excel)</label>
      <div class="upload-container">
        <label class="upload-label">
          <input type="file" @change="importarExcel" accept=".xlsx,.xls" hidden />
          Escolher arquivo
        </label>
        <span class="nome-arquivo">{{ nomeArquivo || 'Nenhum arquivo escolhido' }}</span>
      </div>
    </div>

  
    <div class="form-bloco lista-container">
      <label>Itens</label>
      <div v-for="(item, index) in listaHierarquica" :key="index" class="linha-item">
        <span :style="{ marginLeft: `${item.nivel * 20}px` }">
          <span v-if="item.temFilhos" @click="toggleExpand(item)" class="seta">
            {{ item.expandido ? '▼' : '▶' }}
          </span>
          <strong>{{ item.topicoNome }}</strong> - {{ item.subtopicoNome }} |
          Tipo: {{ item.tipo }} | Qtde: {{ item.tipo }}
        </span>
      </div>
    </div>


    <div class="cadastrar-container">
      <button @click="cadastrar" class="btn-cadastrar">Cadastrar</button>
    </div>
  </div>
</template>

<script>
import * as XLSX from "xlsx";
import axios from 'axios'
export default {
  name: "CadastrarCAT",
  data() {
    return {
      nomeArquivo: "",
        empresas: [], 
      novaEmpresa: "",

      mostrarOutraEmpresa: false,
       nomeArquivo: "",
      listaHierarquica: [],
      itensSelecionados: [],
       registros: [],
          filtro: "",

      proprietarios: [
        { nome: "Michael Kruppa", profissao: "Engenheiro Civil" },
        { nome: "Vinícius Sombra", profissao: "Engenheiro Mecânico" },
        { nome: "Edvar Cordeiro", profissao: "Engenheiro Elétrico" },
        { nome: "José Flávio", profissao: "Engenheiro Civil" },
        { nome: "Michele Gil", profissao: "Engenheira Civil" }
      ],

      funcoes: ["Elaboração", "Coordenação", "Fiscalização", "Supervisão", "Execução"],

      form: {
        nomeObra: "",
        empresa: "",
        segmento: "",
        areaTotal: "",
        proprietario: "",
        profissao: "",
        funcoes: []
      },

      listaHierarquica: [],
      itensSelecionados: []
    };
  },
 computed: {
  listaFiltrada() {
    console.log('Dados em listaHierarquica:', this.listaHierarquica); 
    if (!this.filtro) {
      return this.listaHierarquica; 
    }
    const palavraChave = this.filtro.toLowerCase();
    const filtrados = this.listaHierarquica.filter(item => {
      return (
        (item.topicoNome && item.topicoNome.toLowerCase().includes(palavraChave)) ||
        (item.subtopicoNome && item.subtopicoNome.toLowerCase().includes(palavraChave)) ||
        (item.descricao && item.descricao.toLowerCase().includes(palavraChave))
      );
    });


    const ordenados = filtrados.sort((a, b) => {
      const aMatch =
        (a.topicoNome && a.topicoNome.toLowerCase() === palavraChave) ||
        (a.subtopicoNome && a.subtopicoNome.toLowerCase() === palavraChave) ||
        (a.descricao && a.descricao.toLowerCase() === palavraChave);
      const bMatch =
        (b.topicoNome && b.topicoNome.toLowerCase() === palavraChave) ||
        (b.subtopicoNome && b.subtopicoNome.toLowerCase() === palavraChave) ||
        (b.descricao && b.descricao.toLowerCase() === palavraChave);

      return bMatch - aMatch; 
    });

    console.log('Itens filtrados e ordenados:', ordenados);
    return ordenados;
  }
},
  async mounted() {
   await this.buscarEmpresas()
  await this.buscarRegistros()
 },

  methods: {
   

    buscar() {
    const resultados = this.listaFiltrada;
    console.log('Resultados da busca:', resultados);
    if (resultados.length === 0) {
      console.log('Nenhum item encontrado.');
    }
  },



async buscarEmpresas() {
  try {

    const usuarioJson = localStorage.getItem('usuario')
    if (usuarioJson) {
      try {
        const usuario = JSON.parse(usuarioJson)
        if (usuario && usuario.nome) {
          this.empresas = [usuario.nome]               
          this.form.empresa = this.form.empresa || usuario.nome 
          console.log('[buscarEmpresas] empresa do usuario localStorage =', usuario.nome)
          return
        }
      } catch (e) {
        console.warn('[buscarEmpresas] parse usuario falhou:', e)
      
      }
    }

 
    const token = localStorage.getItem('token')
    const res = await axios.get('http://localhost:3001/api/empresas', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })

    console.log('[buscarEmpresas] res.data =', res.data)

    let rows = []
    if (Array.isArray(res.data)) rows = res.data
    else if (res.data && res.data.success && Array.isArray(res.data.rows)) rows = res.data.rows
    else if (res.data && Array.isArray(res.data.empresas)) rows = res.data.empresas

    this.empresas = rows
      .map(r => {
        if (!r) return null
        if (typeof r === 'string') return r
        return r.nome ?? r.nome_empresa ?? r.razao_social ?? r.admin_email ?? r.cnpj ?? (r.id ? `Empresa ${r.id}` : null)
      })
      .filter(Boolean)

 
    if (this.empresas.length === 1) this.form.empresa = this.empresas[0]

    console.log('[buscarEmpresas] empresas mapeadas =', this.empresas)
  } catch (e) {
    console.warn('Não foi possível carregar empresas:', e && e.message ? e.message : e)
    this.empresas = []
  }
},
       async buscarRegistros() {

      try {
        const token = localStorage.getItem('token')
        const res = await axios.get('http://localhost:3001/api/cadastrar-cat', {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        })

        let rows = []
        if (Array.isArray(res.data)) rows = res.data
        else if (res.data && res.data.success && Array.isArray(res.data.rows)) rows = res.data.rows
        else rows = []
        this.registros = rows
      } catch (e) {
        console.error('Erro ao buscar registros:', e.message)
        this.registros = []
      }
    },
    verificarOutraEmpresa() {
      this.mostrarOutraEmpresa = this.form.empresa === "Outra";
    },
   preencherProfissao() {

      const p = this.proprietarios.find(p => p.nome === this.form.proprietario);
      if (p) this.form.profissao = p.profissao;
    },
    toggleFuncao(func) {
      const idx = this.form.funcoes.indexOf(func);
      if (idx >= 0) {
        this.form.funcoes.splice(idx, 1);
      } else {
        this.form.funcoes.push(func);
      }
    },
       importarExcel(e) {
      const file = e.target.files[0];
      if (!file) return;
      this.nomeArquivo = file.name;

      const reader = new FileReader();
      reader.onload = (evt) => {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        this.listaHierarquica = this.processarHierarquia(json);
      };
      reader.readAsArrayBuffer(file);
    },

  processarHierarquia(linhas) {
  const lista = [];
  let ultimoTopicoPai = null;

  linhas.forEach((linha) => {
    if (!linha[0]) return;

    const codigo = String(linha[0]).trim();
    const descricao = linha[1] || "";
  const tipo = typeof linha[2] === 'string' && linha[2].trim() ? linha[2].trim() : "";
    const quantidade = linha[3] || "0.00"; 
    const nivel = codigo.split(".").length - 1;


    const ehTopico = !codigo.match(/^\d{4,}$/) && nivel < 2;
    const temFilhos = linhas.some((l) => String(l[0]).startsWith(`${codigo}.`));

    if (ehTopico) {
      ultimoTopicoPai = { codigo, descricao };
    }

    lista.push({
      codigo,
      descricao,
      tipo,
      quantidade,
      nivel,
      temFilhos,
      expandido: true,
      topicoPai: temFilhos ? null : ultimoTopicoPai,
       topicoNome: ultimoTopicoPai ? ultimoTopicoPai.descricao : "",
      subtopicoNome: descricao 
    
    });
  });

  return lista;
},
    toggleExpand(item) {
      item.expandido = !item.expandido;
    },
cadastrar: async function() {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Sessão expirada. Faça login novamente.')
      this.$router.push({ name: 'Login' })
      return
    }

    const empresaFinal = this.mostrarOutraEmpresa && this.novaEmpresa ? this.novaEmpresa : this.form.empresa;

    const payload = {
      nome_obra: this.form.nomeObra || '',
      empresa: empresaFinal || '',
      segmento: this.form.segmento || '',
      area_total: this.form.areaTotal || null,
      proprietario: this.form.proprietario || '',
      profissao: this.form.profissao || '',
      funcoes: Array.isArray(this.form.funcoes) ? this.form.funcoes : [],
      itens_selecionados: Array.isArray(this.listaHierarquica) ? this.listaHierarquica.map(item => ({
        topico: item.topicoNome,
        subtopico: item.subtopicoNome,
        descricao: item.descricao,
        tipo: item.tipo,
        quantidade: item.quantidade,
        valor: (parseFloat(item.quantidade) || 0) * 1000
      })) : []
    };

    try {
      const res = await axios.post('http://localhost:3001/api/cadastrar-cat', payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (res.data && res.data.success) {
  
        alert('CAT cadastrada com sucesso!')


        this.buscarRegistros()
          .then(() => {
     
          })
          .catch((err) => {
            console.warn('[Cadastro] falha ao atualizar lista após cadastro:', err)
          
          })


        this.form = {
          nomeObra: "",
          empresa: "",
          segmento: "",
          areaTotal: "",
          proprietario: "",
          profissao: "",
          funcoes: []
        }
        this.novaEmpresa = ""
        this.mostrarOutraEmpresa = false
        this.listaHierarquica = []
        this.nomeArquivo = ""
      } else {
        console.error('Resposta inesperada ao cadastrar CAT:', res.data)
        alert(res.data && res.data.message ? res.data.message : 'Erro ao cadastrar CAT')
      }
    } catch (error) {
      console.error('Erro ao cadastrar CAT:', error.response ? error.response.data : error.message)
      
      alert(msg)
    }
  },
  
}
  }

</script>

<style scoped>
.cadastrar-cat-container {
  font-family: 'Segoe UI', Roboto, Arial, sans-serif;
  padding: 32px;
  background: linear-gradient(135deg, #f4f7fb, #eef1f6);
  border-radius: 16px;
  margin: 20px auto;
  max-width: 1100px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
  animation: fadeIn 0.4s ease-in-out;
}

.titulo {
  color: #1e3d59;
  font-size: 28px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;

  padding-bottom: 10px;
  margin-bottom: 28px;
  text-align: center;
}

.form-bloco {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 22px;
  background: #fff;
  padding: 22px 18px;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(0,0,0,0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.form-bloco:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0,0,0,0.08);
}

.campo {
  display: flex;
  flex-direction: column;
  flex: 1 1 220px;
  min-width: 200px;
}

.campo label {
  font-size: 14px;
  color: #1e3d59;
  margin-bottom: 6px;
  font-weight: 600;
}

.input, .select {
  padding: 10px 12px;
  border: 1px solid #d0d6e0;
  border-radius: 8px;
  font-size: 15px;
  background: #f9fbfd;
  transition: all 0.2s ease;
}
.input:focus, .select:focus {
  outline: none;
  border-color: #007bff;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(0,123,255,0.15);
}

.funcoes-botoes {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 0;
}

.btn-funcao {
  border: 1px solid #007bff;
  background: white;
  color: #007bff;
  padding: 8px 16px;
  border-radius: 30px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.25s ease;
}
.btn-funcao:hover {
  background: #007bff15;
}
.btn-funcao.ativo {
  background: #007bff;
  color: white;
  box-shadow: 0 2px 6px rgba(0,123,255,0.3);
}

.upload-container {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
}

.upload-label {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background 0.25s ease;
}
.upload-label:hover {
background: linear-gradient(135deg, #0b3067, #0c0b47);
}

.nome-arquivo {
  font-size: 14px;
  color: #555;
  font-style: italic;
}

.lista-container {
  border: 1px solid #d0d6e0;
  border-radius: 10px;
  padding: 12px;
  max-height: 320px;
  overflow-y: auto;
  background: #fff;
  margin-bottom: 14px;
  box-shadow: inset 0 2px 6px rgba(0,0,0,0.03);
}

.linha-item {
  padding: 6px 0;
  font-size: 14px;
  color: #2f3e4d;
}

.seta {
  cursor: pointer;
  margin-right: 6px;
  font-weight: bold;
  color: #007bff;
}

.cadastrar-container {
  margin-top: 24px;
  text-align: right;
}

.btn-cadastrar {
background: linear-gradient(135deg, #0b3067, #0c0b47);
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(0,0,0,0.15);
  transition: all 0.3s ease;
}
.btn-cadastrar:hover {
  transform: translateY(-2px);
  background: linear-gradient(135deg, #0b3067, #0c0b47);
  box-shadow: 0 6px 18px rgba(0,0,0,0.2);
}

/* animação de entrada suave */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}


</style>