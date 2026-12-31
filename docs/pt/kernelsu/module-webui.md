---
sidebar: { parent: /kernelsu/module }
description: Crie uma interface web para um módulo do KernelSU com HTML, CSS e JavaScript, usando o diretório webroot e a API JavaScript exposta pelo gerenciador.
---

# WebUI de módulos

Além de executar scripts de inicialização e modificar arquivos do sistema, os
módulos do KernelSU podem exibir interfaces de usuário e interagir diretamente
com os usuários.

Os módulos podem definir páginas HTML + CSS + JavaScript com qualquer tecnologia
web. O gerenciador do KernelSU exibe essas páginas por meio de WebView e expõe
APIs para interagir com o sistema, como executar comandos de shell.

## Diretório `webroot`

Os arquivos de recursos web devem ser colocados no subdiretório `webroot` do
diretório raiz do módulo, e **DEVE** haver um arquivo chamado `index.html`, que
é a entrada da página do módulo. A estrutura de módulo mais simples que contém
uma interface web é a seguinte:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Ao instalar o módulo, o KernelSU definirá automaticamente as permissões e o
contexto SELinux desse diretório. Se você não sabe o que está fazendo, não
defina as permissões desse diretório por conta própria!

<!-- /warning -->

Se sua página contiver CSS e JavaScript, você também precisará colocá-los neste
diretório.

## API JavaScript

Se for apenas uma página de exibição, ela funcionará como uma página da web
comum. No entanto, o mais importante é que o KernelSU fornece uma série de APIs
do sistema, permitindo a implementação de funções específicas do módulo.

O KernelSU fornece uma biblioteca JavaScript, publicada no
[npm](https://www.npmjs.com/package/kernelsu), que pode ser usada no código
JavaScript das suas páginas web.

Por exemplo, você pode executar um comando de shell para obter uma configuração
específica ou modificar uma propriedade:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

Você também pode colocar a página em tela cheia ou exibir um toast.

[Documentação da API](https://www.npmjs.com/package/kernelsu)

Se você achar que a API existente não atende às suas necessidades ou é
inconveniente de usar, fique à vontade para nos enviar sugestões
[aqui](https://github.com/tiann/KernelSU/issues)!

## Algumas dicas

1. Você pode usar `localStorage` como de costume para armazenar alguns dados,
   mas lembre-se de que eles serão perdidos se o aplicativo gerenciador for
   desinstalado. Se precisar de armazenamento persistente, você terá que salvar
   os dados manualmente em um diretório específico.
2. Para páginas simples, recomendamos usar o [parceljs](https://parceljs.org/)
   para empacotamento. Ele não requer configuração inicial e é extremamente
   fácil de usar. No entanto, se você for um especialista em front-end ou tiver
   suas próprias preferências, fique à vontade para usar a ferramenta de sua
   escolha!
