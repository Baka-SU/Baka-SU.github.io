---
sidebar: { group: KernelSU, order: 5 }
description: So rettest du ein Android-Gerät aus einer Bootloop, die durch das Flashen eines KernelSU-Boot-Images oder durch die Installation eines fehlerhaften Moduls verursacht wurde.
---

# Rettung aus der Bootloop

Bei einem Update können Situationen auftreten, in denen das Gerät „gebrickt“
ist. Theoretisch lässt es sich wiederherstellen, wenn du nur fastboot zum
Flashen der Boot-Partition verwendest oder inkompatible Module installierst, die
dazu führen, dass das Gerät beim Start scheitert – durch geeignete Maßnahmen ist
eine Wiederherstellung möglich. Dieses Dokument soll Notfallmethoden aufzeigen,
mit denen du ein „gebricktes“ Gerät wiederherstellen kannst.

## Brick durch Flashen der Boot-Partition

In KernelSU können die folgenden Situationen beim Flashen der Boot-Partition
einen Boot-Brick verursachen:

1. Du hast ein Boot-Image im falschen Format geflasht. Wenn das Boot-Format
   deines Geräts beispielsweise `gz` ist, du aber ein Image im Format `lz4`
   geflasht hast, startet das Gerät nicht.
2. Dein Gerät muss die AVB-Verifizierung deaktivieren, um korrekt zu starten;
   dafür ist normalerweise nötig, alle Daten vom Gerät zu löschen.
3. Dein Kernel enthält Fehler oder ist nicht mit dem Flash deines Geräts
   kompatibel.

Unabhängig von der Situation kannst du das Gerät wiederherstellen, indem du
**das Stock-Boot-Image flashst**. Deshalb empfehlen wir dir zu Beginn der
Installationsanleitung dringend, dein Stock-Boot vor dem Flashen zu sichern.
Wenn du keine Sicherung angelegt hast, kannst du das originale Werks-Boot von
anderen Nutzern mit demselben Gerät oder aus der offiziellen Firmware beziehen.

## Brick durch Module

Die Installation von Modulen kann eine der häufigsten Ursachen für das Bricken
deines Geräts sein, aber wir müssen dich ernsthaft warnen: **INSTALLIERE KEINE
MODULE AUS UNBEKANNTEN QUELLEN!** Da Module Root-Rechte besitzen, können sie
deinem Gerät irreversiblen Schaden zufügen!

### Normale Module

Wenn du ein Modul geflasht hast, das nachweislich sicher ist, aber dein Gerät
nicht mehr starten lässt, lässt sich diese Situation in KernelSU problemlos und
ohne Sorgen wiederherstellen. KernelSU verfügt über integrierte Mechanismen zur
Rettung deines Geräts, darunter:

#### Rettung durch Drücken der Lautstärke-nach-unten-Taste {#volume-down}

Du kannst versuchen, dein Gerät mit dem **Safe Mode** zu retten. Nach dem
Wechsel in den Safe Mode sind alle Module deaktiviert.

Es gibt zwei Möglichkeiten, den Safe Mode zu aktivieren:

1. Der integrierte Safe Mode einiger Systeme: Manche Systeme besitzen einen
   integrierten Safe Mode, der durch langes Drücken der
   Lautstärke-nach-unten-Taste erreichbar ist. In anderen Systemen (wie
   MIUI/HyperOS) kann der Safe Mode über die Recovery aktiviert werden. Wenn das
   System in seinen Safe Mode wechselt, wechselt auch KernelSU in diesen Modus
   und deaktiviert die Module automatisch.
2. Der integrierte Safe Mode von KernelSU: In diesem Fall musst du **nach dem
   ersten Boot-Bildschirm mehr als dreimal hintereinander die
   Lautstärke-nach-unten-Taste drücken**. Beachte: Drücken und Loslassen,
   Drücken und Loslassen, Drücken und Loslassen – nicht gedrückt halten.

Nach dem Wechsel in den Safe Mode sind alle Module auf der Seite „Module“ im
KernelSU-Manager deaktiviert. Du kannst jedoch weiterhin die Aktion
„Deinstallieren“ ausführen, um Module zu entfernen, die Probleme verursachen
könnten.

Der integrierte Safe Mode ist im Kernel implementiert, sodass keine wichtigen
Ereignisse durch Abfangen verloren gehen können. Bei Nicht-GKI-Kerneln kann
jedoch eine manuelle Code-Integration erforderlich sein. Orientier dich dazu an
der offiziellen Dokumentation.

<!-- warning -->

KernelSU registriert den Lautstärketasten-Listener während der Initialisierung
des Kernelmoduls (das im LKM-Modus geladen wird, wenn der Kernel den
init-Prozess ausführt) und deregistriert ihn in der Phase `on_post_fs_data` (vor
der Boot-Animation). Du musst den richtigen Zeitpunkt abpassen und nach dem
ersten Boot-Bildschirm schnell dreimal die Lautstärke-nach-unten-Taste drücken.
Wenn das Gerät schnell startet oder du nicht rechtzeitig drückst, wird der Safe
Mode möglicherweise nicht ausgelöst.

Wenn das Modul in initrc unvernünftigen Code schreibt, der das Gerät am Starten
hindert, wird dieser Code auch im Safe Mode ausgeführt.

<!-- /warning -->

#### Manuelle Rettung {#manual-rescue}

Wenn der Safe Mode das Problem nicht lösen kann, kannst du eine manuelle Rettung
versuchen. Wähle je nach Gerätezustand eine der folgenden Methoden.

**Methode 1: Module über ADB mit ksud verwalten**

Wenn du über ADB eine Root-Shell auf dem Gerät erhältst, kannst du das
Kommandozeilenwerkzeug `ksud` direkt verwenden, um das problematische Modul zu
deaktivieren oder zu deinstallieren:

<!-- tip -->

Nach dem Mounten der Partitionen `metadata` und `data` kannst du im
Recovery-Modus den Befehl `/data/adb/ksud` ausführen, um Module zu verwalten.

Da GKI-Geräte sich `init` teilen, wird das KernelSU-Kernelmodul auch im
Recovery-Modus geladen; du solltest die meisten Funktionen von `ksud` (etwa das
Setzen von Funktionen) normal verwenden können.

<!-- /tip -->

```
adb shell
su
ksud module list          # List all modules
ksud module disable <id>  # Disable problematic module
ksud module uninstall <id> # Or uninstall directly
reboot
```

**Methode 2: Manuelles Aufräumen über die Recovery**

Wenn du nicht ins System gelangen kannst (auch ADB keine Verbindung herstellen
kann), benötigst du ein Drittanbieter-Recovery (wie TWRP) auf dem Gerät.

Das Laden von Modulen durch KernelSU hängt von der init.rc-Injektionsdatei auf
der Kernel-Seite und dem ksud-Prozess im Userspace ab. Nach dem Löschen dieser
Dateien und einem Neustart lädt KernelSU keine Module mehr.

**Vorgehensweise:**

1. Starte die Recovery (z. B. TWRP).
2. Mounte die data-Partition:
   ```
   mount /data
   ```
   (Möglicherweise musst du die data-Partition zuerst entschlüsseln. Die genaue
   Vorgehensweise hängt vom Gerät und der Entschlüsselungsmethode ab.)
3. Lösche ksud, um das Laden von Modulen zu verhindern:
   ```
   rm -f /data/adb/ksud
   ```
4. (Optional) Mounte die metadata-Partition und lösche die vom Modul erzeugte
   init.rc-Injektionsdatei:
   ```
   mount /metadata
   rm -f /metadata/ksu/modules.rc
   rm -f /metadata/watchdog/ksu/modules.rc
   ```
5. Starte das Gerät neu:
   ```
   reboot
   ```

Nach dem Neustart überspringt KernelSU das Laden aller Module. Nach dem Eintritt
ins System kannst du den KernelSU-Manager erneut öffnen, um die Modulprobleme zu
beheben.

### Daten formatieren oder andere bösartige Module

Wenn die oben genannten Methoden dein Gerät nicht retten können, ist es sehr
wahrscheinlich, dass das von dir installierte Modul bösartige Vorgänge ausführt
oder dein Gerät auf andere Weise beschädigt hat. In diesem Fall gibt es nur zwei
Empfehlungen:

1. Lösche die Daten und flashe das offizielle System vollständig.
2. Wende dich an den Kundendienst.
