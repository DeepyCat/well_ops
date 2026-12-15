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

      <div class="gui-steps">
        <div class="gui-step-card">
          <div class="gui-step-num">1</div>
          <div class="gui-step-body">
            Na serveru <strong>SRV1-DC</strong> otevřete <span class="gui-path">Server Manager &rarr; Tools &rarr; Active Directory Users and Computers</span> (nebo stiskněte <code>Win + R</code> a spusťte <code>dsa.msc</code>).
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">2</div>
          <div class="gui-step-body">
            V levém stromu klikněte pravým tlačítkem na název své domény <code>&lt;prijmeni&gt;.cyberschool.internal</code> &rarr; <span class="gui-path">New &rarr; Organizational Unit</span>.
            Zadejte název <code>Skola</code> (nechte zaškrtnutou volbu <em>Protect container from accidental deletion</em>) a potvrďte <strong>OK</strong>.
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">3</div>
          <div class="gui-step-body">
            Klikněte pravým tlačítkem na OU <code>Skola</code> &rarr; <span class="gui-path">New &rarr; Organizational Unit</span> a vytvořte těchto <strong>5 hlavních složek</strong> (bez diakritiky):
            <div class="gui-chip-grid">
              <span class="gui-chip">Zamestnanci</span>
              <span class="gui-chip">Studenti</span>
              <span class="gui-chip">Pocitace</span>
              <span class="gui-chip">Skupiny</span>
              <span class="gui-chip">Sluzebni-ucty</span>
            </div>
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">4</div>
          <div class="gui-step-body">
            Uvnitř hlavních složek vytvořte podřízené OU (pravým tlačítkem na složku &rarr; <span class="gui-path">New &rarr; Organizational Unit</span>):
            <div class="gui-ou-grid">
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Skola \ Zamestnanci</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">Ucitele</span>
                  <span class="gui-chip">Vedeni</span>
                  <span class="gui-chip">THP</span>
                </div>
              </div>
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Skola \ Studenti</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">Gymnazium-8lete</span>
                  <span class="gui-chip">Gymnazium-4lete</span>
                  <span class="gui-chip">Elektrotechnika</span>
                  <span class="gui-chip">Informatika</span>
                </div>
              </div>
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Skola \ Pocitace</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">Servery</span>
                  <span class="gui-chip">Klienti-Ucebny</span>
                  <span class="gui-chip">Klienti-Kancelare</span>
                </div>
              </div>
            </div>
            <div class="gui-note">Pozor u složky <code>Pocitace</code>: název podřízené OU je v množném čísle <code>Servery</code>.</div>
          </div>
        </div>
      </div>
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
      <div class="gui-steps">
        <div class="gui-step-card">
          <div class="gui-step-num">1</div>
          <div class="gui-step-body">
            V levém stromu klikněte na OU <code>Skola\\Skupiny</code>. V pravém panelu klikněte pravým tlačítkem &rarr; <span class="gui-path">New &rarr; Group</span>.
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">2</div>
          <div class="gui-step-body">
            U každé skupiny ponechte výchozí nastavení:
            <strong>Group scope:</strong> <code>Global</code> · <strong>Group type:</strong> <code>Security</code>.
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">3</div>
          <div class="gui-step-body">
            Postupně vytvořte těchto <strong>14 skupin</strong>:
            <div class="gui-ou-grid">
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Studenti (5)</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">GG_Studenti</span>
                  <span class="gui-chip">GG_Studenti_G8</span>
                  <span class="gui-chip">GG_Studenti_G4</span>
                  <span class="gui-chip">GG_Studenti_EL</span>
                  <span class="gui-chip">GG_Studenti_IT</span>
                </div>
              </div>
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Zaměstnanci (5)</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">GG_Zamestnanci</span>
                  <span class="gui-chip">GG_Ucitele</span>
                  <span class="gui-chip">GG_Vedeni</span>
                  <span class="gui-chip">GG_THP</span>
                  <span class="gui-chip">GG_Sekretariat</span>
                </div>
              </div>
              <div class="gui-ou-box">
                <div class="gui-ou-box-title">Předměty &amp; Správa (4)</div>
                <div class="gui-chip-grid">
                  <span class="gui-chip">GG_PK_Matematika</span>
                  <span class="gui-chip">GG_PK_Informatika</span>
                  <span class="gui-chip">GG_PK_Jazyky</span>
                  <span class="gui-chip">GG_IT-Sprava</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">4</div>
          <div class="gui-step-body">
            <strong>Nastavení vnoření souhrnných skupin (vše v <code>Skola\\Skupiny</code>):</strong>
            <ul class="gui-sublist">
              <li>Dvakrát klikněte na <code>GG_Studenti</code> &rarr; záložka <span class="gui-path">Members &rarr; Add...</span> &rarr; zadejte <code>GG_Studenti_G8; GG_Studenti_G4; GG_Studenti_EL; GG_Studenti_IT</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK &rarr; OK</strong>.</li>
              <li>Dvakrát klikněte na <code>GG_Zamestnanci</code> &rarr; záložka <span class="gui-path">Members &rarr; Add...</span> &rarr; zadejte <code>GG_Ucitele; GG_THP; GG_Vedeni</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK &rarr; OK</strong>.</li>
            </ul>
            <div class="gui-note">Skupiny <code>GG_PK_Jazyky</code> a <code>GG_IT-Sprava</code> zůstávají zatím prázdné jako rezerva.</div>
          </div>
        </div>
      </div>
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
      <div class="gui-split">
        <div class="gui-panel">
          <div class="gui-panel-head">
            <span>3A. Složka <code>C:\\home</code></span>
            <span class="gui-badge">home$</span>
          </div>
          <ol class="gui-sublist">
            <li>V <strong>Průzkumníku souborů</strong> na disku <code>C:\\</code> vytvořte složku <code>home</code>.</li>
            <li>Pravým tlačítkem na <code>C:\\home</code> &rarr; <span class="gui-path">Properties &rarr; Sharing &rarr; Advanced Sharing...</span></li>
            <li>Zaškrtněte <strong>Share this folder</strong> a do <strong>Share name</strong> napište <code>home$</code>.</li>
            <li>Klikněte na <strong>Permissions</strong>:
              <ul class="gui-sublist">
                <li>Označte <code>Everyone</code> &rarr; <strong>Remove</strong>.</li>
                <li>Klikněte <strong>Add...</strong> &rarr; napište <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
                <li>Zaškrtněte <strong>Full Control</strong> (Allow) &rarr; <strong>OK &rarr; OK</strong>.</li>
              </ul>
            </li>
            <li>Záložka <span class="gui-path">Security &rarr; Advanced</span>:
              <ul class="gui-sublist">
                <li><strong>Disable inheritance</strong> &rarr; <em>Convert inherited permissions into explicit permissions on this object</em>.</li>
                <li>Odeberte oba řádky se skupinou <code>Users</code> (případně i <code>CREATOR OWNER</code>).</li>
                <li><strong>Add</strong> &rarr; <strong>Select a principal</strong> &rarr; <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
                <li><strong>Applies to:</strong> <code>This folder only</code> · <strong>Basic permissions:</strong> pouze <strong>Read &amp; execute</strong>, <strong>List folder contents</strong>, <strong>Read</strong>.</li>
                <li>Potvrďte <strong>OK &rarr; Apply &rarr; OK &rarr; Close</strong>.</li>
              </ul>
            </li>
          </ol>
        </div>

        <div class="gui-panel">
          <div class="gui-panel-head">
            <span>3B. Složka <code>C:\\profiles</code></span>
            <span class="gui-badge">profiles$</span>
          </div>
          <ol class="gui-sublist">
            <li>Na disku <code>C:\\</code> vytvořte složku <code>profiles</code>.</li>
            <li>Pravým tlačítkem na <code>C:\\profiles</code> &rarr; <span class="gui-path">Properties &rarr; Sharing &rarr; Advanced Sharing...</span></li>
            <li>Zaškrtněte <strong>Share this folder</strong> a do <strong>Share name</strong> napište <code>profiles$</code>.</li>
            <li>Klikněte na <strong>Permissions</strong>:
              <ul class="gui-sublist">
                <li>Odeberte <code>Everyone</code> (<strong>Remove</strong>).</li>
                <li>Přidejte <code>Authenticated Users</code> a zaškrtněte <strong>Full Control</strong> &rarr; <strong>OK &rarr; OK</strong>.</li>
              </ul>
            </li>
            <li>Záložka <span class="gui-path">Security &rarr; Advanced</span>:
              <ul class="gui-sublist">
                <li><strong>Disable inheritance</strong> &rarr; <em>Convert inherited permissions into explicit permissions on this object</em>.</li>
                <li>Odeberte oba záznamy skupiny <code>Users</code> (<strong>Remove</strong>).</li>
                <li>Záznam <code>CREATOR OWNER</code> (<em>Full control</em>, <em>Subfolders and files only</em>) <strong>ponechte</strong> (případně ho přidejte).</li>
                <li><strong>Add</strong> &rarr; <strong>Select a principal</strong> &rarr; <code>Authenticated Users</code> &rarr; <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
                <li><strong>Applies to:</strong> <code>This folder only</code> &rarr; klikněte <strong>Show advanced permissions</strong> a zaškrtněte <strong>pouze</strong>: <strong>List folder / read data</strong> a <strong>Create folders / append data</strong>.</li>
                <li>Potvrďte <strong>OK &rarr; Apply &rarr; OK &rarr; Close</strong>.</li>
              </ul>
            </li>
          </ol>
        </div>
      </div>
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
      <div class="gui-steps">
        <div class="gui-step-card">
          <div class="gui-step-num">1</div>
          <div class="gui-step-body">
            V konzoli <strong>Active Directory Users and Computers</strong> otevřete cílovou OU podle tabulky níže a klikněte pravým tlačítkem &rarr; <span class="gui-path">New &rarr; User</span>.
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">2</div>
          <div class="gui-step-body">
            Vyplňte jméno a přihlášení:
            <ul class="gui-sublist">
              <li><strong>First name</strong>, <strong>Last name</strong> a <strong>Full name:</strong> pište <strong>s diakritikou</strong> (např. <code>Jana Nováková</code>).</li>
              <li><strong>User logon name:</strong> pište <strong>bez diakritiky</strong> (např. <code>jana.teacher</code>) a ověřte doménu <code>@&lt;prijmeni&gt;.cyberschool.internal</code> &rarr; <strong>Next</strong>.</li>
            </ul>
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">3</div>
          <div class="gui-step-body">
            Nastavte heslo <code>Pa55w.rd</code> (do obou polí), <strong>odškrtněte</strong> <em>User must change password at next logon</em> a dokončete <strong>Next &rarr; Finish</strong>.
          </div>
        </div>

        <div class="gui-step-card">
          <div class="gui-step-num">4</div>
          <div class="gui-step-body">
            Dvakrát klikněte na nově vytvořený účet a nastavte:
            <ul class="gui-sublist">
              <li><strong>Záložka <code>Member Of</code>:</strong> Klikněte <strong>Add...</strong>, zadejte skupiny z tabulky (žáky přidávejte <strong>jen</strong> do oborové skupiny <code>GG_Studenti_...</code>), klikněte <strong>Check Names</strong> &rarr; <strong>OK</strong>.</li>
              <li><strong>Záložka <code>Profile</code>:</strong>
                <strong>Profile path:</strong> <code>\\\\SRV1-DC\\profiles$\\%username%</code> ·
                <strong>Home folder:</strong> <strong>Connect</strong> <code>H:</code> na <code>\\\\SRV1-DC\\home$\\%username%</code> &rarr; <strong>OK</strong>.
              </li>
            </ul>
          </div>
        </div>
      </div>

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
      <div class="gui-steps">
        <div class="gui-step-card">
          <div class="gui-step-num">1</div>
          <div class="gui-step-body">
            Na klientském počítači <strong>PC1-WIN</strong> stiskněte <code>Win + R</code>, napište <code>sysdm.cpl</code> a stiskněte <strong>Enter</strong>.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">2</div>
          <div class="gui-step-body">
            Na záložce <strong>Computer Name</strong> klikněte na <strong>Change...</strong>, v sekci <em>Member of</em> vyberte <strong>Domain</strong>, napište <code>&lt;prijmeni&gt;.cyberschool.internal</code> a klikněte <strong>OK</strong>.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">3</div>
          <div class="gui-step-body">
            Zadejte údaje doménového správce: <strong>User name:</strong> <code>Administrator</code> (příp. <code>Administrator@&lt;prijmeni&gt;.cyberschool.internal</code>) + heslo administrátora domény.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">4</div>
          <div class="gui-step-body">
            Po zobrazení hlášky <em>Welcome to the &lt;prijmeni&gt;.cyberschool.internal domain</em> potvrďte <strong>OK</strong> a počítač <strong>restartujte</strong>.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">5</div>
          <div class="gui-step-body">
            Na serveru <strong>SRV1-DC</strong> otevřete <strong>Active Directory Users and Computers</strong>:
            <ul class="gui-sublist">
              <li>Klikněte v levém stromu na výchozí kontejner <code>Computers</code>.</li>
              <li>Pravým tlačítkem na <code>PC1-WIN</code> &rarr; <span class="gui-path">Move... &rarr; Skola &rarr; Pocitace &rarr; Klienti-Ucebny</span> &rarr; <strong>OK</strong>.</li>
            </ul>
          </div>
        </div>
      </div>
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
      <div class="gui-steps">
        <div class="gui-step-card">
          <div class="gui-step-num">1</div>
          <div class="gui-step-body">
            Na přihlašovací obrazovce <strong>PC1-WIN</strong> klikněte vlevo dole na <strong>Other user</strong> (Jiný uživatel).
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">2</div>
          <div class="gui-step-body">
            Přihlaste se jako žákyně Eva Svobodová:
            <strong>User name:</strong> <code>eva.student@&lt;prijmeni&gt;.cyberschool.internal</code> · <strong>Password:</strong> <code>Pa55w.rd</code>.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">3</div>
          <div class="gui-step-body">
            Otevřete <strong>Tento počítač (This PC)</strong> a ověřte připojenou síťovou jednotku <code>H:</code> (<code>\\\\SRV1-DC\\home$\\eva.student</code>). Zkuste v ní vytvořit testovací textový soubor.
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">4</div>
          <div class="gui-step-body">
            Vytvořte testovací soubor také na <strong>Ploše</strong> a poté se z Windows <strong>odhlaste</strong> (<span class="gui-path">Start &rarr; ikona uživatele &rarr; Sign out</span>).
          </div>
        </div>
        <div class="gui-step-card">
          <div class="gui-step-num">5</div>
          <div class="gui-step-body">
            Na serveru <strong>SRV1-DC</strong> otevřete složku <code>C:\\profiles</code> — musí se v ní automaticky objevit složka <code>eva.student.V6</code> (důkaz, že kočovný profil funguje).
          </div>
        </div>
      </div>
    `,
    how: () => "",
    verify: () => "",
    expected: () => "Disk H: je připojen pod účtem eva.student a po odhlášení se na SRV1-DC v C:\\profiles objevila složka eva.student.V6."
  }
];
