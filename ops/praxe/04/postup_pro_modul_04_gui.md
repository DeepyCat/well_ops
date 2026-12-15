# Modul 04 – Návod krok za krokem v GUI (Active Directory, skupiny, uživatelé, sdílení a klient)

> **Důležité upozornění:** V celém návodu nahraďte zástupný text **`<prijmeni>`** svým vlastním příjmením bez diakritiky (např. `novak.cyberschool.internal`). Všechny kroky na řadiči domény (**SRV1-DC**) provádějte pod účtem **`Administrator`**.

---

## Krok 1: Vytvoření struktury organizačních jednotek (OU)

1. Na serveru **SRV1-DC** otevřete **Server Manager → Tools → Active Directory Users and Computers** (nebo stiskněte `Win + R` a spusťte `dsa.msc`).
2. V levém stromu klikněte pravým tlačítkem na název své domény **`<prijmeni>.cyberschool.internal`** → **New → Organizational Unit**.
3. Zadejte název **`Skola`** (nechte zaškrtnutou volbu *Protect container from accidental deletion*) a potvrďte **OK**.
4. Klikněte pravým tlačítkem na nově vytvořenou OU **`Skola`** → **New → Organizational Unit** a postupně v ní vytvořte těchto **5 hlavních složek** (vše bez diakritiky):
   * `Zamestnanci`
   * `Studenti`
   * `Pocitace`
   * `Skupiny`
   * `Sluzebni-ucty`
5. Nyní vytvořte podřízené OU uvnitř hlavních složek:
   * Klikněte pravým tlačítkem na **`Zamestnanci`** → **New → Organizational Unit** a postupně vytvořte:
     * `Ucitele`
     * `Vedeni`
     * `THP`
   * Klikněte pravým tlačítkem na **`Studenti`** → **New → Organizational Unit** a postupně vytvořte:
     * `Gymnazium-8lete`
     * `Gymnazium-4lete`
     * `Elektrotechnika`
     * `Informatika`
   * Klikněte pravým tlačítkem na **`Pocitace`** → **New → Organizational Unit** a postupně vytvořte:
     * `Servery` *(pozor na množné číslo)*
     * `Klienti-Ucebny`
     * `Klienti-Kancelare`

**Kontrola:** Pod `Skola` máte celkem **15 podřízených OU** (dohromady 16 OU).

---

## Krok 2: Vytvoření 14 bezpečnostních skupin a nastavení vnoření

1. V levém stromu klikněte na OU **`Skola\Skupiny`**.
2. V pravém panelu klikněte pravým tlačítkem → **New → Group**.
3. U každé skupiny ponechte výchozí nastavení:
   * **Group scope:** `Global`
   * **Group type:** `Security`
4. Postupně vytvořte těchto **14 skupin**:
   * `GG_Studenti`
   * `GG_Studenti_G8`
   * `GG_Studenti_G4`
   * `GG_Studenti_EL`
   * `GG_Studenti_IT`
   * `GG_Ucitele`
   * `GG_Zamestnanci`
   * `GG_Vedeni`
   * `GG_THP`
   * `GG_Sekretariat`
   * `GG_PK_Matematika`
   * `GG_PK_Informatika`
   * `GG_PK_Jazyky`
   * `GG_IT-Sprava`
5. **Nastavení vnoření souhrnných skupin (vše v `Skola\Skupiny`):**
   * Dvakrát klikněte na **`GG_Studenti`** → přepněte se na záložku **Members** → klikněte na **Add...**
   * Do pole napište: `GG_Studenti_G8; GG_Studenti_G4; GG_Studenti_EL; GG_Studenti_IT`
   * Klikněte na **Check Names** (názvy se podtrhnou) a potvrďte **OK → OK**.
   * Dvakrát klikněte na **`GG_Zamestnanci`** → přepněte se na záložku **Members** → klikněte na **Add...**
   * Do pole napište: `GG_Ucitele; GG_THP; GG_Vedeni`
   * Klikněte na **Check Names** a potvrďte **OK → OK**.

*(Poznámka: Skupiny `GG_PK_Jazyky` a `GG_IT-Sprava` zůstávají zatím prázdné jako rezerva.)*

---

## Krok 3: Vytvoření a zabezpečení sdílených složek `C:\home` a `C:\profiles`

### 3A. Složka `C:\home` (skryté sdílení `home$`)
1. Otevřete **Průzkumník souborů (File Explorer)**, přejděte na disk **`C:\`** a vytvořte novou složku **`home`**.
2. Klikněte pravým tlačítkem na **`C:\home`** → **Properties** → záložka **Sharing** → **Advanced Sharing...**
3. Zaškrtněte **Share this folder** a do **Share name** napište **`home$`** (znak `$` na konci zajistí, že sdílení bude skryté).
4. Klikněte na tlačítko **Permissions**:
   * Označte **`Everyone`** a klikněte na **Remove**.
   * Klikněte na **Add...**, napište `Authenticated Users`, klikněte na **Check Names** → **OK**.
   * U **`Authenticated Users`** zaškrtněte **Full Control** (Allow) a potvrďte **OK → OK**.
5. Přepněte se na záložku **Security** → klikněte na tlačítko **Advanced** dole:
   * Klikněte na **Disable inheritance** (Zakázat dědičnost) → zvolte **Convert inherited permissions into explicit permissions on this object**.
   * Označte oba řádky se skupinou **`Users`** a klikněte na **Remove** (odeberte i případný `CREATOR OWNER`, pokud tam je).
   * Klikněte na **Add** → nahoře klikněte na **Select a principal** → napište `Authenticated Users` → **Check Names** → **OK**.
   * V okně *Permission Entry* nastavte:
     * **Applies to:** **`This folder only`**
     * **Basic permissions:** nechte zaškrtnuté pouze **Read & execute**, **List folder contents** a **Read**.
   * Potvrďte **OK → Apply → OK → Close**.

### 3B. Složka `C:\profiles` (skryté sdílení `profiles$`)
1. Na disku **`C:\`** vytvořte novou složku **`profiles`**.
2. Klikněte pravým tlačítkem na **`C:\profiles`** → **Properties** → záložka **Sharing** → **Advanced Sharing...**
3. Zaškrtněte **Share this folder** a do **Share name** napište **`profiles$`**.
4. Klikněte na **Permissions**:
   * Odeberte **`Everyone`** (**Remove**).
   * Přidejte **`Authenticated Users`** (**Add...** → `Authenticated Users` → **Check Names** → **OK**) a zaškrtněte **Full Control** → **OK → OK**.
5. Přepněte se na záložku **Security** → klikněte na **Advanced**:
   * Klikněte na **Disable inheritance** → **Convert inherited permissions into explicit permissions on this object**.
   * Odeberte oba záznamy skupiny **`Users`** (**Remove**).
   * Záznam **`CREATOR OWNER`** (Full control, *Subfolders and files only*) zde **ponechte** (pokud by chyběl, přidejte ho s oprávněním *Full control* a rozsahem *Subfolders and files only*).
   * Klikněte na **Add** → **Select a principal** → napište `Authenticated Users` → **Check Names** → **OK**.
   * V okně *Permission Entry* nastavte:
     * **Applies to:** **`This folder only`**
     * Klikněte vpravo na **Show advanced permissions** a zaškrtněte **pouze** tyto dvě položky:
       * **List folder / read data**
       * **Create folders / append data**
   * Potvrďte **OK → Apply → OK → Close**.

**Kontrola:** Zadejte do adresního řádku Průzkumníka `\\SRV1-DC\home$` a `\\SRV1-DC\profiles$` — obě složky se musí otevřít bez chyby oprávnění.

---

## Krok 4: Vytvoření 10 uživatelských účtů, členství ve skupinách a profilů

1. V konzoli **Active Directory Users and Computers** otevřete vždy cílovou OU podle tabulky níže.
2. Klikněte pravým tlačítkem do pravého panelu → **New → User**:
   * **First name**, **Last name** a **Full name:** pište **s diakritikou** (např. `Jana Nováková`).
   * **User logon name:** pište **bez diakritiky** (např. `jana.teacher`). Ověřte, že za `@` je vybráno `<prijmeni>.cyberschool.internal`.
   * Klikněte na **Next**.
3. Na obrazovce s heslem:
   * Zadejte heslo: **`Pa55w.rd`** (do obou polí).
   * **Odškrtněte** volbu *User must change password at next logon*.
   * Klikněte na **Next → Finish**.
4. Dvakrát klikněte na nově vytvořený účet a nastavte dvě záložky:
   * **Záložka `Member Of`:** Klikněte na **Add...**, zadejte názvy skupin z tabulky níže (žáky přidávejte **jen** do jejich oborové skupiny `GG_Studenti_...`, do `GG_Studenti` se dostanou automaticky díky vnoření), klikněte na **Check Names** → **OK**.
   * **Záložka `Profile`:**
     * **Profile path:** `\\SRV1-DC\profiles$\%username%`
     * **Home folder:** vyberte **Connect**, zvolte písmeno jednotky **`H:`** a do pole **To:** zadejte `\\SRV1-DC\home$\%username%`
     * Potvrďte **OK** (Windows automaticky nahradí `%username%` za přihlašovací jméno a založí složku v `C:\home`).

### Tabulka všech 10 uživatelských účtů

| Cílová OU (`Skola\...`) | First name | Last name | Full name | User logon name | Přímé členství ve skupinách (`Member Of`) |
|---|---|---|---|---|---|
| `Zamestnanci\Ucitele` | Jana | Nováková | Jana Nováková | `jana.teacher` | `GG_Ucitele`, `GG_PK_Informatika` |
| `Zamestnanci\Ucitele` | Petr | Dvořák | Petr Dvořák | `petr.teacher` | `GG_Ucitele`, `GG_PK_Matematika` |
| `Zamestnanci\Vedeni` | Karel | Dlouhý | Karel Dlouhý | `karel.zamestnanec` | `GG_Vedeni` |
| `Zamestnanci\THP` | Marie | Kučerová | Marie Kučerová | `marie.zamestnanec` | `GG_THP`, `GG_Sekretariat` |
| `Studenti\Gymnazium-8lete` | Lucie | Horáková | Lucie Horáková | `lucie.student` | `GG_Studenti_G8` |
| `Studenti\Gymnazium-8lete` | Ondřej | Malý | Ondřej Malý | `ondrej.student` | `GG_Studenti_G8` |
| `Studenti\Gymnazium-4lete` | Adam | Beneš | Adam Beneš | `adam.student` | `GG_Studenti_G4` |
| `Studenti\Gymnazium-4lete` | Klára | Veselá | Klára Veselá | `klara.student` | `GG_Studenti_G4` |
| `Studenti\Elektrotechnika` | Tomáš | Král | Tomáš Král | `tomas.student` | `GG_Studenti_EL` |
| `Studenti\Informatika` | Eva | Svobodová | Eva Svobodová | `eva.student` | `GG_Studenti_IT` |

**Kontrola:** Ve složce `C:\home` na serveru se automaticky vytvořilo **10 podsložek** pojmenovaných podle přihlašovacích jmen (`jana.teacher`, `eva.student` atd.).

---

## Krok 5: Připojení klienta `PC1-WIN` do domény a přesun do OU

1. Přepněte se na klientský počítač **PC1-WIN**.
2. Stiskněte `Win + R`, napište **`sysdm.cpl`** a stiskněte **Enter** (nebo otevřete *Nastavení → Systém → O systému → Doména nebo pracovní skupina*).
3. Na záložce **Computer Name** (Název počítače) klikněte na tlačítko **Change...** (Změnit...).
4. V sekci *Member of* vyberte **Domain**, napište **`<prijmeni>.cyberschool.internal`** a klikněte na **OK**.
5. Zadejte přihlašovací údaje doménového správce:
   * **User name:** `Administrator` (případně `Administrator@<prijmeni>.cyberschool.internal`)
   * **Password:** heslo administrátora domény
6. Po zobrazení uvítací hlášky *Welcome to the `<prijmeni>.cyberschool.internal` domain* potvrďte **OK** a počítač **restartujte**.
7. Vraťte se na server **SRV1-DC** do konzole **Active Directory Users and Computers**:
   * Klikněte v levém stromu na výchozí kontejner **`Computers`**.
   * Klikněte pravým tlačítkem na počítač **`PC1-WIN`** → **Move...**
   * V stromové struktuře rozbalte **`Skola → Pocitace`**, označte **`Klienti-Ucebny`** a potvrďte **OK**.

---

## Krok 6: Finální funkční test na klientovi (`PC1-WIN`)

1. Na přihlašovací obrazovce **PC1-WIN** klikněte vlevo dole na **Other user** (Jiný uživatel).
2. Přihlaste se jako žákyně Eva Svobodová:
   * **User name:** `eva.student@<prijmeni>.cyberschool.internal`
   * **Password:** `Pa55w.rd`
3. Po načtení plochy otevřete **Tento počítač (This PC)** a ověřte, že vidíte připojenou síťovou jednotku **`H:`** (`\\SRV1-DC\home$\eva.student`). Zkuste v ní vytvořit testovací textový soubor.
4. Vytvořte testovací soubor také na **Ploše** a poté se z Windows **odhlaste** (*Start → ikona uživatele → Sign out*).
5. Na serveru **SRV1-DC** otevřete složku **`C:\profiles`** — musí se v ní automaticky objevit složka **`eva.student.V6`** (důkaz, že kočovný profil funguje).