(() => {
  const campo = document.querySelector('#jec-incluir-localizador');
  const modulo = campo.closest('.jec-localizadores');
  const coluna = campo.closest('main');
  const barra = coluna.querySelector('.jec-barra');
  const opcoes = document.querySelector('#jec-opcoes-localizadores');
  const retorno = modulo.querySelector('.jec-localizadores__retorno');
  let ativa = null;
  let opcaoParaRepetir = null;

  function normalizar(texto) {
    return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  }

  function fechar() {
    opcoes.hidePopover();
    campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant');
    ativa = null;
  }

  function posicionar() {
    if (!opcoes.matches(':popover-open')) return;

    const caixa = campo.getBoundingClientRect();
    const limite = coluna.getBoundingClientRect();
    const altura = document.documentElement.clientHeight;
    const largura = document.documentElement.clientWidth;
    const margem = 4;
    const acima = caixa.top - 2 * margem;
    const abaixo = altura - caixa.bottom - 2 * margem;
    const inicioVisivel = document.body.dataset.layout === 'hibrido' && getComputedStyle(barra).position === 'sticky'
      ? Math.max(limite.top, barra.getBoundingClientRect().bottom)
      : limite.top;
    if (!caixa.width || caixa.bottom <= Math.max(0, inicioVisivel) || caixa.top >= Math.min(altura, limite.bottom)) {
      fechar();
      return;
    }

    const alturaMaxima = 144;
    const alturaDesejada = Math.min(alturaMaxima, opcoes.scrollHeight + 2);
    const abrirAcima = abaixo < alturaDesejada && acima > abaixo;
    const larguraLista = Math.min(caixa.width, largura - 2 * margem);
    const esquerda = Math.max(margem, Math.min(caixa.left, largura - margem - larguraLista));
    opcoes.style.width = `${larguraLista}px`;
    opcoes.style.left = `${esquerda}px`;
    opcoes.style.maxHeight = `${Math.min(alturaMaxima, abrirAcima ? acima : abaixo)}px`;
    opcoes.style.top = `${abrirAcima ? caixa.top - margem - opcoes.offsetHeight : caixa.bottom + margem}px`;
  }

  function destacar(opcao) {
    ativa?.setAttribute('aria-selected', 'false');
    ativa = opcao;
    ativa.setAttribute('aria-selected', 'true');
    campo.setAttribute('aria-activedescendant', ativa.id);
    ativa.scrollIntoView({ block: 'nearest' });
  }

  function pesquisar() {
    fechar();
    if (operacaoLocalizadores.pendente) return;
    operacaoLocalizadores.informar();
    const consulta = normalizar(campo.value);
    if (!consulta) return;

    const resultados = localizadoresDoProcesso.disponiveis()
      .filter(({ nome }) => normalizar(nome).includes(consulta));
    if (!resultados.length) {
      operacaoLocalizadores.informar('CMP-030', 'Nenhum localizador encontrado.');
      return;
    }

    opcoes.replaceChildren(...resultados.map(({ id, nome }) => {
      const opcao = document.createElement('li');
      opcao.id = `${opcoes.id}-${id}`;
      opcao.dataset.localizador = id;
      opcao.dataset.cmp = 'CMP-026';
      opcao.setAttribute('role', 'option');
      opcao.setAttribute('aria-selected', 'false');
      opcao.textContent = nome;
      return opcao;
    }));
    opcoes.showPopover();
    campo.setAttribute('aria-expanded', 'true');
    posicionar();
    if (opcoes.matches(':popover-open')) destacar(opcoes.firstElementChild);
  }

  async function selecionar(opcao) {
    if (!opcao || operacaoLocalizadores.pendente) return;
    const nome = opcao.textContent;
    opcaoParaRepetir = null;
    fechar();
    operacaoLocalizadores.informar('CMP-029', 'Incluindo localizador…');
    if (!await operacaoLocalizadores.confirmar()) {
      opcaoParaRepetir = opcao;
      operacaoLocalizadores.informar('CMP-028', 'Falha simulada na inclusão. Tente novamente.');
      return;
    }

    localizadoresDoProcesso.inserir(opcao.dataset.localizador);
    campo.value = '';
    operacaoLocalizadores.informar('CMP-033', `“${nome}” incluído.`);
  }

  campo.addEventListener('input', () => {
    opcaoParaRepetir = null;
    pesquisar();
  });
  campo.addEventListener('click', () => {
    if (!ativa && campo.value) pesquisar();
  });
  campo.addEventListener('blur', fechar);
  campo.addEventListener('keydown', (evento) => {
    if (evento.isComposing) return;
    switch (evento.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        evento.preventDefault();
        if (!ativa) pesquisar();
        else destacar((evento.key === 'ArrowDown' ? ativa.nextElementSibling : ativa.previousElementSibling) ?? ativa);
        break;
      }
      case 'Enter':
        evento.preventDefault();
        evento.stopPropagation();
        selecionar(ativa ?? opcaoParaRepetir);
        break;
      case 'Escape':
        if (!ativa && !opcaoParaRepetir && retorno.dataset.cmp !== 'CMP-030') return;
        evento.preventDefault();
        evento.stopPropagation();
        fechar();
        opcaoParaRepetir = null;
        operacaoLocalizadores.informar();
        break;
    }
  });
  opcoes.addEventListener('mousedown', (evento) => {
    if (evento.target.closest('[role="option"]')) evento.preventDefault();
  });
  opcoes.addEventListener('click', (evento) => selecionar(evento.target.closest('[role="option"]')));
  window.addEventListener('resize', posicionar);
  window.addEventListener('scroll', (evento) => {
    if (evento.target !== opcoes) posicionar();
  }, true);
  opcoes.addEventListener('toggle', () => {
    if (!opcoes.matches(':popover-open')) fechar();
  });
  new ResizeObserver(posicionar).observe(coluna);
})();
