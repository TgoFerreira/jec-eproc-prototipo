(() => {
  const partes = [
    {
      id: 'helena', polo: 'ativo', nome: 'Helena Exemplo', tipoPessoa: 'fisica',
      documento: '000.000.000-00', idade: 38, acoes: ['dje', 'historico', 'procuracao'],
      representantes: [
        {
          id: 'bruno', nome: 'Bruno Modelo de Albuquerque e Vasconcelos Filho',
          ufOab: 'SP', numeroOab: '123.456-A', acoes: ['historico'],
        },
        { id: 'lucia', nome: 'Lúcia Modelo', ufOab: 'MG', numeroOab: '234.567' },
      ],
    },
    { id: 'mateus', polo: 'ativo', nome: 'Mateus Exemplo de Carvalho e Mendonça Neto', tipoPessoa: 'fisica' },
    {
      id: 'comercio', polo: 'passivo', nome: 'Comércio Demonstração Ltda.', tipoPessoa: 'juridica',
      documento: '00.000.000/0000-00', acoes: ['dje'],
      representantes: [
        { id: 'alex', nome: 'Alex AlbuquerqueEVasconcelosComSobrenomeFicticioExtenso', numeroOab: '345.678-B' },
      ],
    },
    {
      id: 'associacao', polo: 'terceiro', nome: 'Associação Fictícia de Consumidores', tipoPessoa: 'juridica',
      representantes: [{ id: 'rita', nome: 'Rita Modelo' }],
    },
    {
      id: 'nucleo', polo: 'adicional', nome: 'Núcleo Exemplo', tipoPessoa: 'juridica',
      rotuloPolo: 'Polo adicional fictício', acoes: ['procuracao'],
      representantes: [{ id: 'noa', nome: 'Noa Exemplo' }],
    },
    { id: 'instituto', polo: 'adicional', nome: 'Instituto Modelo', tipoPessoa: 'fisica', idade: 19 },
  ];
  const rotulos = {
    ativo: 'Polo ativo',
    passivo: 'Polo passivo',
    terceiro: 'Terceiro interessado',
  };
  const tipos = {
    fisica: { rotulo: 'Pessoa física', icone: 'pessoa', documento: 'CPF' },
    juridica: { rotulo: 'Pessoa jurídica', icone: 'empresa', documento: 'CNPJ' },
  };
  const consultas = {
    historico: {
      rotulo: 'histórico',
      mensagem: (nome, representante) => `Histórico fictício ${representante ? 'do representante' : 'da parte'} ${nome}.`,
    },
    procuracao: { rotulo: 'procuração', mensagem: (nome) => `Procuração fictícia de ${nome}.` },
    dje: { rotulo: 'DJE', mensagem: (nome) => `Registro fictício de DJE de ${nome}.` },
  };

  function criar(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function criarIcone(nome) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const simbolo = document.createElementNS(svg.namespaceURI, 'use');
    simbolo.setAttribute('href', `#jec-icone-${nome}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.append(simbolo);
    return svg;
  }

  function criarConsulta(acao, parte, cartao, representante) {
    const pessoa = representante ?? parte;
    if (!pessoa.acoes?.includes(acao)) return null;
    const { rotulo, mensagem } = consultas[acao];
    const alvo = representante ? `${parte.id}-representante-${representante.id}` : parte.id;
    const painel = criar('p', 'jec-painel-processual__consulta');
    painel.id = `jec-consulta-${acao}-${alvo}`;
    painel.setAttribute('popover', 'auto');
    painel.append(criar('span', null, mensagem(pessoa.nome, representante)));
    cartao.append(painel);

    const botao = criar('button', 'jec-partes__icone-acao');
    botao.type = 'button';
    botao.dataset.cmp = 'CMP-018 CMP-017';
    if (acao === 'historico') botao.classList.add('jec-partes__historico');
    botao.setAttribute('popovertarget', painel.id);
    botao.setAttribute('aria-label', `Consultar ${rotulo} de ${pessoa.nome}`);
    botao.title = `${rotulo[0].toUpperCase()}${rotulo.slice(1)} de ${pessoa.nome}`;
    botao.append(criarIcone(acao));
    return botao;
  }

  function renderizarIdentidade(parte, historico) {
    const tipo = tipos[parte.tipoPessoa];
    const icone = criar('span', 'jec-partes__tipo');
    icone.dataset.cmp = 'CMP-023 CMP-017';
    icone.tabIndex = 0;
    icone.setAttribute('role', 'img');
    icone.setAttribute('aria-label', tipo.rotulo);
    const dica = criar('span', 'jec-partes__tooltip', tipo.rotulo);
    dica.setAttribute('aria-hidden', 'true');
    icone.append(criarIcone(tipo.icone), dica);
    for (const evento of ['pointerenter', 'focus']) {
      icone.addEventListener(evento, () => icone.removeAttribute('data-dica-fechada'));
    }

    const nome = criar('p');
    nome.append(criar('strong', null, parte.nome));
    if (historico) nome.append(' ', historico);

    const identidade = criar('div', 'jec-partes__identidade');
    identidade.append(icone, nome);
    return identidade;
  }

  function renderizarMetadados(parte) {
    const metadados = criar('p', 'jec-partes__metadados');
    if (parte.documento) {
      metadados.append(criar('span', null, `${tipos[parte.tipoPessoa].documento} ${parte.documento}`));
    }
    if (parte.tipoPessoa === 'fisica' && parte.idade != null) {
      metadados.append(criar('span', null, `${parte.idade} ${parte.idade === 1 ? 'ano' : 'anos'}`));
    }
    return metadados;
  }

  function renderizarRepresentantes(parte, cartao) {
    const lista = criar('ul', 'jec-partes__representantes');
    lista.setAttribute('role', 'list');
    lista.setAttribute('aria-label', `Representantes de ${parte.nome}`);
    for (const representante of parte.representantes) {
      const item = criar('li', 'jec-partes__representante');
      item.dataset.cmp = 'CMP-022';
      const nome = criar('p', 'jec-partes__nome-representante');
      nome.append(criar('span', null, representante.nome));
      const historico = criarConsulta('historico', parte, cartao, representante);
      if (historico) nome.append(' ', historico);
      item.append(nome);

      if (representante.numeroOab) {
        const inscricao = [representante.ufOab, representante.numeroOab].filter(Boolean).join(' ');
        const oab = criar('span', 'jec-partes__oab', inscricao);
        oab.title = `OAB ${inscricao}`;
        item.append(oab);
      }
      lista.append(item);
    }
    return lista;
  }

  function renderizarParte(parte) {
    const cartao = criar('li', 'jec-partes__item');
    const linha = criar('div', 'jec-partes__linha-principal');
    const historico = criarConsulta('historico', parte, cartao);
    linha.append(renderizarIdentidade(parte, historico));

    const acoes = criar('div', 'jec-partes__acoes');
    for (const acao of ['procuracao', 'dje']) {
      const botao = criarConsulta(acao, parte, cartao);
      if (botao) acoes.append(botao);
    }
    if (acoes.hasChildNodes()) linha.append(acoes);

    const conteudo = [linha];
    const metadados = renderizarMetadados(parte);
    if (metadados.hasChildNodes()) conteudo.push(metadados);
    if (parte.representantes?.length) conteudo.push(renderizarRepresentantes(parte, cartao));
    cartao.prepend(...conteudo);
    return cartao;
  }

  const container = document.querySelector('.jec-partes__grupos');
  const grupos = new Map();
  for (const parte of partes) {
    if (!grupos.has(parte.polo)) {
      const titulo = criar('h2', 'jec-partes__polo', parte.rotuloPolo ?? rotulos[parte.polo] ?? parte.polo);
      titulo.dataset.cmp = 'CMP-024';
      titulo.id = `jec-polo-${grupos.size + 1}`;

      const lista = criar('ul', 'jec-partes__lista');
      if (parte.polo === 'ativo' || parte.polo === 'passivo') {
        lista.classList.add(`jec-partes__lista--${parte.polo}`);
      }
      lista.setAttribute('role', 'list');
      lista.setAttribute('aria-labelledby', titulo.id);
      container.append(titulo, lista);
      grupos.set(parte.polo, lista);
    }

    grupos.get(parte.polo).append(renderizarParte(parte));
  }
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    for (const icone of container.querySelectorAll('.jec-partes__tipo:is(:hover, :focus-visible)')) {
      icone.setAttribute('data-dica-fechada', '');
    }
  });
})();
