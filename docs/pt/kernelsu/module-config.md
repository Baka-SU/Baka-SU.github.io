---
sidebar: { parent: /kernelsu/module }
description: Configuração integrada de chave-valor para módulos do KernelSU, com valores persistentes e temporários gerenciados pelo comando ksud module config.
---

# Configuração do módulo

O KernelSU fornece um sistema de configuração integrado que permite aos módulos
armazenar configurações de chave-valor persistentes ou temporárias. As
configurações são armazenadas em formato binário em
`/data/adb/ksu/module_configs/<module_id>/` com as seguintes características:

## Tipos de configuração

- **Configuração persistente** (`persist.config`): sobrevive a reinicializações
  e persiste até ser explicitamente excluída ou até o módulo ser desinstalado
- **Configuração temporária** (`tmp.config`): é limpa automaticamente durante o
  estágio post-fs-data em cada inicialização

Ao ler configurações, os valores temporários têm prioridade sobre os valores
persistentes para a mesma chave.

## Usando configuração em scripts de módulo

Todos os scripts de módulo (`post-fs-data.sh`, `service.sh`, `boot-completed.sh`
etc.) são executados com a variável de ambiente `KSU_MODULE` definida como o ID
do módulo. Você pode usar os comandos `ksud module config` para gerenciar a
configuração do seu módulo:

```bash
# Get a configuration value
value=$(ksud module config get my_setting)

# Set a persistent configuration value
ksud module config set my_setting "some value"

# Set a temporary configuration value (cleared on reboot)
ksud module config set --temp runtime_state "active"

# Set value from stdin (useful for multiline or complex data)
ksud module config set my_key <<EOF
multiline
text value
EOF

# Or pipe from command
echo "value" | ksud module config set my_key

# Explicit stdin flag
cat file.json | ksud module config set json_data --stdin

# List all configuration entries (merged persist + temp)
ksud module config list

# Delete a configuration entry
ksud module config delete my_setting

# Delete a temporary configuration entry
ksud module config delete --temp runtime_state

# Clear all persistent configurations
ksud module config clear

# Clear all temporary configurations
ksud module config clear --temp
```

## Limites de validação

O sistema de configuração impõe os seguintes limites:

- **Comprimento máximo da chave**: 256 bytes
- **Comprimento máximo do valor**: 1 MB (1048576 bytes)
- **Máximo de entradas de configuração**: 32 por módulo
- **Formato da chave**: deve corresponder a `^[a-zA-Z][a-zA-Z0-9._-]+$` (o mesmo
  que o ID do módulo)
  - Deve começar com uma letra (a-zA-Z)
  - Pode conter letras, números, pontos (`.`), sublinhados (`_`) ou hífens (`-`)
  - Comprimento mínimo: 2 caracteres
- **Formato do valor**: sem restrições — pode conter qualquer caractere UTF-8,
  incluindo quebras de linha, caracteres de controle etc.
  - Armazenado em formato binário com prefixo de comprimento, garantindo o
    manuseio seguro de todos os dados

## Ciclo de vida

- **Na inicialização**: todas as configurações temporárias são limpas durante o
  estágio post-fs-data
- **Na desinstalação do módulo**: todas as configurações (tanto persistentes
  quanto temporárias) são removidas automaticamente
- As configurações são armazenadas em formato binário com número mágico
  `0x4b53554d` ("KSUM") e validação de versão

## Casos de uso

O sistema de configuração é ideal para:

- **Preferências do usuário**: armazenar configurações de módulo que os usuários
  definem pela WebUI ou por scripts de ação
- **Sinalizadores de recursos**: ativar/desativar recursos do módulo sem
  reinstalar
- **Estado de execução**: acompanhar estados temporários que devem ser
  redefinidos na reinicialização (use configuração temporária)
- **Configurações de instalação**: lembrar escolhas feitas durante a instalação
  do módulo
- **Dados complexos**: armazenar JSON, texto multilinha, dados codificados em
  Base64 ou qualquer conteúdo estruturado (até 1 MB)

<!-- tip title -->

PRÁTICAS RECOMENDADAS

- Use configurações persistentes para preferências do usuário que devem
  sobreviver a reinicializações
- Use configurações temporárias para estados de execução ou alternâncias de
  recursos que devem ser redefinidos na inicialização
- Valide os valores de configuração em seus scripts antes de usá-los
- Use o comando `ksud module config list` para depurar problemas de configuração

<!-- /tip -->

## Recursos avançados

O sistema de configuração de módulos fornece chaves de configuração especiais
para casos de uso avançados:

### Substituindo a descrição do módulo {#overriding-module-description}

Você pode substituir dinamicamente o campo `description` de `module.prop`
definindo a chave de configuração `override.description`:

```bash
# Override module description
ksud module config set override.description "Custom description shown in the manager"
```

Quando a lista de módulos é obtida, se a configuração `override.description`
existir, ela substituirá a descrição original de `module.prop`. Isso é útil
para:
- Exibir informações de status dinâmicas na descrição do módulo
- Mostrar detalhes da configuração de execução aos usuários
- Atualizar a descrição com base no estado do módulo sem reinstalar

### Declarando recursos gerenciados

Os módulos podem declarar quais recursos do KernelSU eles gerenciam usando o
padrão de configuração `manage.<feature>`. Os recursos suportados correspondem à
enumeração interna `FeatureId` do KernelSU:

**Recursos suportados:**
- `su_compat` - modo de compatibilidade com SU
- `kernel_umount` - desmontagem automática do kernel

```bash
# Declare that this module manages SU compatibility and enables it
ksud module config set manage.su_compat true

# Declare that this module manages kernel unmount and disables it
ksud module config set manage.kernel_umount false

# Remove feature management (module no longer controls this feature)
ksud module config delete manage.su_compat
```

**Como funciona:**
- A presença de uma chave `manage.<feature>` indica que o módulo está
  gerenciando esse recurso
- O valor indica o estado desejado: `true`/`1` para ativado, `false`/`0` (ou
  qualquer outro valor) para desativado
- Para parar de gerenciar um recurso, exclua a chave de configuração por
  completo

Os recursos gerenciados são expostos pela API de lista de módulos como um campo
`managedFeatures` (string separada por vírgulas). Isso permite:
- Que o gerenciador do KernelSU detecte quais módulos gerenciam quais recursos
  do KernelSU
- Prevenção de conflitos quando vários módulos tentam gerenciar o mesmo recurso
- Melhor coordenação entre os módulos e a funcionalidade central do KernelSU

<!-- warning title -->

APENAS RECURSOS SUPORTADOS

Use apenas os nomes de recursos predefinidos listados acima (`su_compat`,
`kernel_umount`). Eles correspondem a recursos internos reais do KernelSU. Usar
outros nomes de recursos não causará erros, mas não terá nenhuma finalidade
funcional.

<!-- /warning -->
