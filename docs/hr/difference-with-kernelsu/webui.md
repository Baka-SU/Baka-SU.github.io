---
sidebar: { group: "Razlike u odnosu na KernelSU", order: 9 }
description: Prilagodite WebUI KernelSU modula za Wear OS pomoću BakaSU-ovog otkrivanja sata, postavki prikaza i API-ja za rotacijski unos.
---

# WebUI

BakaSU proširuje [WebUI modula KernelSU-a](/kernelsu/module-webui/) s četiri
JavaScript pomoćne funkcije za Wear OS. Isti `webroot/index.html` možete
koristiti na telefonu i na satu. Raspored odaberite prema **mjestu na kojem se
WebUI prikazuje**, a ne prema tome gdje je modul instaliran.

## Otkrivanje lokalnog sata {#detect-watch}

`isRunningInWearOS()` vraća `true` samo kada se WebUI izravno izvršava na Wear
OS satu. Vraća `false` na telefonu, uključujući slučaj kada telefon daljinski
prikazuje modul za sat. Vraća i `false` ako upravitelj nema taj API.

Pomoćne funkcije na ovoj stranici dolaze iz [BakaSU JavaScript
biblioteke](https://github.com/Baka-SU/BakaSU/blob/main/js/index.js).
Nadograđena biblioteka
`kernelsu`(https://github.com/tiann/KernelSU/blob/main/js/index.d.ts) ih ne
izvozi. Ako koristite nadograđenu biblioteku, možete izravno provjeriti
JavaScript most upravitelja:

```javascript
const onWatch = window.ksu?.isRunningInWearOS?.() === true;
document.documentElement.classList.toggle('watch', onWatch);
```

## Prilagodba prikazu {#environment}

`getWearOSEnvironmentInfo()` vraća `null` izvan lokalnog WebUI-ja na satu ili
ako API nije dostupan. U suprotnom vraća objekt sa sljedećim poljima:

| Polje       | Značenje                                                                       |
| ----------- | ------------------------------------------------------------------------------ |
| `version`   | Verzija formata podataka o okruženju, trenutačno `1`.                          |
| `scale`     | Trenutačni faktor skaliranja stranice. `1` znači izvornu veličinu.             |
| `round`     | `true` za okrugli zaslon. Važne upravljačke elemente držite podalje od kutova. |
| `hourCycle` | Format vremena na satu: `h12` za 12-satni ili `h23` za 24-satni prikaz.        |

Pročitajte početne vrijednosti kad se stranica otvori. Kada se vrijednost
promijeni, upravitelj šalje događaj `wear-environment-change` na `window` s
ažuriranim objektom u `event.detail`.

Primjer u nastavku koristi most izravno. Za razliku od pomoćne funkcije,
`wearWebUi.getWearOSEnvironmentInfo()` vraća JSON niz. Raščlanite ga jednom;
događaj već sadrži objekt.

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

## Upravljanje skaliranjem stranice {#scaling}

BakaSU prema zadanim postavkama omogućuje skaliranje stranice na satovima. Ako
vaš raspored već stane na sat u izvornoj veličini, pozovite
`setScaleForWebViewEnable(false)`. Time se mjerilo postavlja na `1` i skriva
kontrola veličine stranice bez promjene uvećanja teksta. Proslijedite `true` ili
izostavite argument **kada koristite pomoćnu funkciju** da biste ponovno
omogućili skaliranje.

```javascript
// Izvorni most zahtijeva eksplicitnu boolean vrijednost.
window.wearWebUi?.setScaleForWebViewEnable?.(false);
```

## Ponovno postavljanje rotacijskog unosa {#rotary}

Nakon zatvaranja tog kliznog panela pozovite `resetRotaryTarget()` kako bi
sljedeće pomicanje krunice ili obruba bilo usmjereno na središte prikaza. Time
se poništava cilj unosa, ali ne i položaj pomicanja stranice.

```javascript
document.querySelector('dialog')?.addEventListener('close', () => {
  window.wearWebUi?.resetRotaryTarget?.();
});
```

Obje upravljačke pomoćne funkcije ne rade ništa na telefonima, u udaljenim
prikazima povezanim s drugim uređajem ni kada upravitelj nema odgovarajući API.
