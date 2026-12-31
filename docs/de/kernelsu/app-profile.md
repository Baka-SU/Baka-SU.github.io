---
sidebar: { group: KernelSU, order: 5 }
description: Das App Profile beschränkt UID, GID, Gruppen, Capabilities und SELinux-Regeln von Root-Apps und steuert, ob Module für Apps ohne Root-Rechte ausgehängt werden.
---

# App Profile

Das App Profile ist ein von KernelSU bereitgestellter Mechanismus, mit dem sich
die Konfiguration verschiedener Apps anpassen lässt.

Für Apps mit Root-Berechtigungen (also Apps, die `su` verwenden können) wird das
App Profile auch als Root Profile bezeichnet. Es ermöglicht die Anpassung von
`uid`, `gid`, `groups`, `capabilities` und den `SELinux`-Regeln des Befehls `su`
und schränkt damit die Rechte des Root-Benutzers ein. Beispielsweise kannst du
Firewall-Apps nur Netzwerkberechtigungen gewähren und ihnen den Dateizugriff
verweigern oder Einfrier-Apps Shell-Berechtigungen statt vollständigem
Root-Zugriff geben: **Die Macht bleibt nach dem Prinzip der minimalen
Berechtigungen begrenzt.**

Bei gewöhnlichen Apps ohne Root-Berechtigungen kann das App Profile das
Verhalten des Kernels und des Modulsystems gegenüber diesen Apps steuern. So
kann es etwa festlegen, ob Änderungen durch Module wirksam werden sollen. Kernel
und Modulsystem können anhand dieser Konfiguration Entscheidungen treffen, etwa
Vorgänge ausführen, die dem „Verstecken“ ähneln.

## Root Profile

### UID, GID und Gruppen

Linux-Systeme kennen zwei Konzepte: Benutzer und Gruppen. Jeder Benutzer hat
eine Benutzer-ID (UID) und kann mehreren Gruppen angehören, die jeweils eine
eigene Gruppen-ID (GID) besitzen. Anhand dieser IDs werden Benutzer im System
identifiziert und es wird bestimmt, auf welche Systemressourcen sie zugreifen
dürfen.

Benutzer mit UID 0 werden als Root-Benutzer bezeichnet, Gruppen mit GID 0 als
Root-Gruppen. Die Root-Benutzergruppe besitzt in der Regel die höchsten
Systemrechte.

Im Android-System fungiert jede App als eigener Benutzer (außer bei gemeinsam
genutzten UIDs) mit einer eindeutigen UID. Beispielsweise steht `0` für den
Root-Benutzer, `1000` für `system`, `2000` für die ADB-Shell und UIDs von
`10000` bis `19999` stehen für gewöhnliche Apps.

<!-- info -->

Die hier genannte UID ist nicht dasselbe wie das Konzept mehrerer Benutzer oder
Arbeitsprofile im Android-System. Arbeitsprofile werden tatsächlich durch die
Aufteilung des UID-Bereichs umgesetzt. So steht beispielsweise 10000–19999 für
den Hauptbenutzer und 110000–119999 für ein Arbeitsprofil. Jede gewöhnliche App
darin hat ihre eigene eindeutige UID.

<!-- /info -->

Jede App kann mehreren Gruppen angehören, wobei die GID die primäre Gruppe
angibt, die üblicherweise mit der UID übereinstimmt. Weitere Gruppen werden als
zusätzliche Gruppen bezeichnet. Bestimmte Berechtigungen werden über Gruppen
gesteuert, etwa Netzwerkzugriff oder Bluetooth-Zugriff.

Wenn wir beispielsweise den Befehl `id` in der ADB-Shell ausführen, könnte die
Ausgabe so aussehen:

```sh
oriole:/ $ id
uid=2000(shell) gid=2000(shell) groups=2000(shell),1004(input),1007(log),1011(adb),1015(sdcard_rw),1028(sdcard_r),1078(ext_data_rw),1079(ext_obb_rw),3001(net_bt_admin),3002(net_bt),3003(inet),3006(net_bw_stats),3009(readproc),3011(uhid),3012(readtracefs) context=u:r:shell:s0
```

Hier ist die UID `2000` und die GID (ID der primären Gruppe) ebenfalls `2000`.
Zusätzlich gehört der Prozess mehreren Zusatzgruppen an, etwa `inet` (kann
`AF_INET`- und `AF_INET6`-Sockets erstellen) und `sdcard_rw`
(Lese-/Schreibzugriff auf die SD-Karte).

Das Root Profile von KernelSU ermöglicht die Anpassung von UID, GID und Gruppen
für den Root-Prozess nach der Ausführung von `su`. Beispielsweise kann das Root
Profile einer Root-App ihre UID auf `2000` setzen, sodass die App bei Verwendung
von `su` tatsächlich nur über Berechtigungen auf ADB-Shell-Niveau verfügt.
Außerdem kann die Gruppe `inet` entfernt werden, wodurch der Befehl `su` keinen
Netzwerkzugriff mehr erhält.

<!-- tip title -->

HINWEIS

Das App Profile steuert nur die Berechtigungen des Root-Prozesses nach der
Verwendung von `su` und nicht die eigentlichen Berechtigungen der App. Wenn eine
App Netzwerkzugriff angefordert hat, kann sie weiterhin auf das Netzwerk
zugreifen, auch ohne `su` zu verwenden. Das Entfernen der Gruppe `inet` aus `su`
verhindert nur den Netzwerkzugriff von `su`.

<!-- /tip -->

Das Root Profile wird im Kernel durchgesetzt und hängt nicht vom freiwilligen
Verhalten der Root-Apps ab, anders als beim Wechseln von Benutzern oder Gruppen
über `su`. Das Erteilen von `su`-Berechtigungen liegt vollständig in der Hand
des Benutzers und nicht des Entwicklers.

### Fähigkeiten

Capabilities sind ein Mechanismus zur Rechteaufteilung in Linux.

Zur Durchführung von Berechtigungsprüfungen unterscheiden traditionelle
`UNIX`-Implementierungen zwei Prozesskategorien: privilegierte Prozesse (deren
effektive Benutzer-ID `0` ist und die als Superuser oder Root bezeichnet werden)
und unprivilegierte Prozesse (deren effektive UID nicht null ist). Privilegierte
Prozesse umgehen alle Kernel-Berechtigungsprüfungen, während unprivilegierte
Prozesse vollständig anhand ihrer Prozessnachweise (üblicherweise effektive UID,
effektive GID und Liste der Zusatzgruppen) geprüft werden.

Seit Linux 2.2 unterteilt Linux die traditionell mit dem Superuser verbundenen
Rechte in einzelne Einheiten, sogenannte Capabilities, die unabhängig
voneinander aktiviert und deaktiviert werden können.

Jede Capability steht für eines oder mehrere Rechte. So steht
`CAP_DAC_READ_SEARCH` für die Fähigkeit, Berechtigungsprüfungen beim Lesen von
Dateien sowie für Lese- und Ausführungsrechte auf Verzeichnisse zu umgehen. Wenn
ein Benutzer mit effektiver UID `0` (Root-Benutzer) nicht über die Capability
`CAP_DAC_READ_SEARCH` oder eine höhere verfügt, bedeutet das, dass er selbst als
Root Dateien nicht frei lesen kann.

Das Root Profile von KernelSU ermöglicht die Anpassung der Capabilities des
Root-Prozesses nach der Ausführung von `su` und gewährt damit teilweise
„Root-Rechte“. Anders als bei der oben erwähnten UID und GID benötigen manche
Root-Apps eine UID von `0`, wenn sie `su` verwenden. In solchen Fällen kann die
Einschränkung der Capabilities dieses Root-Benutzers mit UID `0` die zulässigen
Vorgänge begrenzen.

<!-- tip title -->

DRINGENDE EMPFEHLUNG

Die [offizielle
Dokumentation](https://man7.org/linux/man-pages/man7/capabilities.7.html) zu
Linux-Capabilities erläutert ausführlich, welche Rechte die einzelnen
Capabilities gewähren. Wenn du Capabilities anpassen möchtest, solltest du
dieses Dokument unbedingt zuerst lesen.

<!-- /tip -->

### SELinux

SELinux ist ein leistungsfähiger Mechanismus für verbindliche Zugriffskontrolle
(Mandatory Access Control, MAC). Es folgt dem Prinzip der **standardmäßigen
Ablehnung**. Jede nicht ausdrücklich erlaubte Aktion wird abgelehnt.

SELinux kann in zwei globalen Modi betrieben werden:

1. Permissive-Modus: Ablehnungen werden protokolliert, aber nicht durchgesetzt.
2. Enforcing-Modus: Ablehnungen werden protokolliert und durchgesetzt.

<!-- warning -->

Moderne Android-Systeme verlassen sich stark auf SELinux, um die Sicherheit des
gesamten Systems zu gewährleisten. Es wird dringend empfohlen, keine angepassten
Systeme im „Permissive-Modus“ zu betreiben, da dieser gegenüber einem
vollständig offenen System keine nennenswerten Vorteile bietet.

<!-- /warning -->

Das vollständige Konzept von SELinux zu erklären, ist komplex und geht über den
Rahmen dieses Dokuments hinaus. Es empfiehlt sich, zunächst anhand der folgenden
Ressourcen zu verstehen, wie es funktioniert:

1. [Wikipedia](https://en.wikipedia.org/wiki/Security-Enhanced_Linux)
2. [Red Hat: What Is
   SELinux?](https://www.redhat.com/en/topics/linux/what-is-selinux)
3. [ArchLinux: SELinux](https://wiki.archlinux.org/title/SELinux)

Das Root Profile von KernelSU ermöglicht die Anpassung des SELinux-Kontexts des
Root-Prozesses nach der Ausführung von `su`. Für diesen Kontext können
spezifische Zugriffsregeln festgelegt werden, wodurch sich Root-Berechtigungen
fein granuliert steuern lassen.

In typischen Szenarien wechselt eine App bei der Ausführung von `su` den Prozess
in eine SELinux-Domäne mit **uneingeschränktem Zugriff**, etwa `u:r:ksu:s0`.
Über das Root Profile kann diese Domäne in eine benutzerdefinierte Domäne wie
`u:r:app1:s0` umgewandelt und es können eine Reihe von Regeln für diese Domäne
definiert werden:

```sh
type app1
enforce app1
typeattribute app1 mlstrustedsubject
allow app1 * * *
```

Beachte, dass die Regel `allow app1 * * *` nur zu Demonstrationszwecken dient.
In der Praxis sollte sie nicht umfassend eingesetzt werden, da sie sich kaum vom
Permissive-Modus unterscheidet.

### Rechteausweitung

Wenn das Root Profile nicht korrekt konfiguriert ist, kann es zu einer
Rechteausweitung kommen. Die durch das Root Profile auferlegten Beschränkungen
können unbeabsichtigt versagen.

Wenn du beispielsweise einem ADB-Shell-Benutzer Root-Berechtigungen gewährst
(ein häufiger Fall) und danach einer regulären App Root-Berechtigungen erteilst,
ihr Root Profile aber auf UID 2000 (die UID des ADB-Shell-Benutzers)
konfigurierst, kann die App durch zweimaliges Ausführen von `su` vollständigen
Root-Zugriff erlangen:

1. Bei der ersten Ausführung von `su` greift das App Profile und wechselt zu UID
   `2000` (ADB-Shell) statt zu `0` (Root).
2. Bei der zweiten Ausführung von `su` ist die UID `2000`, und da dem
   ADB-Shell-Benutzer mit UID `2000` in der Konfiguration Root-Zugriff gewährt
   wurde, erhält die App nun vollständige Root-Rechte.

<!-- tip title -->

Tipp

Du kannst das Flag `NO_NEW_PRIVS` in deinem benutzerdefinierten `App Profile`
aktivieren. Dadurch wird verhindert, dass der Prozess über den Befehl `su`
erneut Rechte erlangt und diese ausweitet.

Dieses Flag verhindert jedoch **nur**, dass KernelSU die Rechte des Prozesses
ausweitet; der Prozess kann weiterhin über andere Linux-Mechanismen entkommen.

Sei daher bei deinen Berechtigungseinstellungen sehr vorsichtig.

<!-- /tip -->

## Non-root profile

### Module aushängen

MetaModule bietet zwar einen systemlosen Mechanismus zum Ändern von
Systempartitionen. Einige Apps reagieren jedoch möglicherweise empfindlich auf
dieses Verhalten. In diesem Fall können wir die in diesen Apps gemounteten
Module entladen, indem wir die Option „Module aushängen“ setzen.

Zusätzlich bietet die Einstellungsoberfläche des KernelSU-Managers die Option
„Module standardmäßig aushängen“. Standardmäßig ist diese Option **aktiviert**,
was bedeutet, dass KernelSU oder einige Module die Module für diese App
aushängen, sofern keine anderen Einstellungen vorgenommen werden. Wenn du diese
Einstellung nicht bevorzugst oder sie sich auf bestimmte Apps auswirkt, hast du
folgende Möglichkeiten:

1. Lass die Option „Module standardmäßig aushängen“ aktiviert und deaktiviere
   die Option „Module aushängen“ im App Profile für Apps, die Module laden
   müssen, jeweils einzeln (wie eine „Positivliste“).
2. Deaktiviere die Option „Module standardmäßig aushängen“ und aktiviere die
   Option „Module aushängen“ im App Profile für Apps, die Module laden müssen,
   jeweils einzeln (wie eine „Sperrliste“).
