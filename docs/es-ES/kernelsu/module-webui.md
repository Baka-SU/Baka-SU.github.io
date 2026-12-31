---
sidebar: { parent: /kernelsu/module }
description: Crea una interfaz web para un módulo de KernelSU con HTML, CSS y JavaScript, usando el directorio webroot y la API de JavaScript expuesta por el manager.
---

# WebUI de módulo

Además de ejecutar scripts de arranque y modificar archivos del sistema, los
módulos de KernelSU pueden mostrar interfaces de usuario e interactuar
directamente con los usuarios.

Los módulos pueden definir páginas HTML + CSS + JavaScript con cualquier
tecnología web. El manager de KernelSU muestra estas páginas mediante WebView y
expone API para interactuar con el sistema, como ejecutar comandos de shell.

## directorio `webroot`

Los archivos de recursos web deben colocarse en el subdirectorio `webroot` del
directorio raíz del módulo, y **DEBE** haber un archivo llamado `index.html`,
que es la entrada de la página del módulo. La estructura de módulo más sencilla
que contiene una interfaz web es la siguiente:

```txt
❯ tree .
.
|-- module.prop
`-- webroot
    `-- index.html
```

<!-- warning -->

Al instalar el módulo, KernelSU establecerá automáticamente los permisos y el
contexto SELinux de este directorio. Si no sabes lo que estás haciendo, ¡no
establezcas tú mismo los permisos de este directorio!

<!-- /warning -->

Si tu página contiene CSS y JavaScript, también debes colocarlos en este
directorio.

## API de JavaScript

Si es solo una página de visualización, funcionará como una página web normal.
Sin embargo, lo más importante es que KernelSU proporciona una serie de API del
sistema, que permiten implementar funciones específicas del módulo.

KernelSU proporciona una biblioteca de JavaScript, publicada en
[npm](https://www.npmjs.com/package/kernelsu) y que puede usarse en el código
JavaScript de tus páginas web.

Por ejemplo, puedes ejecutar un comando de shell para obtener una configuración
específica o modificar una propiedad:

```javascript
import { exec } from 'kernelsu';

const { errno, stdout } = exec("getprop ro.product.model");
```

También puedes hacer que la página se muestre a pantalla completa o mostrar un
toast.

[Documentación de la API](https://www.npmjs.com/package/kernelsu)

Si consideras que la API existente no satisface tus necesidades o resulta
inconveniente de usar, ¡te invitamos a darnos sugerencias
[aquí](https://github.com/tiann/KernelSU/issues)!

## Algunos consejos

1. Puedes usar `localStorage` como de costumbre para almacenar algunos datos,
   pero ten en cuenta que se perderán si se desinstala la aplicación del
   manager. Si necesitas almacenamiento persistente, deberás guardar manualmente
   los datos en un directorio específico.
2. Para páginas sencillas, recomendamos usar [parceljs](https://parceljs.org/)
   para empaquetarlas. No requiere configuración inicial y es extremadamente
   fácil de usar. Sin embargo, si eres experto en front-end o tienes tus propias
   preferencias, ¡usa libremente la herramienta que prefieras!
