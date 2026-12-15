/**
 * Modul 04: Active Directory – Návod krok za krokem v GUI
 * Zdroj: ops/praxe/04/postup_pro_modul_04_gui.md
 */
window.OPS_MODULE_TASKS = window.OPS_MODULE_TASKS || {};

window.OPS_MODULE_TASKS["04"] = [
  {
    id: "gui-step-1-ou",
    title: "Krok 1: Vytvoření struktury organizačních jednotek (OU)",
    forVMs: ["SRV1-DC"],
    what: () => `
      <div class="nic-warning-banner">
        <div class="nic-warning-title">
          <span>Důležité upozornění</span>
        </div>
        <div class="nic-warning-text">
          V celém návodu nahraďte zástupný text <code>&lt;prijmeni&gt;</code> svým vlastním příjmením bez diakritiky (např. <code>novak.cyberschool.internal</code>).
          Všechny kroky na řadiči domény (<strong>SRV1-DC</strong>) provádějte pod účtem <code>Administrator</code>.
        </div>
      </div>
      <ol>
        <li>Na serveru <strong>SRV1-DC</strong> otevřete <strong>Server Manager &rarr; Tools &rarr; Active Directory Users and Computers</strong> (nebo stiskněte <code>Win + R</code> a spusťte <code>dsa.msc</code>).</li>
        <li>V levém stromu klikněte pravým tlačítkem na název své domény <code>&lt;prijmeni&gt;.cyberschool.internal</code> &rarr; <strong>New &rarr; Organizational Unit</strong>.</li>
        <li>Zadejte název <code>Skola</code> (nechte zaškrtnutou volbu <em>Protect container from accidental deletion</em>) a potvrďte <strong>OK</strong>.</li>
        <li>Klikněte pravým tlačítkem na nově vytvořenou OU <code>Skola</code> &rarr; <strong>New &rarr; Organizational Unit</strong> a postupně v ní vytvořte těchto <strong>5 hlavních složek</strong> (vše bez diakritiky):
          <ul>
            <li><code>Zamestnanci</code></li>
            <li><code>Studenti</code></li>
            <li><code>Pocitace</code></li>
            <li><code>Skupiny</code></li>
            <li><code>Sluzebni-ucty</code></li>
          </ul>
        </li>
        <li>Nyní vytvořte podřízené OU uvnitř hlavních složek:
          <ul>
            <li>Klikněte pravým tlačítkem na <code>Zamestnanci</code> &rarr; <strong>New &rarr; Organizational Unit</strong> a postupně vytvořte: <code>Ucitele</code>, <code>Vedeni</code>, <code>THP</code></li>
            <li>Klikněte pravým tlačítkem na <code>Studenti</code> &rarr; <strong>New &rarr; Organizational Unit</strong> a postupně vytvořte: <code>Gymnazium-8lete</code>, <code>Gymnazium-4lete</code>, <code>Elektrotechnika</code>, <code>Informatika</code></li>
            <li>Klikněte pravým tlačítkem na <code>Pocitace</code> &rarr; <strong>New &rarr; Organizational Unit</strong> a postupně vytvořte: <code>Servery</code> <em>(pozor na množné číslo)</em>, <code>Klienti-Ucebny</code>, <code>Klienti-Kancelare</code></li>
          </ul>
        </li>
      </ol>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "Pod Skola máte celkem 15 podřízených OU (dohromady 16 OU)."
  },
  {
    id: "gui-step-2-groups",
    title: "Krok 2: Vytvoření 14 bezpečnostních skupin a nastavení vnoření",
    forVMs: ["SRV1-DC"],
    what: () => `
      <ol>
        <li>V levém stromu klikněte na OU <code>Skola\\Skupiny</code>.</li>
        <li>V pravém panelu klikněte pravým tlačítkem &rarr; <strong>New &rarr; Group</strong>.</li>
        <li>U každé skupiny ponechte výchozí nastavení:
          <ul>
            <li><strong>Group scope:</strong> <code>Global</code></li>
            <li><strong>Group type:</strong> <code>Security</code></li>
          </ul>
        </li>
        <li>Postupně vytvořte těchto <strong>14 skupin</strong>:
          <ul>
            <li><code>GG_Studenti</code></li>
            <li><code>GG_Studenti_G8</code></li>
            <li><code>GG_Studenti_G4</code></li>
            <li><code>GG_Studenti_EL</code></li>
            <li><code>GG_Studenti_IT</code></li>
            <li><code>GG_Ucitele</code></li>
            <li><code>GG_Zamestnanci</code></li>
            <li><code>GG_Vedeni</code></li>
            <li><code>GG_THP</code></li>
            <li><code>GG_Sekretariat</code></li>
            <li><code>GG_PK_Matematika</code></li>
            <li><code>GG_PK_Informatika</code></li>
            <li><code>GG_PK_Jazyky</code></li>
            <li><code>GG_IT-Sprava</code></li>
          </ul>
        </li>
        <li><strong>Nastavení vnoření souhrnných skupin (vše v <code>Skola\\Skupiny</code>):</strong>
          <ul>
            <li>Dvakrát klikněte na <code>GG_Studenti</code> &rarr; přepněte se na záložku <strong>Members</strong> &rarr; klikněte na <strong>Add...</strong></li>
            <li>Do pole napište: <code>GG_Studenti_G8; GG_Studenti_G4; GG_Studenti_EL; GG_Studenti_IT</code></li>
            <li>Klikněte na <strong>Check Names</strong> (názvy se podtrhnou) a potvrďte <strong>OK &rarr; OK</strong>.</li>
            <li>Dvakrát klikněte na <code>GG_Zamestnanci</code> &rarr; přepněte se na záložku <strong>Members</strong> &rarr; klikněte na <strong>Add...</strong></li>
            <li>Do pole napište: <code>GG_Ucitele; GG_THP; GG_Vedeni</code></li>
            <li>Klikněte na <strong>Check Names</strong> a potvrďte <strong>OK &rarr; OK</strong>.</li>
          </ul>
        </li>
      </ol>
      <p><em>Poznámka: Skupiny <code>GG_PK_Jazyky</code> a <code>GG_IT-Sprava</code> zůstávají zatím prázdné jako rezerva.</em></p>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "V Skola\\Skupiny je 14 bezpečnostních skupin typu Global/Security a skupiny GG_Studenti a GG_Zamestnanci obsahují příslušné podskupiny."
  },
  {
    id: "gui-step-3-shares",
    title: "Krok 3: Vytvoření a zabezpečení sdílených složek C:\\home a C:\\profiles",
    forVMs: ["SRV1-DC"],
    what: () => `
      <h3>3A. Složka <code>C:\\home</code> (skryté sdílení <code>home$</code>)</h3>
      <ol>
        <li>Otevřete <strong>Průzkumník souborů (File Explorer)</strong>, přejděte na disk <code>C:\\</code> a vytvořte novou složku <code>home</code>.</li>
        <li>Klikněte pravým tlačítkem na <code>C:\\home</code> &rarr; <strong>Properties</strong> &rarr; záložka <strong>Sharing</strong> &rarr; <strong>Advanced Sharing...</strong></li>
        <li>Zaškrtněte <strong>Share this folder</strong> a do <strong>Share name</strong> napište <code>home$</code> (znak <code>$</code> na konci zajistí, že sdílení bude skryté).</li>
        <li>Klikněte na tlačítko <strong>Permissions</strong>:
          <ul>
            <li>Označte <code>Everyone</code> a klikněte na <strong>Remove</strong>.</li>
            <li>Klikněte na <strong>Add...</strong>, napište <code>Authenticated Users</code>, klikněte na <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
            <li>U <code>Authenticated Users</code> zaškrtněte <strong>Full Control</strong> (Allow) a potvrďte <strong>OK &rarr; OK</strong>.</li>
          </ul>
        </li>
        <li>Přepněte se na záložku <strong>Security</strong> &rarr; klikněte na tlačítko <strong>Advanced</strong> dole:
          <ul>
            <li>Klikněte na <strong>Disable inheritance</strong> (Zakázat dědičnost) &rarr; zvolte <strong>Convert inherited permissions into explicit permissions on this object</strong>.</li>
            <li>Označte oba řádky se skupinou <code>Users</code> a klikněte na <strong>Remove</strong> (odeberte i případný <code>CREATOR OWNER</code>, pokud tam je).</li>
            <li>Klikněte na <strong>Add</strong> &rarr; nahoře klikněte na <strong>Select a principal</strong> &rarr; napište <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
            <li>V okně <em>Permission Entry</em> nastavte:
              <ul>
                <li><strong>Applies to:</strong> <code>This folder only</code></li>
                <li><strong>Basic permissions:</strong> nechte zaškrtnuté pouze <strong>Read &amp; execute</strong>, <strong>List folder contents</strong> a <strong>Read</strong>.</li>
              </ul>
            </li>
            <li>Potvrďte <strong>OK &rarr; Apply &rarr; OK &rarr; Close</strong>.</li>
          </ul>
        </li>
      </ol>

      <h3>3B. Složka <code>C:\\profiles</code> (skryté sdílení <code>profiles$</code>)</h3>
      <ol>
        <li>Na disku <code>C:\\</code> vytvořte novou složku <code>profiles</code>.</li>
        <li>Klikněte pravým tlačítkem na <code>C:\\profiles</code> &rarr; <strong>Properties</strong> &rarr; záložka <strong>Sharing</strong> &rarr; <strong>Advanced Sharing...</strong></li>
        <li>Zaškrtněte <strong>Share this folder</strong> a do <strong>Share name</strong> napište <code>profiles$</code>.</li>
        <li>Klikněte na <strong>Permissions</strong>:
          <ul>
            <li>Odeberte <code>Everyone</code> (<strong>Remove</strong>).</li>
            <li>Přidejte <code>Authenticated Users</code> (<strong>Add...</strong> &rarr; <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>) a zaškrtněte <strong>Full Control</strong> &rarr; <strong>OK &rarr; OK</strong>.</li>
          </ul>
        </li>
        <li>Přepněte se na záložku <strong>Security</strong> &rarr; klikněte na <strong>Advanced</strong>:
          <ul>
            <li>Klikněte na <strong>Disable inheritance</strong> &rarr; <strong>Convert inherited permissions into explicit permissions on this object</strong>.</li>
            <li>Odeberte oba záznamy skupiny <code>Users</code> (<strong>Remove</strong>).</li>
            <li>Záznam <code>CREATOR OWNER</code> (Full control, <em>Subfolders and files only</em>) zde <strong>ponechte</strong> (pokud by chyběl, přidejte ho s oprávněním <em>Full control</em> a rozsahem <em>Subfolders and files only</em>).</li>
            <li>Klikněte na <strong>Add</strong> &rarr; <strong>Select a principal</strong> &rarr; napište <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
            <li>V okně <em>Permission Entry</em> nastavte:
              <ul>
                <li><strong>Applies to:</strong> <code>This folder only</code></li>
                <li>Klikněte vpravo na <strong>Show advanced permissions</strong> a zaškrtněte <strong>pouze</strong> tyto dvě položky: <strong>List folder / read data</strong> a <strong>Create folders / append data</strong>.</li>
              </ul>
            </li>
            <li>Potvrďte <strong>OK &rarr; Apply &rarr; OK &rarr; Close</strong>.</li>
          </ul>
        </li>
      </ol>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "Zadejte do adresního řádku Průzkumníka \\\\SRV1-DC\\home$ a \\\\SRV1-DC\\profiles$ — obě složky se musí otevřít bez chyby oprávnění."
  },
  {
    id: "gui-step-4-users",
    title: "Krok 4: Vytvoření 10 uživatelských účtů, členství ve skupinách a profilů",
    forVMs: ["SRV1-DC"],
    what: () => `
      <ol>
        <li>V konzoli <strong>Active Directory Users and Computers</strong> otevřete vždy cílovou OU podle tabulky níže.</li>
        <li>Klikněte pravým tlačítkem do pravého panelu &rarr; <strong>New &rarr; User</strong>:
          <ul>
            <li><strong>First name</strong>, <strong>Last name</strong> a <strong>Full name:</strong> pište <strong>s diakritikou</strong> (např. <code>Jana Nováková</code>).</li>
            <li><strong>User logon name:</strong> pište <strong>bez diakritiky</strong> (např. <code>jana.teacher</code>). Ověřte, že za <code>@</code> je vybráno <code>&lt;prijmeni&gt;.cyberschool.internal</code>.</li>
            <li>Klikněte na <strong>Next</strong>.</li>
          </ul>
        </li>
        <li>Na obrazovce s heslem:
          <ul>
            <li>Zadejte heslo: <code>Pa55w.rd</code> (do obou polí).</li>
            <li><strong>Odškrtněte</strong> volbu <em>User must change password at next logon</em>.</li>
            <li>Klikněte na <strong>Next &rarr; Finish</strong>.</li>
          </ul>
        </li>
        <li>Dvakrát klikněte na nově vytvořený účet a nastavte dvě záložky:
          <ul>
            <li><strong>Záložka <code>Member Of</code>:</strong> Klikněte na <strong>Add...</strong>, zadejte názvy skupin z tabulky níže (žáky přidávejte <strong>jen</strong> do jejich oborové skupiny <code>GG_Studenti_...</code>, do <code>GG_Studenti</code> se dostanou automaticky díky vnoření), klikněte na <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
            <li><strong>Záložka <code>Profile</code>:</strong>
              <ul>
                <li><strong>Profile path:</strong> <code>\\\\SRV1-DC\\profiles$\\%username%</code></li>
                <li><strong>Home folder:</strong> vyberte <strong>Connect</strong>, zvolte písmeno jednotky <code>H:</code> a do pole <strong>To:</strong> zadejte <code>\\\\SRV1-DC\\home$\\%username%</code></li>
                <li>Potvrďte <strong>OK</strong> (Windows automaticky nahradí <code>%username%</code> za přihlašovací jméno a založí složku v <code>C:\\home</code>).</li>
              </ul>
            </li>
          </ul>
        </li>
      </ol>

      <h3>Tabulka všech 10 uživatelských účtů</h3>
      <div class="params-table-wrapper">
        <table class="params-table">
          <thead>
            <tr>
              <th>Cílová OU (<code>Skola\\...</code>)</th>
              <th>First name</th>
              <th>Last name</th>
              <th>Full name</th>
              <th>User logon name</th>
              <th>Přímé členství (<code>Member Of</code>)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>Zamestnanci\\Ucitele</code></td><td>Jana</td><td>Nováková</td><td>Jana Nováková</td><td><code>jana.teacher</code></td><td><code>GG_Ucitele</code>, <code>GG_PK_Informatika</code></td></tr>
            <tr><td><code>Zamestnanci\\Ucitele</code></td><td>Petr</td><td>Dvořák</td><td>Petr Dvořák</td><td><code>petr.teacher</code></td><td><code>GG_Ucitele</code>, <code>GG_PK_Matematika</code></td></tr>
            <tr><td><code>Zamestnanci\\Vedeni</code></td><td>Karel</td><td>Dlouhý</td><td>Karel Dlouhý</td><td><code>karel.zamestnanec</code></td><td><code>GG_Vedeni</code></td></tr>
            <tr><td><code>Zamestnanci\\THP</code></td><td>Marie</td><td>Kučerová</td><td>Marie Kučerová</td><td><code>marie.zamestnanec</code></td><td><code>GG_THP</code>, <code>GG_Sekretariat</code></td></tr>
            <tr><td><code>Studenti\\Gymnazium-8lete</code></td><td>Lucie</td><td>Horáková</td><td>Lucie Horáková</td><td><code>lucie.student</code></td><td><code>GG_Studenti_G8</code></td></tr>
            <tr><td><code>Studenti\\Gymnazium-8lete</code></td><td>Ondřej</td><td>Malý</td><td>Ondřej Malý</td><td><code>ondrej.student</code></td><td><code>GG_Studenti_G8</code></td></tr>
            <tr><td><code>Studenti\\Gymnazium-4lete</code></td><td>Adam</td><td>Beneš</td><td>Adam Beneš</td><td><code>adam.student</code></td><td><code>GG_Studenti_G4</code></td></tr>
            <tr><td><code>Studenti\\Gymnazium-4lete</code></td><td>Klára</td><td>Veselá</td><td>Klára Veselá</td><td><code>klara.student</code></td><td><code>GG_Studenti_G4</code></td></tr>
            <tr><td><code>Studenti\\Elektrotechnika</code></td><td>Tomáš</td><td>Král</td><td>Tomáš Král</td><td><code>tomas.student</code></td><td><code>GG_Studenti_EL</code></td></tr>
            <tr><td><code>Studenti\\Informatika</code></td><td>Eva</td><td>Svobodová</td><td>Eva Svobodová</td><td><code>eva.student</code></td><td><code>GG_Studenti_IT</code></td></tr>
          </tbody>
        </table>
      </div>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "Ve složce C:\\home na serveru se automaticky vytvořilo 10 podsložek pojmenovaných podle přihlašovacích jmen (jana.teacher, eva.student atd.)."
  },
  {
    id: "gui-step-5-domain-join",
    title: "Krok 5: Připojení klienta PC1-WIN do domény a přesun do OU",
    forVMs: ["PC1-WIN", "SRV1-DC"],
    what: () => `
      <ol>
        <li>Přepněte se na klientský počítač <strong>PC1-WIN</strong>.</li>
        <li>Stiskněte <code>Win + R</code>, napište <code>sysdm.cpl</code> a stiskněte <strong>Enter</strong> (nebo otevřete <em>Nastavení &rarr; Systém &rarr; O systému &rarr; Doména nebo pracovní skupina</em>).</li>
        <li>Na záložce <strong>Computer Name</strong> (Název počítače) klikněte na tlačítko <strong>Change...</strong> (Změnit...).</li>
        <li>V sekci <em>Member of</em> vyberte <strong>Domain</strong>, napište <code>&lt;prijmeni&gt;.cyberschool.internal</code> a klikněte na <strong>OK</strong>.</li>
        <li>Zadejte přihlašovací údaje doménového správce:
          <ul>
            <li><strong>User name:</strong> <code>Administrator</code> (případně <code>Administrator@&lt;prijmeni&gt;.cyberschool.internal</code>)</li>
            <li><strong>Password:</strong> heslo administrátora domény</li>
          </ul>
        </li>
        <li>Po zobrazení uvítací hlášky <em>Welcome to the &lt;prijmeni&gt;.cyberschool.internal domain</em> potvrďte <strong>OK</strong> a počítač <strong>restartujte</strong>.</li>
        <li>Vraťte se na server <strong>SRV1-DC</strong> do konzole <strong>Active Directory Users and Computers</strong>:
          <ul>
            <li>Klikněte v levém stromu na výchozí kontejner <code>Computers</code>.</li>
            <li>Klikněte pravým tlačítkem na počítač <code>PC1-WIN</code> &rarr; <strong>Move...</strong></li>
            <li>V stromové struktuře rozbalte <code>Skola &rarr; Pocitace</code>, označte <code>Klienti-Ucebny</code> a potvrďte <strong>OK</strong>.</li>
          </ul>
        </li>
      </ol>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "PC1-WIN je připojen k doméně <prijmeni>.cyberschool.internal a jeho účet počítače se nachází v OU Skola\\Pocitace\\Klienti-Ucebny."
  },
  {
    id: "gui-step-6-final-test",
    title: "Krok 6: Finální funkční test na klientovi (PC1-WIN)",
    forVMs: ["PC1-WIN", "SRV1-DC"],
    what: () => `
      <ol>
        <li>Na přihlašovací obrazovce <strong>PC1-WIN</strong> klikněte vlevo dole na <strong>Other user</strong> (Jiný uživatel).</li>
        <li>Přihlaste se jako žákyně Eva Svobodová:
          <ul>
            <li><strong>User name:</strong> <code>eva.student@&lt;prijmeni&gt;.cyberschool.internal</code></li>
            <li><strong>Password:</strong> <code>Pa55w.rd</code></li>
          </ul>
        </li>
        <li>Po načtení plochy otevřete <strong>Tento počítač (This PC)</strong> a ověřte, že vidíte připojenou síťovou jednotku <code>H:</code> (<code>\\\\SRV1-DC\\home$\\eva.student</code>). Zkuste v ní vytvořit testovací textový soubor.</li>
        <li>Vytvořte testovací soubor také na <strong>Ploše</strong> a poté se z Windows <strong>odhlaste</strong> (<em>Start &rarr; ikona uživatele &rarr; Sign out</em>).</li>
        <li>Na serveru <strong>SRV1-DC</strong> otevřete složku <code>C:\\profiles</code> — musí se v ní automaticky objevit složka <code>eva.student.V6</code> (důkaz, že kočovný profil funguje).</li>
      </ol>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "Disk H: je připojen pod účtem eva.student a po odhlášení se na SRV1-DC v C:\\profiles objevila složka eva.student.V6."
  }
];
