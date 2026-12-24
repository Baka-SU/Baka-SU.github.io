---
sidebar: { group: KernelSU, order: 5, collapsed: true }
description: Guide to developing KernelSU modules, including module layout, module.prop, the customize.sh installer, boot scripts, soft reboot, and late-load mode.
---

# Guias de módulo

O KernelSU fornece um mecanismo de módulo que consegue modificar o diretório do
sistema enquanto mantém a integridade da partição do sistema. Esse mecanismo é
conhecido como "sem sistema".

O mecanismo de módulos do KernelSU é quase o mesmo do Magisk. Se você já está
familiarizado com o desenvolvimento de módulos Magisk, o desenvolvimento de
módulos KernelSU é muito semelhante. Você pode pular a introdução dos módulos
abaixo e só precisa ler [Diferenças com
Magisk](/kernelsu/difference-with-magisk).

<!-- warning title -->

METAMODULE NECESSÁRIO APENAS PARA MODIFICAÇÃO DE ARQUIVOS DO SISTEMA

KernelSU usa uma arquitetura [metamodule](/kernelsu/metamodule) para montar o
diretório `system`. **Somente se seu módulo precisar modificar arquivos
`/system`** (via diretório `system`), você precisa instalar um metamodule (como
[meta-overlayfs](https://github.com/tiann/KernelSU/releases)). Outros recursos
de módulos como scripts, regras sepolicy e system.prop funcionam sem um
metamodule.

<!-- /warning -->

## WebUI

Os módulos do KernelSU suportam a exibição de interfaces e a interação com os
usuários. Para mais detalhes, consulte a [documentação do
WebUI](/kernelsu/module-webui).

## Configuração de Módulo

O KernelSU fornece um sistema de configuração integrado que permite que os
módulos armazenem configurações de chave-valor persistentes ou temporárias. Para
mais detalhes, consulte a [documentação de Configuração de
Módulo](/kernelsu/module-config).

## Scripts de execução única

Um ZIP de módulo também pode ser um script de execução única, que o gerenciador
do KernelSU executa uma vez em vez de instalar. Para mais detalhes, consulte a
[documentação de Scripts de Execução Única](/kernelsu/module-script).

## BusyBox

O KernelSU vem com um recurso binário BusyBox completo (incluindo suporte
completo ao SELinux). O executável está localizado em
`/data/adb/ksu/bin/busybox`. O BusyBox do KernelSU suporta "ASH Standalone Shell
Mode" alternável em tempo de execução. O que este Modo Autônomo significa é que
ao executar no shell `ash` do BusyBox, cada comando usará diretamente o
miniaplicativo dentro do BusyBox, independentemente do que estiver definido em
`PATH`. Por exemplo, comandos como `ls`, `rm`, `chmod` **NÃO** usarão o que está
em `PATH` (no caso do Android, por padrão será `/system/bin/ls`,
`/system/bin/rm` e `/system/bin/chmod` respectivamente), mas em vez disso
chamará diretamente os miniaplicativos internos do BusyBox. Isso garante que os
scripts sempre sejam executados em um ambiente previsível e sempre tenham o
conjunto completo de comandos, independentemente da versão do Android em que
estão sendo executados. Para forçar um comando a **NÃO** usar o BusyBox, você
deve chamar o executável com caminhos completos.

Cada script shell executado no contexto do KernelSU será executado no shell
`ash` do BusyBox com o Modo Autônomo ativado. Para o que é relevante para
desenvolvedores terceirizados, isso inclui todos os scripts de inicialização e
scripts de instalação de módulos.

Para aqueles que desejam usar o recurso Modo Autônomo fora do KernelSU, existem
2 maneiras de ativá-los:

1. Definir a variável de ambiente `ASH_STANDALONE` como `1`.<br>Exemplo:
   `ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh <script>`
2. Alternar com opções de linha de
   comando:<br>`/data/adb/ksu/bin/busybox sh -o standalone <script>`

Para garantir que todos os shells `sh` subsequentes executados também sejam
executados no Modo Autônomo, a opção 1 é o método preferido (e é isso que o
KernelSU e o gerenciador do KernelSU usam internamente), pois as variáveis ​​de
ambiente são herdadas para os subprocesso.

<!-- tip title -->

DIFERENÇAS COM MAGISK

O BusyBox do KernelSU agora está usando o arquivo
binário compilado diretamente do projeto Magisk. **Obrigado ao Magisk!**
Portanto, você não precisa se preocupar com problemas de compatibilidade entre
scripts BusyBox no Magisk e KernelSU porque eles são exatamente iguais!

<!-- /tip -->

## Módulos KernelSU

Um módulo KernelSU é uma pasta colocada em `/data/adb/modules` com a estrutura
abaixo:

```txt
/data/adb/modules
├── .
├── .
|
├── $MODID                  <--- A pasta é nomeada com o ID do módulo
│   │
│   │      *** Identidade do módulo ***
│   │
│   ├── module.prop         <--- Este arquivo armazena os metadados do módulo
│   │
│   │      *** Conteúdo principal ***
│   │
│   ├── system              <--- Esta pasta será montada se skip_mount não existir
│   │   ├── ...
│   │   ├── ...
│   │   └── ...
│   │
│   │      *** Sinalizadores de status ***
│   │
│   ├── skip_mount          <--- Se existir, o KernelSU não montará sua pasta de sistema
│   ├── disable             <--- Se existir, o módulo será desativado
│   ├── remove              <--- Se existir, o módulo será removido na próxima reinicialização
│   │
│   │      *** Arquivos opcionais ***
│   │
│   ├── post-fs-data.sh     <--- Este script será executado em post-fs-data
│   ├── post-mount.sh       <--- Este script será executado em post-mount
│   ├── service.sh          <--- Este script será executado no serviço late_start
│   ├── boot-completed.sh   <--- Este script será executado na inicialização concluída
|   ├── uninstall.sh        <--- Este script será executado quando o KernelSU remover seu módulo
|   ├── action.sh           <--- Este script será executado quando o usuário clicar no botão Ação no KernelSU
│   ├── system.prop         <--- As propriedades neste arquivo serão carregadas como propriedades do sistema por resetprop
│   ├── sepolicy.rule       <--- Regras adicionais do sepolicy personalizadas
│   ├── initrc/             <--- Arquivos .rc neste diretório serão injetados no init.rc no boot
│   │   ├── myservice.rc
│   │   └── ...
│   │
│   │      *** Gerado automaticamente, NÃO CRIE OU MODIFIQUE MANUALMENTE ***
│   │
│   ├── vendor              <--- Um link simbólico para $MODID/system/vendor
│   ├── product             <--- Um link simbólico para $MODID/system/product
│   ├── system_ext          <--- Um link simbólico para $MODID/system/system_ext
│   │
│   │      *** Quaisquer arquivos/pastas adicionais são permitidos ***
│   │
│   ├── ...
│   └── ...
|
├── another_module
│   ├── .
│   └── .
├── .
├── .
```

<!-- tip title -->

DIFERENÇAS COM MAGISK

O KernelSU não possui suporte integrado para o
Zygisk, portanto não há conteúdo relacionado ao Zygisk no módulo. No entanto,
você pode usar [ZygiskNext](https://github.com/Dr-TSNG/ZygiskNext) para suportar
módulos Zygisk. Neste caso, o conteúdo do módulo Zygisk é idêntico ao suportado
pelo Magisk.

<!-- /tip -->

### module.prop

`module.prop` é um arquivo de configuração para um módulo. No KernelSU, se um
módulo não contiver este arquivo, ele não será reconhecido como um módulo. O
formato deste arquivo é o seguinte:

```txt
id=<string>
name=<string>
version=<string>
versionCode=<int>
author=<string>
description=<string>
updateJson=<url> (opcional)
actionIcon=<path> (opcional)
webuiIcon=<path> (opcional)
```

- `id` deve corresponder a esta expressão regular:
  `^[a-zA-Z][a-zA-Z0-9._-]+$`<br> Exemplo: ✓ `a_module`, ✓ `a.module`, ✓
  `module-101`, ✗ `a module`, ✗ `1_module`, ✗ `-a-module`<br> Este é o
  **identificador exclusivo** do seu módulo. Você não deve alterá-lo depois de
  publicado.
- `versionCode` deve ser um **número inteiro**. Isso é usado para comparar
  versões.
- Outros que não foram mencionados acima podem ser qualquer string de **linha
  única**.
- Certifique-se de usar o tipo de quebra de linha `UNIX (LF)` e não o
  `Windows (CR+LF)` ou `Macintosh (CR)`.
- `actionIcon` e `webuiIcon` são caminhos de imagem opcionais usados como ícones
  padrão para o atalho de ação do módulo e o atalho WebUI do módulo no
  aplicativo gerenciador. Esses caminhos devem ser relativos ao diretório raiz
  do módulo. Por exemplo, `actionIcon=icon/icon.png` será resolvido como
  `<MODDIR>/icon/icon.png`.

<!-- tip title -->

DESCRIÇÃO DINÂMICA

O campo `description` pode ser substituído
dinamicamente em tempo de execução usando o sistema de configuração de módulos.
Veja [Substituindo a Descrição do
Módulo](/kernelsu/module-config#overriding-module-description) para detalhes.

<!-- /tip -->

### Shell scripts

Por favor, leia a seção [Scripts de inicialização](#boot-scripts) para entender
a diferença entre `post-fs-data.sh` e `service.sh`. Para a maioria dos
desenvolvedores de módulos, `service.sh` deve ser bom o suficiente se você
precisar apenas executar um script de inicialização. Se precisar executar o
script após a inicialização ser concluída, use `boot-completed.sh`. Se você
quiser fazer algo após montar OverlayFS, use `post-mount.sh`.

Em todos os scripts do seu módulo, use `MODDIR=${0%/*}` para obter o caminho do
diretório base do seu módulo, **NÃO** codifique o caminho do seu módulo nos
scripts.

<!-- tip title -->

DIFERENÇAS COM MAGISK

Você pode usar a variável de ambiente `KSU` para
determinar se um script está sendo executado no KernelSU ou Magisk. Se estiver
executando no KernelSU, esse valor será definido como `true`.

<!-- /tip -->

<!-- tip title -->

DIFFERENCE WITH KERNELSU

You can use the environment variable `BAKASU`
to determine if a script is running in BakaSU. If running in BakaSU, this value
will be set to `true`.

<!-- /tip -->

### Diretório `system`

O conteúdo deste diretório será sobreposto à partição `/system` do sistema
usando OverlayFS após a inicialização do sistema. Isso significa que:

1. Arquivos com o mesmo nome daqueles no diretório correspondente no sistema
   serão substituídos pelos arquivos deste diretório.
2. Pastas com o mesmo nome daquelas no diretório correspondente no sistema serão
   mescladas com as pastas neste diretório.

Se você deseja excluir um arquivo ou pasta no diretório original do sistema,
você precisa criar um arquivo com o mesmo nome do arquivo/pasta no diretório do
módulo usando `mknod filename c 0 0`. Dessa forma, o sistema OverlayFS irá
automaticamente "branquear" este arquivo como se ele tivesse sido excluído (a
partição /system não foi realmente alterada).

Você também pode declarar uma variável chamada `REMOVE` contendo uma lista de
diretórios em `customize.sh` para executar operações de remoção, e o KernelSU
executará automaticamente `mknod <TARGET> c 0 0` nos diretórios correspondentes
do módulo. Por exemplo:

```sh
REMOVE="
/system/app/YouTube
/system/app/Bloatware
"
```

A lista acima irá executar `mknod $MODPATH/system/app/YouTube c 0 0` e
`mknod $MODPATH/system/app/Bloatware c 0 0`, `/system/app/YouTube` e
`/system/app/Bloatware` serão removidos após o módulo entrar em vigor.

Se você deseja substituir um diretório no sistema, você precisa criar um
diretório com o mesmo caminho no diretório do módulo e, em seguida, definir o
atributo `setfattr -n trusted.overlay.opaque -v y <TARGET>` para este diretório.
Desta forma, o sistema OverlayFS substituirá automaticamente o diretório
correspondente no sistema (sem alterar a partição /system).

Você pode declarar uma variável chamada `REPLACE` em seu arquivo `customize.sh`,
que inclui uma lista de diretórios a serem substituídos, e o KernelSU executará
automaticamente as operações correspondentes em seu diretório de módulo. Por
exemplo:

```sh
REPLACE="
/system/app/YouTube
/system/app/Bloatware
"
```

Esta lista criará automaticamente os diretórios `$MODPATH/system/app/YouTube` e
`$MODPATH/system/app/Bloatware` e, em seguida, executará
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/YouTube` e
`setfattr -n trusted.overlay.opaque -v y $MODPATH/system/app/Bloatware`. Após o
módulo entrar em vigor, `/system/app/YouTube` e `/system/app/Bloatware` serão
substituídos por diretórios vazios.

<!-- tip title -->

DIFERENÇAS COM MAGISK

O mecanismo sem sistema do KernelSU é implementado
através do OverlayFS do kernel, enquanto o Magisk atualmente usa montagem mágica
(montagem de ligação). Os dois métodos de implementação têm diferenças
significativas, mas o objetivo final é o mesmo: modificar os arquivos `/system`
sem modificar fisicamente a partição `/system`.

<!-- /tip -->

Se você estiver interessado em OverlayFS, é recomendável ler a [documentação
sobre OverlayFS](/kernelsu/metamodule) do kernel Linux.

### system.prop

Este arquivo segue o mesmo formato de `build.prop`. Cada linha é composta por
`[key]=[value]`.

### sepolicy.rule

Se o seu módulo exigir alguns patches adicionais do sepolicy, adicione essas
regras a este arquivo. Cada linha neste arquivo será tratada como uma declaração
de política.

### Injeção de initrc {#initrc-injection}

O KernelSU fornece um mecanismo para injetar diretivas RC customizadas do
Android Init no `init.rc` do sistema. Isso permite que os módulos registrem
serviços Android customizados, definam gatilhos de propriedade ou executem
outras ações de linguagem Init sem modificar a partição do sistema.

Durante a inicialização, o módulo do kernel KernelSU intercepta as chamadas de
sistema `read()` e `fstat()`. Quando o processo init do Android lê
`/system/etc/init/hw/init.rc`, o KernelSU adiciona de forma transparente o
conteúdo RC customizado ao final do arquivo. O processo init analisa essas
diretivas injetadas exatamente como o conteúdo original do init.rc.

No lado do espaço do usuário, o ksud concatena todos os arquivos `.rc` de
módulos habilitados em um único arquivo `modules.rc`, armazenado na partição
`/metadata`. Este arquivo é regenerado automaticamente sempre que o estado de um
módulo muda (instalar, habilitar, desabilitar, desinstalar, etc.).

#### Arquivos initrc do módulo

Crie um subdiretório `initrc/` no diretório do seu módulo e coloque seus
arquivos `.rc` lá:

```txt
/data/adb/modules/<MODID>/
├── initrc/
│   ├── myservice.rc
│   └── another.rc
└── ...
```

<!-- tip -->

- Os arquivos devem ter uma extensão `.rc`.
- Contanto que o módulo esteja habilitado, todos os arquivos `.rc` no diretório
  `initrc/` serão incluídos (permissão de execução não é necessária).
- Os arquivos são processados em **ordem alfabética de nome de arquivo** dentro
  do diretório, e os módulos são processados em **ordem alfabética de ID do
  módulo**.

<!-- /tip -->

#### Arquivos initrc gerais

Além de arquivos RC no nível do módulo, você pode colocar arquivos `.rc` no
diretório global:

```txt
/data/adb/initrc.d/
├── myservice.rc
└── another.rc
```

<!-- warning title -->

Arquivos initrc gerais requerem permissão de execução

Diferente do
diretório `initrc/` do módulo, arquivos em `/data/adb/initrc.d/` **devem ter
permissões de execução** para serem incluídos. Arquivos `.rc` não executáveis
serão ignorados silenciosamente.

<!-- /warning -->

Arquivos `initrc.d/` gerais são processados antes de quaisquer arquivos RC de
módulo.

#### Exemplo

Aqui está um exemplo de arquivo `.rc` que registra um serviço Android
customizado:

```rc
service myservice /data/adb/modules/mymodule/bin/myservice
    user root
    group root
    disabled
    seclabel u:r:ksu:s0

on property:sys.boot_completed=1
    start myservice
```

Se este arquivo for colocado em
`/data/adb/modules/mymodule/initrc/myservice.rc`, ele registrará um serviço
chamado `myservice` na inicialização e o iniciará quando `sys.boot_completed=1`
for alcançado.

#### Atualização Manual

Você pode acionar manualmente a regeneração do `modules.rc` com o seguinte
comando (as alterações entram em vigor na próxima inicialização):

```sh
ksud initrc refresh
```

<!-- tip -->

- A injeção de initrc acontece extremamente cedo no processo de inicialização
  (quando o init lê o init.rc), **antes** do post-fs-data e de quaisquer scripts
  de módulo serem executados.
- O conteúdo RC injetado é tratado pelo init como parte do init.rc original,
  suportando toda a sintaxe da linguagem Android Init (definições de serviço,
  gatilhos, configurações de propriedades, etc.).
- A injeção de initrc **não está disponível** no **modo late-load**, pois os
  ganchos de chamada do sistema não são instalados nesse modo.
- A injeção de RC do módulo pode ser desabilitada passando o parâmetro
  `--no-custom-rc` ao aplicar patch na imagem com o ksud.

<!-- /tip -->

### preinit {#preinit}

A module can run a few actions **before the SELinux policy is loaded and before
init.rc is parsed**, for example to load a kernel module, run a static program
or write procfs/sysfs. Put them in a `preinit/` directory described by
`preinit/preinit.conf`:

```txt
/data/adb/modules/<MODID>/
├── preinit/
│   ├── preinit.conf
│   ├── kmod/foo.ko
│   └── bin/fixup
└── ...
```

ksud copies the whole `preinit/` directory of every enabled module to the
`/metadata` partition. On the next boot a runner embedded in the KernelSU kernel
module executes the actions when first stage init hands over to
`/system/bin/init selinux_setup`. At this point `/metadata`, `/system` and
`/vendor` are mounted and `/proc`, `/sys` and `/dev` are available, but there is
no policy, no property service and no ueventd yet. Modules are processed in
alphabetical order of module ID.

#### preinit.conf

One action per line. Lines starting with `#` and empty lines are ignored.
Arguments are separated by blanks; use double quotes to keep blanks in an
argument and `\"` / `\\` for a literal quote or backslash. Variables are **not**
expanded. Relative paths are relative to the module's preinit directory. Lines
are at most 4 KB and the file at most 64 KB.

| Action   | Syntax                            | Meaning                                                                                                                                                                                                                                                         |
| -------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `insmod` | `insmod <ko> [params...]`         | Load a kernel module. Undefined symbols are looked up in the kernel's kallsyms and bound before `init_module`, so the module may use non-exported symbols; a module that needs no such binding is loaded with `finit_module`. Parameters are joined with spaces |
| `exec`   | `exec [-t <ms>] <prog> [args...]` | Run a program and wait for it. A non-zero exit status is a failure. It is killed after 5000 ms by default                                                                                                                                                       |
| `write`  | `write <path> <content>`          | Write `content` to an existing file, without a trailing newline. Meant for procfs/sysfs                                                                                                                                                                         |

Append `?` to an action to ignore its failure. Any other failing action stops
the rest of **this** module; the next module still runs.

```txt
# preinit/preinit.conf
insmod   kmod/foo.ko  debug=1 name="a b"
insmod?  kmod/optional.ko
exec -t 10000  bin/fixup --flag
write    /proc/sys/kernel/printk_devkmsg on
```

Programs started by `exec` run as root with full capabilities and no SELinux
restriction. Their working directory is the module's preinit directory, stdin is
`/dev/null` and stdout/stderr are forwarded to the kernel log line by line with
a `ksu_preinit[<MODID>]:` prefix. The environment contains only `KSU=true`,
`KSU_PREINIT=1`, `MODID`, `PREINIT_DIR` and `PATH=/system/bin:/vendor/bin`.

<!-- warning title -->

LIMITATIONS

- There is no shell: only **statically linked** programs work, `/apex` is not
  mounted yet.
- `/dev` only contains the nodes created by first stage init; ueventd is not
  running.
- The firmware loader has no userspace fallback, firmware must be loadable
  directly from `/vendor/firmware` and similar paths.
- Properties can neither be read nor set.
- Only the vendor modules of first stage are loaded. A `.ko` that depends on
  symbols from vendor_dlkm (loaded in second stage) fails to load.
- Nothing may keep running: all processes left over when preinit ends are
  killed. The whole preinit stage is limited to 30 seconds.
- Changes take effect on the **next boot**; a hot install does not run preinit.
- The directory and `preinit.conf` (and the `.ko` / program files used) must be
  owned by root and not writable by group or others. ksud takes care of this
  when copying.
- ksud keeps the permission bits of each file (minus group/other write). The
  installer sets module files to `0644`, so programs run by `exec` need
  `set_perm $MODPATH/preinit/bin/xxx 0 0 0755` in `customize.sh`.

<!-- /warning -->

#### Space on /metadata

`/metadata` is small (often around 10 MB) and also holds encryption keys and OTA
state. ksud therefore keeps at least 8 MB free and uses at most 4 MB for
preinit. Modules are copied in alphabetical order of module ID; a module that
does not fit is skipped entirely, and the installer prints a warning. Check the
result with:

```sh
ksud module preinit status
```

#### Bootloop protection

Before running any action the runner increments a boot counter, which ksud
clears when boot completes. After 3 boots in a row that did not complete,
preinit is skipped and stays disabled until the preinit content of a module
changes or you run:

```sh
ksud module preinit reset
```

preinit is also not run in charger mode, and safe mode disables all modules,
which removes their preinit content for the next boot. To get out of a bootloop
by hand, delete `/metadata/vold/ksu/preinit` (or
`/metadata/watchdog/ksu/preinit`, `/metadata/ksu/preinit`, whichever exists)
from recovery, or `fastboot boot` the stock image and delete it there.

<!-- tip -->

- preinit is **not available** in **late-load mode** and on devices that do not
  use a two stage init (devices launched with system-as-root before Android 10).
- When the running kernel does not run preinit (late-load mode, `preinit=0`, or
  a kernel built without it), ksud copies nothing to `/metadata` and
  `ksud module preinit status` reports the modules as `unsupported`.
- preinit can be disabled entirely with the `preinit=0` parameter of the
  KernelSU kernel module, which `ksud boot-patch` / `boot-patch-v2` set with
  `--no-preinit`.
- Anyone who can write to `/metadata` can run code this early. Only install
  modules you trust.

<!-- /tip -->

## Instalador do módulo

Um instalador do módulo KernelSU é um módulo KernelSU empacotado em um arquivo
ZIP que pode ser atualizado no gerenciador do KernelSU. O instalador do módulo
KernelSU mais simples é apenas um módulo KernelSU compactado como um arquivo
ZIP.

```txt
module.zip
│
├── customize.sh                       <--- (Opcional, mais detalhes posteriormente)
│                                           Este script será fornecido por update-binary
├── ...
├── ...  /* O resto dos arquivos do módulo */
│
```

<!-- warning title -->

AVISO

O módulo KernelSU **NÃO** é compatível para instalação no
Recovery personalizado!

<!-- /warning -->

### Personalização

Se você precisar personalizar o processo de instalação do módulo, opcionalmente
você pode criar um script no instalador chamado `customize.sh`. Este script será
**sourced** (não executado) pelo script do instalador do módulo depois que todos
os arquivos forem extraídos e as permissões padrão e o contexto secundário forem
aplicados. Isso é muito útil se o seu módulo exigir configuração adicional com
base na ABI do dispositivo ou se você precisar definir permissões/secontext
especiais para alguns dos arquivos do seu módulo.

Se você quiser controlar e personalizar totalmente o processo de instalação,
declare `SKIPUNZIP=1` em `customize.sh` para pular todas as etapas de instalação
padrão. Ao fazer isso, seu `customize.sh` será responsável por instalar tudo
sozinho.

O script `customize.sh` é executado no shell BusyBox `ash` do KernelSU com o
Modo Autônomo ativado. As seguintes variáveis ​​e funções estão disponíveis:

#### Variáveis

- `KSU` (bool): uma variável para marcar que o script está sendo executado no
  ambiente KernelSU, e o valor desta variável sempre será `true`. Você pode
  usá-lo para distinguir entre KernelSU e Magisk.
- `BAKASU` (bool): a variable to mark that the script is running in the BakaSU
  environment, and the value of this variable will always be true.
- `KSU_VER` (string): a string da versão do KernelSU atualmente instalado (ex.:
  `v0.4.0`).
- `KSU_VER_CODE` (int): o código da versão do KernelSU atualmente instalado no
  espaço do usuário (ex.: `10672`).
- `KSU_KERNEL_VER_CODE` (int): o código da versão do KernelSU atualmente
  instalado no espaço do kernel (ex.: `10672`).
- `BOOTMODE` (bool): sempre será `true` no KernelSU.
- `MODPATH` (path): o caminho onde os arquivos do seu módulo devem ser
  instalados.
- `TMPDIR` (path): um lugar onde você pode armazenar arquivos temporariamente.
- `ZIPFILE` (path): ZIP de instalação do seu módulo.
- `ARCH` (string): a arquitetura da CPU do dispositivo. O valor é `arm`,
  `arm64`, `x86`, `x64` ou `riscv64`.
- `IS64BIT` (bool): `true` se `$ARCH` for `arm64`, `x64` ou `riscv64`.
- `API` (int): o nível da API (versão do Android) do dispositivo (ex.: `23` para
  Android 6.0).
- `KSU_UAPI_VER` (int): a versão UAPI do espaço do usuário do KernelSU (ksud)
  (ex.: `2`). Esta versão é incrementada quando há alterações que quebram a
  compatibilidade no driver do kernel, e pode ser usada pelos módulos para
  verificar compatibilidade.
- `KSU_RUNTIME_MODE` (string): o modo de execução atual do KernelSU. Os valores
  possíveis são `built-in` (modo GKI, compilado no kernel), `lkm` (carregado
  como módulo do kernel na inicialização) ou `late-load` (carregado como módulo
  do kernel após a inicialização).
- `KSU_LATE_LOAD` (int?): se o KernelSU foi carregado tardiamente após a
  inicialização, esta variável é definida como `1`; caso contrário, não é
  definida.
- `KSU_HAS_HOT_INSTALL` (bool): `true` if the installer supports [hot
  install](#hot-install).

<!-- warning title -->

AVISO

No KernelSU, `MAGISK_VER_CODE` é sempre `25200` e `MAGISK_VER`
é sempre `v25.2`. Por favor, não use essas duas variáveis ​​para determinar se
ele está sendo executado no KernelSU ou não.

<!-- /warning -->

#### Funções

```txt
ui_print <msg>
    imprima <msg> no console
    Evite usar 'echo', pois ele não será exibido no console de recovery personalizado

abort <msg>
    imprima mensagem de erro <msg> para consolar e encerrar a instalação
    Evite usar 'exit', pois isso irá pular as etapas de limpeza de encerramento

set_perm <target> <owner> <group> <permission> [context]
    se [context] não estiver definido, o padrão é "u:object_r:system_file:s0"
    esta função é uma abreviação para os seguintes comandos:
       chown owner.group target
       chmod permission target
       chcon context target

set_perm_recursive <directory> <owner> <group> <dirpermission> <filepermission> [context]
    se [context] não está definido, o padrão é "u:object_r:system_file:s0"
    para todos os arquivos em <directory>, ele chamará:
       set_perm arquivo proprietário do grupo filepermission
    para todos os diretórios em <directory> (incluindo ele mesmo), ele vai ligar:
       set_perm dir owner group dirpermission context
```

### Hot install {#hot-install}

By default, a newly installed or updated module is staged in
`/data/adb/modules_update` and only takes effect after a reboot. If your module
does not depend on anything that only happens at boot, `customize.sh` can ask
KernelSU to apply it right away:

```sh
# customize.sh
export MODULE_HOT_INSTALL_REQUEST=true
# Optional: a script in your module to run once the new version is live
export MODULE_HOT_RUN_SCRIPT=hotinstall.sh
```

The request is evaluated at install time, so the module decides whether a reboot
is needed, for example by only requesting a hot install when the new version
does not change its `system` files.

Once the installer (including `customize.sh` and a metamodule's
`metainstall.sh`) finishes successfully, KernelSU:

1. Replaces `/data/adb/modules/<id>` with the new version. The old directory is
   moved aside and only deleted on the next boot, so processes and mounts still
   using the old version keep working until then.
2. Loads the module's `sepolicy.rule`. Rules are only ever added, so rules
   dropped by the new version stay active until the next reboot.
3. Runs `MODULE_HOT_RUN_SCRIPT`, a path relative to the module directory, the
   same way as boot scripts: in the global mount namespace, with the script's
   directory as the working directory. Its output is shown in the installer,
   stdin is `/dev/null` and `SIGPIPE` is ignored, so background processes are
   not killed when the installer goes away. The installer waits up to 30 seconds
   for it; start long-running services in the background. If the script does not
   exist it is skipped.
4. Leaves no `update` flag behind, so the manager does not ask for a reboot.

The module stays hot installed even if loading `sepolicy.rule` fails or the
script fails or times out; check the installer output.

Like any install, this enables the module even if the previous version was
disabled.

Effective immediately: the module files themselves, WebUI, `action.sh` and the
information in `module.prop`.

Only applied on the next boot: files under `system` and the other partition
directories (mounted by the metamodule), `system.prop`, `initrc`, `preinit`, and
the `post-fs-data.sh`, `post-mount.sh`, `service.sh` and `boot-completed.sh`
stages. They are **not** run during a hot install, but keep running on every
boot as usual. If you need their effect now, do it in `MODULE_HOT_RUN_SCRIPT`,
e.g. by starting your service or calling `resetprop`.

The old version is not stopped for you, and `uninstall.sh` is not run on
updates. If your module runs a daemon, `MODULE_HOT_RUN_SCRIPT` should stop the
old instance before starting the new one.

KernelSU falls back to applying the module on the next reboot, and prints the
reason, when:

- The module being installed is a metamodule.
- The device is in safe mode.
- `MODULE_HOT_RUN_SCRIPT` is not a relative path to a file inside the module
  (symlinks pointing outside the module are rejected).
- The module directory cannot be replaced.

## Scripts de inicialização

No KernelSU, os scripts são divididos em dois tipos com base em seu modo de
execução: modo post-fs-data e modo de serviço late_start.

- modo post-fs-data
  - Esta etapa está BLOQUEANDO. O processo de inicialização é pausado antes da
    conclusão da execução ou após 10 segundos.
  - Os scripts são executados antes de qualquer módulo ser montado. Isso permite
    que um desenvolvedor de módulo ajuste dinamicamente seus módulos antes de
    serem montados.
  - Este estágio acontece antes do início do Zygote, o que significa
    praticamente tudo no Android.
  - **AVISO:** Usar `setprop` irá bloquear o processo de inicialização! Por
    favor, use `resetprop -n <prop_name> <prop_value>` em vez disso.
  - **Execute scripts neste modo apenas se necessário**.
- modo de serviço late_start
  - Esta etapa é SEM BLOQUEIO. Seu script é executado em paralelo com o restante
    do processo de inicialização.
  - **Este é o estágio recomendado para executar a maioria dos scripts**.

No KernelSU, os scripts de inicialização são divididos em dois tipos com base no
local de armazenamento: scripts gerais e scripts de módulo.

- Scripts gerais
  - Colocado em `/data/adb/post-fs-data.d`, `/data/adb/service.d`,
    `/data/adb/post-mount.d` ou `/data/adb/boot-completed.d`.
  - Somente executado se o script estiver definido como executável
    (`chmod +x script.sh`).
  - Os scripts em `post-fs-data.d` são executados no modo post-fs-data e os
    scripts em `service.d` são executados no modo de serviço late_start.
  - Os módulos **NÃO** devem adicionar scripts gerais durante a instalação.
- Scripts de módulo
  - Colocado na própria pasta do módulo.
  - Executado apenas se o módulo estiver ativado.
  - `post-fs-data.sh` é executado no modo post-fs-data, `service.sh` é executado
    no modo de serviço late_start, `boot-completed.sh` é executado na
    inicialização concluída e `post-mount.sh` é executado no OverlayFS montado.

Todos os scripts de inicialização serão executados no shell BusyBox `ash` do
KernelSU com o Modo Autônomo ativado.

### Explicação do processo de scripts de inicialização

A seguir está o processo de inicialização relevante para o Android (algumas
partes foram omitidas), que inclui a operação do KernelSU (com asteriscos
iniciais) e pode ajudá-lo a entender melhor o propósito desses scripts de
módulo:

```txt
0. Bootloader (nada nesta tela)
load patched boot.img
load kernel:
    - Modo GKI: kernel GKI com KernelSU integrado
    - Modo LKM: kernel stock
...

1. kernel exec init (logo OEM na tela):
    - Modo GKI: stock init
    - Modo LKM: exec ksuinit, insmod kernelsu.ko, exec stock init
mount /dev, /dev/pts, /proc, /sys, etc.
property-init -> read default props
read init.rc
  *initrc injection: Kernel hook appends KernelSU core RC and module modules.rc to init.rc
...
early-init -> init -> late_init
early-fs
   start vold
fs
  mount /vendor, /system, /persist, etc.
post-fs-data
  *verificação do modo de segurança
  *executar scripts gerais em post-fs-data.d/
  *carregar sepolicy.rule
  *montar tmpfs
  *executar scripts de módulo post-fs-data.sh
    **(Zygisk)./bin/zygisk-ptrace64 monitor
  *(pré)carregamento de system.prop (igual a resetprop -n)
  *remontar módulos em /system
  *executar scripts gerais em post-mount.d/
  *executar scripts de módulo post-mount.sh
zygote-start
load_all_props_action
  *executar resetprop (defina adereços reais para resetprop com a opção -n)
... -> boot
  class_start core
    start-service logd, console, vold, etc.
  class_start main
    start-service adb, netd (iptables), zygote, etc.

2. kernel2user init (animação da ROM na tela, inicie pelo serviço bootanim)
*executar scripts gerais em service.d/
*executar scripts de módulo service.sh
*definir adereços para resetprop sem a opção -p
  **(Zygisk) hook zygote (iniciar o zygiskd)
  **(Zygisk) montar zygisksu/module.prop
iniciar apps do sistema (início automático)
...
inicialização completa (transmitir evento ACTION_BOOT_COMPLETED)
*executar scripts gerais em boot-completed.d/
*executar scripts de módulo boot-completed.sh

3. Operável pelo usuário (tela de bloqueio)
insira a senha para descriptografar /data/data
*conjunto real de adereços para resetprop com opção -p
iniciar apps de usuário (início automático)
```

Se você estiver interessado na linguagem de inicialização do Android, é
recomendável ler sua
[documentação](https://android.googlesource.com/platform/system/core/+/master/init/README.md).

## Modo late-load {#soft-reboot}

Além do fluxo de inicialização padrão descrito acima, o KernelSU suporta um
**modo late-load** para cenários de LKM (Loadable Kernel Module). Neste modo, o
módulo do kernel KernelSU é carregado **após o sistema ter sido totalmente
iniciado**, em vez de durante o processo init.

```txt
ksud soft-reboot:
  1. Reset sys.boot_completed to 0
  2. Run emulated-soft-reboot stage (blocking, up to 5s)
  3. Stop Android userspace services (stop) and wait for them to exit
  4. Run post-fs-data stage (module updates/removals, sepolicy.rule,
     post-fs-data.sh, system.prop, metamount.sh, post-mount.sh)
  5. Start Android userspace services (start)
  6. Run service stage (non-blocking)
  7. Wait for sys.boot_completed and run boot-completed stage (non-blocking)
```

Because init is not restarted, `preinit` and `initrc` injection do not re-run
during a soft reboot (changes to them take effect on the next full reboot), and
previously loaded `sepolicy.rule` statements remain active in the kernel while
new rules are added.

### Quando o late-load acontece?

O late-load é acionado executando o comando `ksud late-load`. Este comando:

Como o sistema já está totalmente em execução, certos mecanismos de tempo de
inicialização estão indisponíveis ou são desnecessários.

## Late-load mode {#late-load-mode}

In addition to the standard boot flow described above, KernelSU supports a
**late-load mode** for LKM (Loadable Kernel Module) scenarios. In this mode, the
KernelSU kernel module is loaded **after the system has fully booted**, rather
than during the init process.

### When does late-load happen?

Late-load is triggered by running the `ksud late-load` command. This command:

1. Detects the current KMI version and loads the corresponding `kernelsu.ko`
   from embedded assets.
2. Performs module initialization (SELinux rules, allowlist, features, etc.)
   that would normally happen during boot.

Since the system is already fully running, certain boot-time mechanisms are
unavailable or unnecessary.

### Differences from standard boot

| Behavior                                          | Standard boot |        Late-load mode         |
| ------------------------------------------------- | :-----------: | :---------------------------: |
| Kernel module loaded by init (PID 1)              |      Yes      |    No (loaded after boot)     |
| initrc injection (module `.rc` files to init.rc)  |      Yes      |          Unavailable          |
| preinit (module `preinit/preinit.conf`)           |      Yes      |          Unavailable          |
| kprobe hooks for ksud (execve/read/fstat/input)   |      Yes      |            Skipped            |
| Safe mode detection (volume key)                  |      Yes      |        Always disabled        |
| Boot log capture (logcat/dmesg)                   |      Yes      |            Skipped            |
| Magisk coexistence check                          |      Yes      |            Skipped            |
| `post-fs-data` event reported to kernel           |      Yes      |            Skipped            |
| `boot-completed` event reported to kernel         |      Yes      |   Set directly during init    |
| `post-fs-data.sh` / `post-fs-data.d/` scripts     |      Yes      | Replaced by `late-load` stage |
| `system.prop` loading                             |      Yes      |              Yes              |
| OverlayFS mount (metamodule)                      |      Yes      |              Yes              |
| `post-mount.sh` / `post-mount.d/` scripts         |      Yes      |              Yes              |
| `service.sh` / `service.d/` scripts               |      Yes      |              Yes              |
| `boot-completed.sh` / `boot-completed.d/` scripts |      Yes      |              Yes              |
| `KSU_LATE_LOAD` environment variable              |    Not set    |          Set to `1`           |
| Kernel info flag `0x4`                            |    Not set    |              Set              |

### Script execution order

In late-load mode, the script execution order is:

```txt
ksud late-load:
  1. Load kernelsu.ko (if not already loaded)
  2. Extract binaries, handle module updates, load SELinux rules, init features
  3. Execute late-load.d/ and module late-load scripts (blocking)
  4. Load system.prop (resetprop -n)
  5. Execute metamodule mount script (OverlayFS)
  6. Execute post-mount.d/ and module post-mount.sh (blocking)
  7. Execute service.d/ and module service.sh (non-blocking)
  8. Execute boot-completed.d/ and module boot-completed.sh (non-blocking)
```

### Late-load specific scripts

Modules can provide a `late-load.sh` script that runs **only** in late-load
mode, as a replacement for `post-fs-data.sh`. This script runs before OverlayFS
mounting, similar to `post-fs-data.sh` in the standard flow.

Additionally, general scripts can be placed in `/data/adb/late-load.d/` to run
during this stage.

### Detecting late-load mode in scripts

Modules can detect late-load mode by checking the `KSU_LATE_LOAD` environment
variable:

```sh
if [ "$KSU_LATE_LOAD" = "1" ]; then
    # Running in late-load mode
    echo "Late-load mode detected"
fi
```

This allows modules to adjust their behavior accordingly, for example skipping
operations that are only needed during early boot.
