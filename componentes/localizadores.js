const localizadoresDoProcesso = (() => {
  const lista = document.querySelector('.jec-localizadores__lista');
  const modelo = document.querySelector('#jec-modelo-localizador');
  const catalogo = [
    { id: 'prazo', nome: 'Aguardando prazo', ordem: 30, inicial: true },
    { id: 'controle', nome: 'Controle da unidade', fixo: true, ordem: 20, inicial: true },
    { id: 'comprovantes', nome: 'Aguardando conferência dos comprovantes juntados ao processo', ordem: 40, inicial: true },
    {
      id: 'triagem', nome: 'Triagem', fixo: true, ordem: 10, inicial: true,
      memo: 'Memo fictício de Triagem. Conferir documentos antes de encaminhar para análise.',
    },
    {
      id: 'prioridade', nome: 'Prioridade de atendimento', fixo: true, ordem: 15,
      memo: 'Memo fictício de prioridade.',
    },
    { id: 'conferencia-inicial', nome: 'Conferência inicial', ordem: 50 },
    { id: 'conferencia-final', nome: 'Conferência final', ordem: 60 },
    { id: 'analise', nome: 'Análise de documentos', ordem: 70 },
    { id: 'preparacao', nome: 'Preparação de audiência', ordem: 80 },
    { id: 'revisao', nome: 'Revisão da minuta', ordem: 90 },
    { id: 'audiencia', nome: 'Aguardando audiência', ordem: 100 },
    { id: 'pauta', nome: 'Pauta de conciliação', ordem: 110 },
    { id: 'acordo', nome: 'Acompanhamento de acordo', ordem: 120 },
    { id: 'protegido', nome: 'Localizador protegido', ordem: 130, removivel: false },
    { id: 'analise-inicial', nome: 'Análise inicial', ordem: 140 },
  ];
  const porId = new Map(catalogo.map((dado) => [dado.id, dado]));

  function comparar(a, b) {
    return Number(Boolean(b.fixo)) - Number(Boolean(a.fixo)) || a.ordem - b.ordem;
  }

  function existentes() {
    return new Set(Array.from(lista.children, (item) => item.dataset.localizador));
  }

  function podeExcluir(id) {
    const dado = porId.get(id);
    return Boolean(dado && dado.removivel !== false);
  }

  function inserir(id) {
    const dado = porId.get(id);
    if (!dado || existentes().has(id)) return;

    const item = modelo.content.firstElementChild.cloneNode(true);
    item.dataset.localizador = id;
    item.querySelector('.jec-localizadores__nome').textContent = dado.nome;
    const excluir = item.querySelector('.jec-localizadores__excluir');
    excluir.setAttribute('aria-label', `Excluir localizador ${dado.nome}`);
    excluir.disabled = !podeExcluir(id);
    if (excluir.disabled) excluir.title = 'Exclusão indisponível';
    if (!dado.fixo) item.querySelector('.jec-localizadores__fixo').remove();

    const memo = item.querySelector('[popover]');
    const botaoMemo = item.querySelector('[popovertarget]');
    if (dado.memo) {
      memo.id = `jec-memo-${id}`;
      memo.querySelector('span').textContent = dado.memo;
      botaoMemo.setAttribute('popovertarget', memo.id);
      botaoMemo.setAttribute('aria-label', `Consultar memo de ${dado.nome}`);
    } else {
      memo.remove();
      botaoMemo.remove();
    }

    const seguinte = Array.from(lista.children).find((atual) => comparar(dado, porId.get(atual.dataset.localizador)) < 0);
    lista.insertBefore(item, seguinte ?? null);
  }

  for (const dado of catalogo.filter((item) => item.inicial)) inserir(dado.id);

  return {
    tem(id) {
      return existentes().has(id);
    },
    trocar(origem, destino) {
      inserir(destino);
      Array.from(lista.children).find((item) => item.dataset.localizador === origem)?.remove();
    },
    disponiveis() {
      const presentes = existentes();
      return catalogo.filter((dado) => !presentes.has(dado.id));
    },
    inserir,
    podeExcluir,
  };
})();
