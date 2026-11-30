(() => {
  const formulario = document.querySelector('#jec-aparencia');
  const superficies = [
    {
      cor: formulario.querySelector('#jec-cor-capa'),
      opacidade: formulario.querySelector('#jec-opacidade-cabecalho'),
      propriedades: ['--jec-cor-capa', '--jec-opacidade-branco-cabecalho', '--jec-cor-texto-cabecalho'],
    },
    {
      cor: formulario.querySelector('#jec-cor-lateral'),
      opacidade: formulario.querySelector('#jec-opacidade-lateral'),
      propriedades: ['--jec-cor-lateral', '--jec-opacidade-branco-lateral', '--jec-cor-texto-lateral'],
    },
  ];
  const estilo = document.body.style;

  function corDoTexto(cor, opacidade) {
    const luminancia = [0.2126, 0.7152, 0.0722].reduce((total, peso, indice) => {
      const inicio = 1 + indice * 2;
      const canal = parseInt(cor.slice(inicio, inicio + 2), 16) / 255;
      const composto = canal * (1 - opacidade) + opacidade;
      const linear = composto <= 0.04045
        ? composto / 12.92
        : ((composto + 0.055) / 1.055) ** 2.4;
      return total + peso * linear;
    }, 0);
    return (luminancia + 0.05) / 0.05 >= 1.05 / (luminancia + 0.05) ? '#000' : '#fff';
  }

  function atualizarControle(controle) {
    const valor = controle.type === 'range' ? `${controle.value}%` : controle.value.toUpperCase();
    formulario.querySelector(`output[for="${controle.id}"]`).value = valor;
    if (controle.type === 'range') controle.setAttribute('aria-valuetext', valor);
  }

  formulario.addEventListener('input', ({ target }) => {
    const superficie = superficies.find(({ cor, opacidade }) => target === cor || target === opacidade);
    if (!superficie) return;

    const { cor, opacidade, propriedades } = superficie;
    estilo.setProperty(propriedades[0], cor.value);
    estilo.setProperty(propriedades[1], `${opacidade.value}%`);
    estilo.setProperty(propriedades[2], corDoTexto(cor.value, opacidade.valueAsNumber / 100));
    atualizarControle(target);
  });

  formulario.addEventListener('reset', () => {
    for (const { opacidade, propriedades } of superficies) {
      for (const propriedade of propriedades) estilo.removeProperty(propriedade);
      opacidade.setAttribute('aria-valuetext', `${opacidade.defaultValue}%`);
    }
  });
})();
