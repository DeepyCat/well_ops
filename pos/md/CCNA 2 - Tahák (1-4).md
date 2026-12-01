# CCNA 2 – Tahák (Moduly 01–04)

## 1. Základní konfigurace a bootování (Modul 01)

### Postup spuštění (Switch Boot Sequence)
1. **POST:** Test hardwaru při zapnutí.
2. **Boot Loader:** Inicializace CPU, RAM a flash paměti.
3. **IOS:** Vyhledání a spuštění operačního systému z flash paměti.
4. **Konfigurace:** Načtení souboru `startup-config` (na switchích uložen jako `config.text` ve flash).

### Klíčové příkazy a pojmy
* `boot system flash:<soubor.bin>` – nastaví, jaký obraz IOS se má nabootovat.
* `show boot` – ověření proměnných pro bootování.
* **Loopback rozhraní:** Virtuální rozhraní na routeru (nikdy nespadne), slouží k testování a stabilizaci směrovacích protokolů.
* **Zabezpečený přístup:** Vždy preferovat **SSH** (šifrované) před **Telnetem** (nešifrovaný).
* **Filtrování výstupů (`|`):** Např. `show running-config | section line vty` (zobrazí jen konkrétní sekci).
* `show history` – vypíše historii posledních zadaných příkazů.

---

## 2. Koncepty přepínání a MAC tabulka (Modul 02)

* **CAM tabulka (MAC tabulka):** Paměť Content Addressable Memory ve switchi, která mapuje **MAC adresy na konkrétní fyzické porty** (výchozí doba uchování záznamu je **5 minut**).
* **Zpracování rámců:**
  * *Zdrojová MAC:* Pokud není v tabulce, switch ji zapíše spolu se vstupním portem. Pokud existuje, resetuje časovač.
  * *Cílová MAC (Unicast):* Pokud je v tabulce, pošle rámec jen na daný port. Pokud není (**Unknown Unicast**), rozešle ho na všechny porty kromě příchozího (**flooding**).
  * *Broadcast / Multicast:* Vždy se posílá na všechny porty kromě příchozího.
* **Metody přepínání:**
  1. **Store-and-forward:** Přijme celý rámec, zkontroluje chyby (FCS/CRC) a až pak odešle.
  2. **Cut-through:** Začne odesílat rámec okamžitě po přečtení cílové MAC adresy (rychlejší, bez kontroly chyb).
* **Domény a Duplex:**
  * Switch rozděluje **kolizní domény** (každý port = vlastní doména), ale tvoří jednu **broadcast doménu** (tu rozdělí až router).
  * **Full-duplex:** Obousměrná komunikace současně, úplně eliminuje kolize.

---

## 3. VLAN, Trunky a DTP (Modul 03)

* **VLAN (Virtual LAN):** Logické rozdělení sítě na vrstvě L2 (menší broadcast domény, vyšší bezpečnost).
* **Typy VLAN:**
  * *Default VLAN:* Výchozí VLAN 1.
  * *Data VLAN:* Běžný uživatelský provoz.
  * *Native VLAN:* Přenáší neoznačený (untagged) provoz přes trunk.
  * *Management VLAN:* Vzdálená správa switche (SSH/Telnet).
  * *Voice VLAN:* Oddělený provoz pro IP telefony.
* **IEEE 802.1Q:** Standard pro trunking – vkládá do ethernetového rámce **4bajtový VLAN tag**.
* **Rozsahy VLAN:** Normální (`1–1005`), Rozšířený (`1006–4094`).
* **VTP (VLAN Trunking Protocol):** Synchronizuje databázi VLAN mezi přepínači Cisco.
* **DTP (Dynamic Trunking Protocol):** Point-to-point protokol Cisco pro automatické vyjednání trunku mezi porty.

### Konfigurace VLAN a Trunků
| Úkon | Příkazy |
| :--- | :--- |
| **Vytvoření VLAN** | `vlan 10` -> `name Studenti` (nebo hromadně `vlan 10,20,30-35`) |
| **Access port** | `switchport mode access` -> `switchport access vlan 10` |
| **Trunk port** | `switchport mode trunk` -> `switchport trunk native vlan 99` -> `switchport trunk allowed vlan 10,20,99` |
| **Vypnutí DTP** | `switchport nonegotiate` (nutné při připojení k routeru nebo non-Cisco switchi) |
| **Dynamický trunk** | `switchport mode dynamic auto` (pasivně čeká na protistranu) |
| **Kontrola** | `show vlan`, `show interfaces trunk`, `show interfaces fa0/18 switchport`, `show dtp interfaces` |

---

## 4. Směrování mezi VLAN – Inter-VLAN Routing (Modul 04)

Zařízení v různých VLAN spolu nemohou komunikovat bez **3. síťové vrstvy (L3)**.

### Metody Inter-VLAN směrování
1. **Legacy Inter-VLAN:** Pro každou VLAN vede samostatný fyzický kabel ze switche do samostatného portu routeru (zastaralé, plýtvá porty).
2. **Router-on-a-Stick:** Jediný fyzický kabel (trunk) mezi switchem a routerem. Na routeru se vytvoří virtuální **podrozhraní (sub-interfaces)**.
3. **L3 Switch (SVI):** Přepínač vrstvy 3 směruje přímo interně pomocí virtuálních rozhraní *Switched Virtual Interfaces* (`interface vlan 10`).

### Konfigurace Router-on-a-Stick (na routeru)
```text
interface g0/0/0.10
 encapsulation dot1q 10
 ip address 192.168.10.1 255.255.255.0
!
interface g0/0/0.99
 encapsulation dot1q 99 native
 ip address 192.168.99.1 255.255.255.0
!
interface g0/0/0
 no shutdown
```
* **Verifikace:** `show ip route`, `show ip interface brief`.

---

## 5. Důležité soubory v paměti zařízení (Cisco IOS)

* **`vlan.dat` (uloženo ve `flash:`):** Databázový soubor obsahující informace o všech vytvořených normálních VLAN (`1–1005`) a nastavení VTP. *Pozor: Neukládá se do `startup-config`!*
  * Smazání při resetu switche: `delete flash:vlan.dat` (nebo `delete vlan.dat`).
* **`startup-config` / `config.text` (uloženo v `NVRAM` / `flash:`):** Konfigurační soubor, který se načítá při startu zařízení (`copy running-config startup-config`). Na switchích Catalyst je ve flash paměti uložen fyzicky pod názvem `config.text`.
  * Kompletní reset do továrního nastavení: `erase startup-config` + `delete vlan.dat` + `reload`.
* **`running-config` (uloženo v `RAM`):** Aktuálně běžící konfigurace v operační paměti. Při restartu bez uložení se ztratí.
* **`<obraz-ios>.bin` (uloženo ve `flash:`):** Samotný operační systém Cisco IOS, který se spouští během 3. fáze bootování.
