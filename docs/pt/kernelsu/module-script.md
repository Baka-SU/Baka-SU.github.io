---
sidebar: { parent: /kernelsu/module }
description: Scripts de execução única são arquivos ZIP no estilo de módulo que o gerenciador do KernelSU executa uma vez em um shell root em vez de instalar. Abrange o layout do pacote, params.json e publicação.
---

# Scripts de execução única

Um script de execução única é um ZIP que o gerenciador do KernelSU **executa uma
vez** em vez de instalar. Ele é empacotado como um módulo, mas nada permanece no
dispositivo: o gerenciador extrai o ZIP para um diretório privado, solicita os
parâmetros declarados, mostra o código-fonte de `action.sh` e o executa em um
shell root. Use-o para tarefas como desbloquear uma configuração oculta ou
exportar um log; qualquer coisa que precise ser executada na inicialização ou
modificar as partições do sistema deve ser um [módulo](/kernelsu/module).

## Layout do pacote

```txt
<id>-<version>.zip
├── module.prop      # the usual module.prop fields + oneshot=true
├── action.sh        # required: the script the manager runs
├── params.json      # optional: parameters asked before running
├── customize.sh     # optional: only used if the ZIP is installed as a module
└── other files      # data the script reads via $MODPATH
```

`module.prop` usa os mesmos campos de um [módulo](/kernelsu/module#module-prop)
e adiciona `oneshot`:

```txt
id=example_script
name=Example Script
version=v1
versionCode=1
author=Alice
description=Does a thing once
oneshot=true
```

`oneshot` é lido como `metamodule`: o valor, ignorando espaços em branco ao
redor, é `1` ou `true` (sem diferenciar maiúsculas de minúsculas). Qualquer
outro valor, ou a ausência de uma linha `oneshot`, significa um módulo comum.

Não inclua arquivos exclusivos de módulo, como `post-fs-data.sh`, `service.sh`,
`system.prop`, `sepolicy.rule` ou um diretório `system/`: eles nunca são usados
por uma execução única. Um script de execução única não pode ser um metamódulo.

## Executando um script

Há duas maneiras de executar um script de execução única:

- **No repositório de módulos**: entradas do registro [KernelSU
  Modules](https://modules.kernelsu.org) com `kind: script` mostram um selo
  "Script" e um botão **Executar** em vez de **Instalar**. O download é
  verificado em relação ao tamanho e ao SHA-256 do registro, e `module.prop`
  deve conter o `id` registrado.
- **A partir de um ZIP local**: se você escolher um único ZIP do armazenamento
  (ou abrir um de outro aplicativo) e o `module.prop` dele tiver `oneshot=true`,
  a página de execução será aberta em vez do instalador. A página também oferece
  **Instalar como módulo mesmo assim**.

Antes de executar, o gerenciador verifica se `module.prop` declara `oneshot` com
um `id` válido e se `action.sh` existe na raiz do ZIP, e então extrai o ZIP.
Caminhos absolutos, `..`, links simbólicos e arquivos especiais são rejeitados,
e o conteúdo extraído é limitado a 64 MiB e 4096 entradas.

A página de execução mostra o formulário de parâmetros, o código-fonte de
`action.sh` e a última execução neste dispositivo. Após uma confirmação, o
gerenciador executa o script em um novo shell root no namespace de montagem
global, como o botão Ação de um módulo:

```sh
cd <dir> && <env> /data/adb/ksu/bin/busybox sh ./action.sh </dev/null
```

A saída é exibida como a saída da Ação e pode ser salva. O diretório extraído é
removido depois. O gerenciador lembra apenas da última execução (versão e código
de saída); não há estado instalado nem verificação de atualizações.

### Variáveis de ambiente

| Variável                                         | Valor                                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------------- |
| `ASH_STANDALONE`                                 | `1`                                                                           |
| `KSU`                                            | `true`                                                                        |
| `KSU_VER`, `KSU_VER_CODE`, `KSU_KERNEL_VER_CODE` | Versões do KernelSU, como para módulos                                        |
| `KSU_LATE_LOAD`                                  | `1` somente no [modo de carregamento tardio](/kernelsu/module#late-load-mode) |
| `KSU_MODULE`                                     | o ID do script                                                                |
| `KSU_ONESHOT`                                    | `1`, para diferenciar uma execução única do botão Ação de um módulo instalado |
| `MODPATH`                                        | o diretório de extração; leia seus arquivos de dados a partir daqui           |
| `PATH`                                           | `$PATH:/data/adb/ksu/bin`                                                     |
| `KSU_PARAM_<KEY>`                                | um por parâmetro, consulte [`params.json`](#params-json)                      |

A entrada padrão é `/dev/null`, então o script não pode ler entrada
interativamente; declare parâmetros em vez disso.

### Códigos de saída

| Código de saída      | Significado                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `0`                  | Sucesso.                                                                     |
| `2`                  | Não aplicável a este dispositivo; exibido como um aviso, não como uma falha. |
| qualquer outro valor | Falha.                                                                       |

## `params.json` {#params-json}

`params.json` é opcional. Ele fica na raiz do ZIP, é JSON UTF-8 e tem no máximo
64 KiB. O gerenciador cria um formulário a partir dele e passa cada valor para
`action.sh` como `KSU_PARAM_<KEY>`.

```json
{
  "schemaVersion": 1,
  "params": [
    {
      "key": "ENABLE_FASTBOOT",
      "type": "bool",
      "label": "Also enable fastboot",
      "description": "Optional longer help text",
      "default": true
    },
    { "key": "MODE", "type": "enum", "label": "Mode", "default": "a",
      "options": [ { "value": "a", "label": "A" }, { "value": "b" } ] },
    { "key": "NAME", "type": "string", "label": "Name", "default": "", "maxLength": 64,
      "required": false },
    { "key": "COUNT", "type": "int", "label": "Count", "default": 1, "min": 0, "max": 10 }
  ]
}
```

| Campo           | Regra                                                                                |
| --------------- | ------------------------------------------------------------------------------------ |
| `schemaVersion` | Deve ser `1`.                                                                        |
| `params`        | Até 16 parâmetros.                                                                   |
| `key`           | `^[A-Z][A-Z0-9_]{0,31}$`, exclusivo. O valor chega ao script como `KSU_PARAM_<key>`. |
| `type`          | `bool`, `enum`, `string` ou `int`.                                                   |
| `label`         | Obrigatório, 1–200 caracteres. Os rótulos são exibidos como escritos (idioma único). |
| `description`   | Opcional, mesmas regras de `label`.                                                  |

Por tipo:

| Tipo     | Campos                                                                                                                                                                                             | Passado como     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `bool`   | `default`: `true` / `false` (padrão `false`).                                                                                                                                                      | `true` / `false` |
| `enum`   | `options`: 1–32 entradas `{value, label?}`; `value` corresponde a `^[A-Za-z0-9._-]{1,64}$` e é exclusivo. `default` deve ser um dos valores (padrão: a primeira opção).                            | o valor da opção |
| `string` | `default` (padrão `""`), `maxLength` 1–1024 (padrão 256), `required` (padrão `false`; um valor vazio é permitido a menos que seja obrigatório). Valores não podem conter NUL nem quebras de linha. | como digitado    |
| `int`    | `min` / `max` opcionais e `default` (padrão `min`, ou `0` sem `min`); inteiros de 32 bits com sinal.                                                                                               | decimal          |

O `default` de cada parâmetro deve satisfazer suas próprias restrições. Se
`params.json` for inválido, o gerenciador se recusa a executar o script.

<!-- warning -->

Não há verificação de formato para valores `string`. Todo valor é passado entre
aspas simples, então nunca é expandido pelo shell que inicia `action.sh`, mas
`action.sh` ainda deve validá-lo e citá-lo ao usá-lo.

<!-- /warning -->

## Exemplo

```sh
#!/system/bin/sh
# action.sh
MODPATH=${MODPATH:-${0%/*}}

if [ "$(getprop ro.miui.ui.version.name)" = "" ]; then
  echo "Not a MIUI device"
  exit 2
fi

echo "Mode: ${KSU_PARAM_MODE:-a}"
if [ "$KSU_PARAM_ENABLE_FASTBOOT" = "true" ]; then
  sh "$MODPATH/fastboot.sh" || exit 1
fi
echo "Done"
```

## Compatibilidade com gerenciadores mais antigos

Gerenciadores sem suporte a execução única instalam o ZIP como um módulo comum
cujo botão Ação executa `action.sh`. Mantenha `action.sh` funcionando também
nesse caso: ali, `KSU_ONESHOT`, `MODPATH` e `KSU_PARAM_*` não são definidos e o
diretório de trabalho é o diretório do módulo. Use os padrões como fallback,
como no exemplo acima:

```sh
MODPATH=${MODPATH:-${0%/*}}
MODE=${KSU_PARAM_MODE:-a}
```

## Publicação

Para publicar um script de execução única no [KernelSU
Modules](https://modules.kernelsu.org), defina `kind: script` no `module.yaml`.
Consulte [Entradas de
script](https://github.com/KernelSU-Modules/tools/blob/main/docs/developers/module-yaml.md#script-entries-kind-script)
para as regras do registro.
