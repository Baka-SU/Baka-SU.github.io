---
sidebar: { group: "Razlike u odnosu na KernelSU", order: 10 }
description: Koristite BakaSU Manager uz druge kompatibilne upravitelje i saznajte što mijenja postavka CONFIG_KSU_MULTI_MANAGER_SUPPORT.
---

# Podrška za više upravitelja

Prema zadanim postavkama, BakaSU vam omogućuje korištenje **više upravitelja
istovremeno**.

Na primjer, ako već koristite službeni KernelSU upravitelj, možete uz njega
instalirati BakaSU upravitelj, a da pritom ne morate deinstalirati ili
onemogućiti izvornu aplikaciju.

Svi upravitelji koriste isti BakaSU upravljački program na razini jezgre (kernel
driver). Ako promijenite root dopuštenja za neku aplikaciju u jednom
upravitelju, ta se promjena primjenjuje u svim upraviteljima.

<!-- tip title -->

Kako BakaSU prijavljuje aktivnog upravitelja

Kada je instalirano više upravitelja, UAPI poziv koji korisničkom prostoru
(userspace) identificira upravitelja vraća podatke o **upravitelju kojeg ste
posljednjeg koristili**. Ako još niste otvorili nijednog upravitelja, vraća
podatke o **prvom upravitelju kojeg je upravljački program (driver) pronašao
tijekom pretraživanja**.

BakaSU ne obavještava korisnički prostor o tome je li učitljivi modul jezgre
(LKM) ugrađen. To pomaže spriječiti upravitelje trećih strana da od vas traže
ažuriranje ugrađenog LKM-a.

<!-- /tip -->

## Omogućeno {#enabled}

Zadržite zadanu postavku, `CONFIG_KSU_MULTI_MANAGER_SUPPORT=y`, ako želite
koristiti upravitelj koji nije BakaSU Manager.

Upravljački program prema zadanim postavkama prepoznaje certifikate za
potpisivanje aplikacija **BakaSU Manager**, **službeni KernelSU Manager** i
**KOWSU Manager**. Može prepoznati nekoliko odgovarajućih aplikacija
istovremeno.

<!-- warning title -->

Zahtjevi za potpisivanje za KernelSU

KernelSU potpisuje APK datoteku svog upravljačkog programa (managera) pomoću
2048-bitnog RSA ključa i koristi isključivo shemu potpisivanja APK-a v2 (APK
Signature Scheme v2). **Upravljački program možda neće podržavati upravljačke
aplikacije koje koriste drugu vrstu ili duljinu ključa, izostavljaju shemu v2
ili kombiniraju shemu v2 s nekom drugom shemom potpisivanja.**

<!-- /warning -->

U BakaSU Manageru možete konfigurirati jedan dodatni potpis pouzdanog
upravitelja. Kada jezgra (kernel) traži upravitelje, ona provjerava svaki APK
prema tom potpisu, kao i prema ugrađenim potpisima.

<!-- tip title -->

Provjera naziva paketa BakaSU

Omogućavanje podrške za više upravitelja (multi-manager support) ukida
ograničenje na fiksni skup naziva paketa upravitelja. To može povećati
sigurnosni rizik. **Omogućavanjem ove značajke potvrđujete da ste svjesni rizika
i preuzimate odgovornost za posljedice.**

<!-- /tip -->

## Onemogućeno {#disabled}

Ako održavate kernel i želite ograničiti pristup upravitelju na BakaSU Manager,
onemogućite ovu opciju.

Kada je `# CONFIG_KSU_MULTI_MANAGER_SUPPORT is not set`, upravljački program
provjerava samo naziv paketa i potpis aplikacije BakaSU Manager.

Upravitelji trećih strana mogu ostati instalirani, ali ih upravljački program
više ne prepoznaje kao upravitelje. Također, tijekom izvođenja nije moguće
dodati potpis upravitelja.

## Gdje to promijeniti {#configuration}

`CONFIG_KSU_MULTI_MANAGER_SUPPORT` je **opcija pri izgradnji** (build-time
option), a ne postavka unutar aplikacije za upravljanje.

U `menuconfigu` kernela idite na **KernelSU → Multi KernelSU manager support**.
Ovu opciju također možete postaviti u `defconfigu` svog kernela.

Postavljanje `CONFIG_KSU_DISABLE_MANAGER=y` **u potpunosti onemogućuje
otkrivanje APK-a upravitelja**. Podrška za više upravitelja tada nije dostupna.
