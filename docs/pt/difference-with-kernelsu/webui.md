---
sidebar: { group: "Diferenças em relação ao KernelSU", order: 9 }
description: Adapte a WebUI de um módulo do KernelSU ao Wear OS com a detecção de relógio do BakaSU e as APIs de configurações de tela e entrada rotativa.
---

# WebUI

O BakaSU amplia a [WebUI de módulos do KernelSU](/kernelsu/module-webui/) com
quatro auxiliares JavaScript para o Wear OS. Você pode usar o mesmo
`webroot/index.html` em um telefone e em um relógio. Escolha o layout com base
em **onde a WebUI é exibida**, e não em onde o módulo está instalado.

## Detectar um relógio local {#detect-watch}

`isRunningInWearOS()` retorna `true` somente quando a WebUI é executada
diretamente em um relógio Wear OS. Retorna `false` em um telefone, inclusive
quando o telefone exibe remotamente a WebUI de um módulo de relógio. Também
retorna `false` se o gerenciador não tiver essa API.

Os auxiliares desta página vêm da [biblioteca JavaScript do
BakaSU](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js). A [biblioteca
`kernelsu` upstream](https://github.com/tiann/KernelSU/blob/main/js/index.d.ts)
não os exporta. Se você usar a biblioteca upstream, poderá verificar diretamente
a ponte JavaScript do gerenciador:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Adaptar-se à tela {#environment}

`getWearOSEnvironmentInfo()` retorna `null` fora de uma WebUI local de relógio
ou se a API não estiver disponível. Caso contrário, retorna um objeto com estes
campos:

| Campo       | Significado                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------- |
| `version`   | Versão do formato dos dados de ambiente, atualmente `1`.                                      |
| `scale`     | Fator de escala atual da página. `1` significa tamanho nativo.                                |
| `round`     | `true` para uma tela redonda. Mantenha os controles importantes longe dos cantos.             |
| `hourCycle` | Formato de hora do relógio: `h12` para relógio de 12 horas ou `h23` para relógio de 24 horas. |

Leia os valores iniciais quando a página for aberta. Quando um valor mudar, o
gerenciador despacha `wear-environment-change` em `window` com o objeto
atualizado em `event.detail`.

O exemplo abaixo usa a ponte diretamente. Diferentemente do auxiliar,
`wearWebUi.getWearOSEnvironmentInfo()` retorna uma string JSON. Faça o parse uma
vez; o evento já contém um objeto.

```javascript
function updateLayout(info) {
  document.documentElement.classList.toggle('round', info.round);
}

const snapshot = window.wearWebUi?.getWearOSEnvironmentInfo?.();
if (snapshot) {
  updateLayout(JSON.parse(snapshot));
  window.addEventListener('wear-environment-change', event => {
    updateLayout(event.detail);
  });
}
```

```css
.round main {
  padding-inline: 15%;
}
```

## Controlar a escala da página {#scaling}

O BakaSU ativa a escala de página por padrão em relógios. Se o seu layout já
cabe no relógio em tamanho nativo, chame `setScaleForWebViewEnable(false)`. Isso
define a escala como `1` e oculta o controle de tamanho da página sem alterar o
zoom do texto. Passe `true` ou omita o argumento **ao usar o auxiliar** para
restaurar a escala.

```javascript
// The native bridge requires an explicit boolean.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Redefinir a entrada rotativa {#rotary}

Depois de fechar um painel rolável, chame `resetRotaryTarget()` para direcionar
a próxima rolagem da coroa ou da luneta até o centro da área de visualização.
Isso redefine o destino da entrada, não a posição de rolagem da página.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Ambos os auxiliares de controle não fazem nada em telefones, em visualizações
remotas do dispositivo complementar ou quando o gerenciador não dispõe da API
correspondente.
