(() => {
  const barra = document.querySelector('.jec-barra');
  const dialogo = document.querySelector('#jec-fluxo-preferencia');
  const formulario = dialogo.querySelector('form');
  const titulo = dialogo.querySelector('h2');
  const instrucao = formulario.querySelector('p');
  const campos = formulario.querySelector('.jec-fluxo-preferencia__campos');
  const enviar = formulario.querySelector('[type="submit"]');
  const eventos = document.querySelector('.jec-eventos tbody');
  let selecao;

  function registrarEvento(descricao) {
    const numero = Number(eventos.rows[0].cells[0].textContent) + 1;
    const linha = eventos.insertRow(0);
    for (const valor of [numero, '27/11/2026 09:00', descricao, '—']) {
      linha.insertCell().textContent = valor;
    }
  }

  const modelosDespacho = {
    'Despacho de expediente padrão': 'Encaminhem-se os autos para a providência de expediente.',
    'Despacho para conferência de documentos': 'Confiram-se os documentos do processo e certifique-se o resultado.',
  };

  const fluxos = {
    'modelo-despacho': {
      confirmar: 'Usar modelo',
      campos: `<label>Modelo
        <select name="modelo" required>
          <option value="">Selecione um modelo</option>
          ${Object.keys(modelosDespacho).map((modelo) => `<option>${modelo}</option>`).join('')}
        </select>
      </label>`,
      executar(dados) {
        const modelo = dados.get('modelo');
        minutasDoProcesso.inserir(modelo, modelosDespacho[modelo]);
        return `Minuta fictícia preparada com o modelo “${modelo}”.`;
      },
    },
    decisao: {
      confirmar: 'Preparar minuta',
      campos: '<label>Texto da minuta<textarea name="texto" rows="4" required></textarea></label>',
      executar(dados) {
        minutasDoProcesso.inserir('Decisão sobre o pedido inicial', dados.get('texto'));
        return 'Minuta fictícia de decisão preparada.';
      },
    },
    conclusao: {
      executar() {
        registrarEvento('Conclusão registrada · simulação');
        return 'Conclusão fictícia registrada.';
      },
    },
    encaminhar: {
      confirmar: 'Confirmar',
      instrucao: 'Encaminhar de Triagem para Análise de documentos e registrar a movimentação?',
      origem: 'triagem',
      destino: 'analise',
      executar() {
        registrarEvento('Encaminhamento para análise · simulação');
        return 'Encaminhamento fictício para análise registrado.';
      },
    },
    'intimar-despacho': {
      confirmar: 'Simular intimação',
      campos: `<label>Destinatário
        <select name="destinatario" required>
          <option value="">Selecione um destinatário</option>
          <option>Parte autora</option>
          <option>Parte ré</option>
        </select>
      </label>
      <label>Prazo em dias<input name="prazo" type="number" min="1" max="365" required></label>`,
      executar(dados) {
        registrarEvento(`Intimação de ${dados.get('destinatario')} em ${dados.get('prazo')} dia(s) · simulação`);
        return 'Intimação fictícia registrada.';
      },
    },
    'intimar-audiencia': {
      confirmar: 'Confirmar intimação',
      instrucao: 'Selecione o modelo e confirme a intimação fictícia.',
      campos: `<label>Modelo
        <select name="modelo" required>
          <option value="">Selecione um modelo</option>
          <option>Audiência de conciliação presencial</option>
          <option>Audiência de conciliação virtual</option>
        </select>
      </label>`,
      executar(dados) {
        registrarEvento(`${dados.get('modelo')} · intimação simulada`);
        return 'Intimação fictícia para audiência registrada.';
      },
    },
    'analise-inicial': {
      confirmar: 'Confirmar',
      instrucao: 'Trocar Triagem por Análise inicial e registrar um evento fictício?',
      origem: 'triagem',
      destino: 'analise-inicial',
      executar() {
        registrarEvento('Preparação de análise inicial · simulação');
        return 'Análise inicial preparada no protótipo.';
      },
    },
    prazo: {
      destino: 'prazo',
      executar() {
        lembretesDoProcesso.inserir('Conferir o prazo processual · simulação');
        return 'Acompanhamento de prazo registrado no protótipo.';
      },
    },
    conferencia: {
      confirmar: 'Preparar conferência',
      campos: '<label>Texto do lembrete<textarea name="lembrete" rows="3" required></textarea></label>',
      destino: 'conferencia-inicial',
      executar(dados) {
        lembretesDoProcesso.inserir(dados.get('lembrete'));
        return 'Conferência de audiência preparada no protótipo.';
      },
    },
  };

  function informar(retorno, componente, texto) {
    retorno.dataset.cmp = componente;
    retorno.classList.toggle('jec-retorno--erro', componente === 'CMP-028');
    retorno.textContent = texto;
  }

  function verificarRestricoes(fluxo) {
    if (!fluxo.origem) return '';
    if (!localizadoresDoProcesso.tem(fluxo.origem)) return 'O localizador Triagem é necessário na origem.';
    if (localizadoresDoProcesso.tem(fluxo.destino)) return 'O localizador de destino já está atribuído.';
    return '';
  }

  async function executar(fluxo, retorno, dados) {
    const restricao = verificarRestricoes(fluxo);
    if (restricao) {
      informar(retorno, 'CMP-028', restricao);
      return;
    }

    if (fluxo.destino) {
      informar(retorno, 'CMP-029', 'Executando operação simulada…');
      if (!await operacaoLocalizadores.confirmar()) {
        informar(retorno, 'CMP-028', 'Falha simulada. Nenhuma alteração foi aplicada.');
        return;
      }
      if (fluxo.origem) localizadoresDoProcesso.trocar(fluxo.origem, fluxo.destino);
      else localizadoresDoProcesso.inserir(fluxo.destino);
    }
    informar(retorno, 'CMP-033', fluxo.executar(dados));
  }

  for (const painel of barra.querySelectorAll('[data-cmp="CMP-003"]')) {
    const retorno = document.createElement('p');
    retorno.className = 'jec-retorno jec-painel-barra__retorno';
    retorno.setAttribute('role', 'status');
    painel.querySelector('h2').after(retorno);
    const acionador = barra.querySelector(`[popovertarget="${painel.id}"]`);

    painel.addEventListener('click', (evento) => {
      const item = evento.target.closest('[data-preferencia]');
      if (!item || selecao || operacaoLocalizadores.pendente) return;
      const fluxo = fluxos[item.dataset.preferencia];
      const restricao = verificarRestricoes(fluxo);
      if (restricao) {
        informar(retorno, 'CMP-028', restricao);
        return;
      }
      if (!fluxo.confirmar) {
        executar(fluxo, retorno);
        return;
      }

      selecao = { fluxo, painel, acionador, retorno, item };
      titulo.textContent = item.querySelector('strong').textContent;
      instrucao.textContent = fluxo.instrucao ?? '';
      instrucao.hidden = !fluxo.instrucao;
      campos.innerHTML = fluxo.campos ?? '';
      enviar.textContent = fluxo.confirmar;
      dialogo.dataset.cmp = fluxo.instrucao ? 'CMP-027' : 'CMP-003';
      dialogo.showModal();
      campos.querySelector('select, textarea')?.focus();
    });
  }

  function fechar() {
    const { painel, acionador, item } = selecao;
    dialogo.close();
    selecao = undefined;
    if (!painel.matches(':popover-open')) painel.showPopover({ source: acionador });
    item.focus();
  }

  function cancelar() {
    const { retorno } = selecao;
    fechar();
    informar(retorno, 'CMP-033', 'Operação cancelada.');
  }

  formulario.querySelector('[type="button"]').addEventListener('click', cancelar);
  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cancelar();
  });
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const { fluxo, retorno } = selecao;
    const dados = new FormData(formulario);
    fechar();
    executar(fluxo, retorno, dados);
  });
  document.querySelector('#jec-layout').addEventListener('change', () => {
    if (dialogo.open) dialogo.close();
    selecao = undefined;
  });
})();
