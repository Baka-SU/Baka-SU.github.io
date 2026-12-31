---
sidebar: { parent: /guide/build, order: 10 }
description: Kako pokrenuti KernelSU na x86_64 jezgrama na kojima ojačanje tablice sistemskih poziva kvari KernelSU kuku sistemskih poziva i kako odabrati između podržanih rješenja.
---

# Podrška za x86_64

KernelSU u potpunosti podržava arhitekturu `x86_64`. Međutim, zbog nedavnih
sigurnosnih promjena u nadograđenoj jezgri, integracija KernelSU-a na moderne
`x86_64` jezgre zahtijeva dodatno rukovanje kako bi naš objedinjeni dispečer
sistemskih poziva mogao ispravno raditi.

## Zašto je prestalo raditi?

U novijim verzijama jezgre uveden je
[commit](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git/commit/?id=1e3ad78334a69b36e107232e337f9d693dcc9df2)
radi ojačanja tablice sistemskih poziva. Ta je promjena neizravne skokove na
putu sistemskih poziva pretvorila u niz izravnih uvjetnih skokova.

Mehanizam `syscall_hook` u KernelSU-u oslanja se na izmjenu unosa u tablici
sistemskih poziva kako bi se presretnuti sistemski pozivi mogli usmjeriti na naš
objedinjeni dispečer. Budući da novo ojačanje mijenja put sistemskih poziva,
jezgra zanemaruje te izmjene tablice. Ako KernelSU pokuša učitati i zakačiti
tablicu sistemskih poziva bez ispravnog rukovanja tim ograničenjem, neće uspjeti
usmjeriti pozive i čisto će prekinuti inicijalizaciju kako bi spriječio kernel
panic.

## Kako to ispraviti?

Postoje dva podržana načina rješavanja ovog problema s kukom sistemskih poziva
na `x86_64`:

1. Omogućite opciju izgradnje jezgre `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
2. Nastavite koristiti izvornu metodu zakrpa izvornog koda jezgre.

Potrebno je koristiti samo jedan od njih. Nemojte primjenjivati oba istodobno.

### Opcija 1: omogućite `KSU_X86_PATCH_SYSCALL_DISPATCHER`

KernelSU 3.3.0 uveo je službeni mehanizam za `x86_64`: opciju izgradnje
`KSU_X86_PATCH_SYSCALL_DISPATCHER`.

Kada je ta opcija omogućena, KernelSU dinamički zakrpava ojačani dispečer
sistemskih poziva tijekom izvršavanja kako bi kuka sistemskih poziva radila bez
potrebe za prethodnim skupom zakrpa izvornog koda jezgre. To je preporučeni
pristup ako gradite jezgru s KernelSU 3.3.0 ili novijim.

### Opcija 2: primijenite izvorne zakrpe izvornog koda jezgre

Ako ne želite omogućiti `KSU_X86_PATCH_SYSCALL_DISPATCHER`, možete i dalje
koristiti izvorni pristup zakrpama.

Kako bi KernelSU radio na tim novijim jezgrama, primijenite zakrpu koja vam
omogućuje zaobilaženje tog specifičnog ojačanja sistemskih poziva.

<!-- danger title -->

SIGURNOSNO UPOZORENJE

Korištenjem bilo kojeg od ova dva rješenja namjerno zaobilazite ili slabite
ublažavanje osmišljeno za zaštitu od ranjivosti spekulativnog izvršavanja.

Time se ponovno otvara površina napada neizravnih skokova za sistemske pozive.
**Nemojte koristiti nijedno od tih rješenja ako vodite produkcijski poslužitelj
ili sustav u kojem je stroga sigurnost bočnih kanala ključna.** Ti su pristupi
namijenjeni ispitnim okruženjima u kojima je root pristup putem KernelSU-a
važniji od ovog specifičnog ublažavanja hardverske ranjivosti.

<!-- /danger -->

Odaberite i primijenite zakrpe koje odgovaraju vašoj verziji jezgre u nastavku.
Te zakrpe stvaraju značajku `X86_FEATURE_INDIRECT_SAFE` koja se može aktivirati
pomoću naredbenog retka jezgre `syscall_hardening=off`.
```
Za jezgru 6.6:
https://github.com/android-generic/kernel_common/commit/fe9a9b4c320577c30e1f22d04039e414c6a3cdec
https://github.com/android-generic/kernel_common/commit/df772e99e392f24b395ceaf7b26974e3e4828ee9

Za jezgru 6.12:
https://github.com/android-generic/kernel-zenith/commit/dd2c602268fdc81f4d3b662f6a15142ac0ec7bcd
https://github.com/android-generic/kernel-zenith/commit/7d99237ae5da61c19447138da3282ae37d43857b

Za jezgru 6.18:
https://github.com/android-generic/kernel-zenith/commit/40b1c323d1ad29c86e041d665c7f089b9a3ccfb5
https://github.com/android-generic/kernel-zenith/commit/f5813e10b7630e1ccd86fc2c4cf30eef60b64a82
```

## Koju metodu trebam odabrati?

- Ako koristite KernelSU 3.3.0 ili noviji i možete promijeniti konfiguraciju
  izgradnje KernelSU-a, omogućite `KSU_X86_PATCH_SYSCALL_DISPATCHER`.
- Ako radije zadržavate trenutni tijek rada sa zakrpama na strani jezgre,
  nastavite koristiti gornje izvorne zakrpe izvornog koda.

