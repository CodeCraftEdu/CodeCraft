const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execFileSync, execSync, spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { withBrowser } = require('./helpers/browser.cjs');
const { publicFile } = require('../scripts/lib/public-files.cjs');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');

function installExerciseDependencies(cwd) {
  execSync('npm ci --no-audit --no-fund --prefer-offline', { cwd, timeout: 90000 });
}

withBrowser(async ({ call, evaluate, wait, profile, screenshot }) => {
  const root = path.resolve(__dirname, '..');
  const data = loadCatalog();
  const ids = data.pathways['web-javascript'].moduleIds;
  const first = Number(process.argv[2] || 14);
  const last = Number(process.argv[3] || ids.length);
  const workshops = path.join(profile, 'ateliers');
  const exerciseFiles = new Map();
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file =
      exerciseFiles.get(pathname) ||
      (pathname.startsWith('/CodeCraft/') && publicFile(root, pathname.slice(10)));
    if (!file) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader('Content-Type', file.type);
    fs.createReadStream(file.file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/CodeCraft/';
  const route = (id) => '#module/' + id + '?parcours=web-javascript';
  const openStaticExercise = async (n, version = 'correction') => {
    const directory = path.join(profile, String(n), version);
    const prefix = '/j' + n + '/' + version + '/';
    const types = {
      '.js': 'text/javascript',
      '.html': 'text/html',
      '.css': 'text/css',
      '.json': 'application/json',
      '.txt': 'text/plain',
    };
    for (const name of fs.readdirSync(directory)) {
      const type = types[path.extname(name)];
      if (type) exerciseFiles.set(prefix + name, { file: path.join(directory, name), type });
    }
    const url = new URL(prefix + 'index.html', base).href;
    await call('Page.navigate', { url });
    await wait(
      'location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"',
    );
  };
  const openExercise = async (directory) => {
    const url = pathToFileURL(path.join(directory, 'index.html')).href;
    await call('Page.navigate', { url });
    await wait(
      'location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"',
    );
  };
  const key = async (key, code, number) => {
    for (const type of ['keyDown', 'keyUp'])
      await call('Input.dispatchKeyEvent', {
        type,
        key,
        code,
        windowsVirtualKeyCode: number,
        text: type === 'keyDown' && key === 'Enter' ? '\r' : undefined,
      });
  };
  try {
    await call('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await call('Page.navigate', { url: base + '#domaine/web' });
    const entry = 'a[href="' + route(ids[0]) + '"]';
    await wait('document.querySelector(' + JSON.stringify(entry) + ')');
    await evaluate('document.querySelector(' + JSON.stringify(entry) + ').click()');
    const sidebarLink = '.course-sidebar a[href="' + route(ids[first - 2]) + '"]';
    await wait('document.querySelector(' + JSON.stringify(sidebarLink) + ')');
    await evaluate('document.querySelector(' + JSON.stringify(sidebarLink) + ').click()');
    for (let n = first; n <= last; n++) {
      const id = ids[n - 1];
      await wait(
        'document.querySelector(".course-footer__action")?.hash === ' + JSON.stringify(route(id)),
      );
      await evaluate('document.querySelector(".course-footer__action").click()');
      await wait(
        'document.querySelector("main h1")?.textContent === ' +
          JSON.stringify(data.modules[id].title),
      );
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      assert.ok(
        await evaluate(
          'Array.from(document.links).some(a=>a.textContent.includes("Toutes les leçons"))',
        ),
      );
      const url = await evaluate('document.querySelector("main a[download]").href');
      const response = await fetch(url);
      assert.equal(response.status, 200);
      const archive = path.join(profile, n + '.zip');
      fs.writeFileSync(archive, Buffer.from(await response.arrayBuffer()));
      const folder = path.join(n >= 51 ? workshops : profile, String(n));
      execFileSync('python', ['-m', 'zipfile', '-e', archive, folder]);
      assert.ok(fs.existsSync(path.join(folder, 'depart')));
      assert.ok(fs.existsSync(path.join(folder, 'correction')));
      if (n >= 14 && n <= 55) {
        const tool = { 19: 'git', 28: 'python', 35: 'node', 48: 'npm' }[n];
        if (tool) {
          const help = `document.querySelector('details[data-activity-id="aide-${tool}"]')`;
          assert.equal(await evaluate(`${help}.open`), false);
          await evaluate(`${help}.querySelector('summary').focus()`);
          await key('Enter', 'Enter', 13);
          assert.ok(await evaluate(`${help}.open`));
          assert.ok(await evaluate(`${help}.innerText.includes('${tool} --version')`));
          assert.ok(await evaluate(`${help}.querySelector('a').href.startsWith('https://')`));
          assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
          await key('Enter', 'Enter', 13);
          assert.equal(await evaluate(`${help}.open`), false);
        }
        if (n === 19) await screenshot('catalogue-j19-390');
        const isProject = data.modules[id].type === 'project';
        assert.deepEqual(
          await evaluate(
            "Array.from(document.querySelectorAll('.lesson-page > .content-card'), el => el.dataset.activityId)",
          ),
          isProject
            ? ['objectif', 'depart', 'mission', 'correction']
            : ['comprendre', 'essayer', 'mission'],
          id,
        );
        const tasks = await evaluate(
          "document.querySelectorAll('[data-activity-id=mission] > .task-list > li').length",
        );
        assert.ok(tasks >= 2);
        if (isProject) assert.equal(tasks, { 19: 6, 26: 4, 33: 5, 42: 6, 50: 7, 55: 7 }[n]);
        const hints = '[data-activity-id="mission"] > .task-list > li > details';
        assert.equal(
          await evaluate(`document.querySelectorAll('${hints} > p:only-of-type').length`),
          tasks,
        );
        assert.equal(await evaluate(`document.querySelectorAll('${hints} details').length`), 0);
        await evaluate(`document.querySelector('${hints} > summary').focus()`);
        await key('Enter', 'Enter', 13);
        assert.ok(await evaluate(`document.querySelector('${hints}').open`));
        await evaluate(
          `document.querySelector('${hints}').scrollIntoView({block: 'center', behavior: 'instant'})`,
        );
        if (n === 14 || isProject)
          await screenshot('catalogue-' + (n > 50 ? 'p' + (n - 50) : 'j' + n) + '-mission-390');
        if (isProject) {
          await evaluate(
            "document.querySelector('[data-activity-id=correction] > summary').focus()",
          );
          await key('Enter', 'Enter', 13);
          assert.ok(await evaluate("document.querySelector('[data-activity-id=correction]').open"));
        }
        assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      }
      if (n === 19) {
        const essais = fs.readFileSync(path.join(folder, 'verification', 'essais.md'), 'utf8');
        assert.equal(essais.match(/^\| T0[1-9] \|/gm)?.length, 9);
        assert.doesNotMatch(essais, /Codex|Livraison du lot/);
      }
    }
    // Run the downloaded files in the browser, independently of the lesson UI.
    for (let n = Math.max(first, 14); n <= Math.min(last, 18); n++) {
      const openVersion = (version) => openExercise(path.join(profile, String(n), version));
      await openVersion('depart');
      if (n === 14) {
        assert.deepEqual(await evaluate('lieux.map(l => [l.titre, l.categorie])'), [
          ['Phare', 'Littoral'],
          ['Pont', 'Rivière'],
          ['Refuge', 'Montagne'],
        ]);
        assert.equal(await evaluate('resultat.length'), 0);
        await openVersion('correction');
        assert.deepEqual(await evaluate('resultat.map(l => l.titre)'), ['Phare']);
        const source = fs.readFileSync(path.join(profile, '14', 'correction', 'script.js'), 'utf8');
        for (const [category, expected] of [
          ['Rivière', ['Pont']],
          ['Désert', []],
          ['Littoral', ['Phare', 'Dune']],
        ]) {
          const script = source.replace(
            "const categorie = 'Littoral';",
            (category === 'Littoral' ? "lieux.push({titre:'Dune', categorie:'Littoral'});" : '') +
              'const categorie = ' +
              JSON.stringify(category) +
              ';',
          );
          assert.deepEqual(
            await evaluate(`(() => { ${script}\nreturn resultat.map(l => l.titre); })()`),
            expected,
          );
        }
      } else if (n === 15) {
        assert.deepEqual(await evaluate('lieux.map(auLittoral)'), [false, false, false]);
        await openVersion('correction');
        assert.deepEqual(await evaluate('lieux.map(auLittoral)'), [true, false, false]);
        assert.deepEqual(await evaluate('lieux.filter(enMontagne).map(l => l.titre)'), ['Refuge']);
      } else if (n === 16) {
        assert.equal(await evaluate("retrouver('l04').id"), 'l01');
        await openVersion('correction');
        assert.ok(await evaluate("retrouver('l99') === undefined"));
        assert.deepEqual(
          await evaluate(
            "lieux.push(lieux.shift()); [retrouver('l01').categorie, retrouver('l04').categorie]",
          ),
          ['Littoral', 'Ville'],
        );
      } else if (n === 17) {
        const state = '[selection.length, lieux.length, fiche.titre, lieux[0].titre]';
        assert.deepEqual(await evaluate(state), [1, 4, 'Balise', 'Balise']);
        await openVersion('correction');
        assert.deepEqual(await evaluate(state), [1, 4, 'Balise', 'Phare']);
        assert.equal(await evaluate("fiche.categorie = 'Port'; lieux[0].categorie"), 'Littoral');
      } else {
        const titles = () =>
          evaluate("Array.from(document.querySelectorAll('#cartes h2'), h => h.textContent)");
        const choose = (category) =>
          evaluate(
            `choix.value = ${JSON.stringify(category)}; choix.dispatchEvent(new Event('change'))`,
          );
        await choose('Rivière');
        await choose('Montagne');
        assert.equal((await titles()).length, 6);
        assert.equal(await evaluate('!choix.value'), false);
        await choose('');
        assert.equal(await evaluate('!choix.value'), true);
        await openVersion('correction');
        await choose('Rivière');
        assert.deepEqual(await titles(), ['Pont']);
        await choose('Montagne');
        assert.deepEqual(await titles(), ['Refuge']);
        await key('Tab', 'Tab', 9);
        await key('Home', 'Home', 36);
        assert.equal(await evaluate('document.activeElement.id'), 'categorie');
        assert.deepEqual(await titles(), ['Phare', 'Pont', 'Refuge', 'Phare']);
        assert.equal(await evaluate('statut.textContent'), 'Lieux trouvés : 4');
        const mission = data.modules[ids[n - 1]].blocks.find((block) => block.id === 'mission');
        const hint = mission.items.find((item) => item.id === 'et').hint;
        const filter = hint.match(/`(lieu => [^`]+)`/)[1];
        for (const [category, expected] of [
          ['', ['Phare', 'Phare']],
          ['Ville', ['Phare']],
          ['Rivière', []],
        ]) {
          await choose(category);
          await evaluate(`afficher(lieux.filter(${filter}))`);
          assert.deepEqual(await titles(), expected);
        }
        await choose('');
        assert.deepEqual(await titles(), ['Phare', 'Pont', 'Refuge', 'Phare']);
      }
      console.log('J' + n + ' : départ et correction vérifiés.');
    }
    if (first <= 19 && last >= 19) {
      const folder = path.join(profile, '19');
      const project = path.join(folder, 'correction');
      const expect = async (...ids) =>
        assert.deepEqual(
          await evaluate('Array.from(document.querySelectorAll("article"),a=>a.dataset.id)'),
          ids,
        );
      const chooseCategory = (category) =>
        evaluate(`(() => {
          const select = document.querySelector('#categorie');
          select.value = ${JSON.stringify(category)};
          select.dispatchEvent(new Event('change'));
        })()`);
      const starter = path.join(folder, 'depart');
      await openExercise(starter);
      await expect('l01', 'l02', 'l03', 'l04');
      await chooseCategory('Ville');
      await expect('l04');
      await chooseCategory('');
      await expect('l01', 'l02', 'l03', 'l04');

      // Apply the guided change to a copy of the downloaded starter.
      const guided = path.join(folder, 'essai-guide');
      fs.cpSync(starter, guided, { recursive: true });
      const guidedScript = path.join(guided, 'script.js');
      const source = fs.readFileSync(guidedScript, 'utf8');
      const categoryFilter =
        '  afficher(lieux.filter(lieu => !choix.value || lieu.categorie === choix.value));';
      assert.ok(
        source.includes(categoryFilter),
        'Filtre de catégorie introuvable dans le départ de J19',
      );
      fs.writeFileSync(
        guidedScript,
        source.replace(
          categoryFilter,
          [
            "  const terme = 'pha';",
            '  afficher(lieux.filter(lieu => {',
            '    const categorieAcceptee = !choix.value || lieu.categorie === choix.value;',
            '    const titreAccepte = lieu.titre.toLowerCase().includes(terme);',
            '    return categorieAcceptee && titreAccepte;',
            '  }));',
          ].join('\n'),
        ),
      );
      await openExercise(guided);
      await expect('l01', 'l04');
      await chooseCategory('Ville');
      await expect('l04');
      await chooseCategory('Rivière');
      await expect();
      assert.equal(
        await evaluate('document.querySelector("#statut").textContent'),
        'Aucun lieu trouvé.',
      );

      const git = (...args) => execFileSync('git', ['-C', project, ...args], { encoding: 'utf8' });
      git('init', '-q');
      git('config', 'user.name', 'Atelier');
      git('config', 'user.email', 'atelier@example.invalid');
      git('add', '.');
      git('commit', '-qm', 'Save catalog starter');
      fs.copyFileSync(
        path.join(folder, 'verification', 'lieux.js'),
        path.join(project, 'lieux.js'),
      );
      assert.match(git('diff'), /Atelier du Port/);
      git('add', 'lieux.js');
      git('commit', '-qm', 'Test transfer data');
      assert.match(git('log', '-1', '--oneline'), /Test transfer data/);
      const all = ['l01', 'l02', 'l03', 'l04', 'l05'];
      const tab = () => key('Tab', 'Tab', 9);
      const focusReset = async () => {
        for (let i = 0; i < 6; i++) {
          if ((await evaluate('document.activeElement.id')) === 'reset') return;
          await tab();
        }
        throw Error('Bouton inaccessible par Tab');
      };
      const home = () => key('Home', 'Home', 36);
      const down = () => key('ArrowDown', 'ArrowDown', 40);
      const input = (text) => call('Input.insertText', { text });
      await openExercise(project);
      await expect(...all);
      await tab();
      await input('  pOrT  ');
      await expect('l01', 'l03', 'l04');
      await tab();
      await home();
      await down();
      await down();
      await expect('l04');
      assert.equal(await evaluate('document.activeElement.id'), 'categorie');
      await call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'Tab',
        code: 'Tab',
        modifiers: 8,
        windowsVirtualKeyCode: 9,
      });
      await call('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: 'Tab',
        code: 'Tab',
        modifiers: 8,
        windowsVirtualKeyCode: 9,
      });
      await key('Home', 'Home', 36);
      await call('Input.dispatchKeyEvent', {
        type: 'keyDown',
        key: 'End',
        code: 'End',
        modifiers: 8,
        windowsVirtualKeyCode: 35,
      });
      await key('Backspace', 'Backspace', 8);
      await expect('l02', 'l04');
      await input('galerie');
      await expect();
      assert.match(await evaluate('document.querySelector("[role=status]").textContent'), /Aucun/);
      await focusReset();
      await key('Enter', 'Enter', 13);
      await expect(...all);
      assert.deepEqual(
        await evaluate('[recherche.value,categorie.value,document.activeElement.id]'),
        ['', '', 'recherche'],
      );
      await input('Atelier du Port');
      await expect('l01', 'l03');
      await focusReset();
      await key('Enter', 'Enter', 13);
      await tab();
      await down();
      await down();
      await down();
      await home();
      await down();
      await expect('l01', 'l05');
      fs.appendFileSync(
        path.join(project, 'lieux.js'),
        "\nlieux.push({id:'l06',titre:'Phare du Port',categorie:'nature'});",
      );
      await openExercise(project);
      await tab();
      await input('port');
      await tab();
      await home();
      await down();
      await down();
      await expect('l04', 'l06');
      console.log('J19 : départ, essai guidé, T01–T09, clavier et commit local vérifiés.');
    }
    const jouer = async (values) => {
      for (const value of values) {
        await call('Input.insertText', { text: String(value) });
        await key('Enter', 'Enter', 13);
      }
    };
    for (let n = Math.max(20, first); n <= Math.min(26, last); n++) {
      const folder = path.join(profile, String(n));
      await openExercise(path.join(folder, 'depart'));
      if (n === 21) assert.equal(await evaluate('partie.indice'), 1);
      if (n === 22) assert.equal(await evaluate('calculerScore(2,false)'), 3);
      if (n === 23 || n === 24) {
        await jouer([3]);
        assert.deepEqual(
          await evaluate('[partie.indice,partie.score]'),
          n === 23 ? [0, 1] : [1, 2],
        );
      }
      if (n === 25) {
        assert.deepEqual(await evaluate('[essai.score,essai.indice]'), [2, 3]);
        assert.match(
          fs.readFileSync(path.join(folder, 'correction/script.js'), 'utf8'),
          /essai.score === 2 && essai.indice === 3/,
        );
      }
      if (n === 26) {
        await jouer([0, 4, 5]);
        await key('Enter', 'Enter', 13);
        assert.equal(await evaluate('partie.liste.length'), 3);
      }
      if (n !== 20) await openExercise(path.join(folder, 'correction'));
      if (n >= 21 && n <= 25) {
        await jouer([3, 0, 5]);
        assert.equal(await evaluate('bilan.textContent'), 'Score : 2 / 3');
        await key('Enter', 'Enter', 13);
        assert.deepEqual(
          await evaluate('[partie.indice,partie.score,partie.erreurs.length]'),
          [0, 0, 0],
        );
        continue;
      }
      for (const [values, score, errors] of [
        [[0, 4, 5], 2, [3]],
        [[3, 0, 0], 1, [4, 5]],
        [[3, 4, 5], 3, []],
      ]) {
        await jouer(values);
        assert.equal(await evaluate('bilan.textContent'), 'Score : ' + score + ' / 3');
        assert.equal(await evaluate('seconde.hidden'), errors.length === 0);
        if (errors.length) {
          await key('Enter', 'Enter', 13);
          assert.deepEqual(await evaluate('partie.liste.map(q=>q.valeur)'), errors);
          await jouer(errors);
        }
        await evaluate('document.querySelector("#nouveau").click()');
      }
    }
    if (first <= 27 && last >= 27) {
      await openExercise(path.join(profile, '27/depart'));
      assert.equal(await evaluate('texte[0]'), '[');
      await openExercise(path.join(profile, '27/correction'));
      assert.equal(await evaluate("document.querySelector('#sortie').textContent"), 'Phare');
    }
    if (first <= 28 && last >= 28) {
      for (const version of ['depart', 'correction']) {
        await openStaticExercise(28, version);
        const response = await fetch(await evaluate("document.querySelector('a').href"));
        assert.equal(response.status, version === 'depart' ? 404 : 200);
        if (response.ok)
          assert.deepEqual(
            (await response.json()).map((place) => place.nom),
            ['Phare', 'Refuge'],
          );
      }
    }
    if (first <= 29 && last >= 29) {
      const trace = 'document.querySelector("#sortie").textContent.trim()';
      await openExercise(path.join(profile, '29', 'depart'));
      assert.equal(await evaluate(trace), 'Départ …');
      await evaluate('attendreLieu()');
      assert.equal(await evaluate(trace), 'Départ …');

      await openExercise(path.join(profile, '29', 'correction'));
      await wait(trace + '.includes("Phare")');
      assert.equal(await evaluate(trace), 'Départ … Phare');
      console.log('J29 : trace du départ et résultat affiché par la promesse vérifiés.');
    }
    if (first <= 30 && last >= 30) {
      await openStaticExercise(30);
      await wait("document.querySelector('#sortie').textContent === 'Phare, Refuge'");
    }
    for (const [n, mode, expected] of [
      [31, 'absent.json', 'HTTP 404'],
      [31, 'invalide.txt', 'Échec'],
      [32, 'incomplet.json', 'Fiche incomplète'],
    ]) {
      if (n < first || n > last) continue;
      await openStaticExercise(n);
      await evaluate(`mode.value=${JSON.stringify(mode)};rechercher()`);
      assert.ok(
        await evaluate(
          `statut.textContent.includes(${JSON.stringify(expected)}) && liste.children.length === 0`,
        ),
      );
    }
    if (first <= 33 && last >= 33) {
      const service = require('node:child_process').spawn('python', ['-u', 'serveur.py'], {
        cwd: path.join(profile, '33/correction'),
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      try {
        await new Promise((resolve, reject) => {
          service.once('error', reject);
          service.once('exit', (c) => reject(Error('Serveur ' + c)));
          service.stdout.once('data', resolve);
        });
        await call('Page.navigate', { url: 'http://127.0.0.1:8028/' });
        await wait('document.readyState === "complete" && typeof rechercher === "function"');
        for (const [mode, query, expected] of [
          ['api', '', 'Résultats : 2'],
          ['api', 'zzz', 'Aucun'],
          ['absent.json', '', '404'],
          ['invalide.txt', '', 'Échec'],
          ['incomplet.json', '', 'Fiche incomplète'],
        ]) {
          await evaluate(
            'mode.value=' +
              JSON.stringify(mode) +
              '; q.value=' +
              JSON.stringify(query) +
              '; document.querySelector("button").focus(); formulaire.requestSubmit()',
          );
          await wait('statut.textContent.includes(' + JSON.stringify(expected) + ')');
          assert.equal(await evaluate('document.activeElement.tagName'), 'BUTTON');
        }
        await call('Network.enable');
        await call('Network.emulateNetworkConditions', {
          offline: true,
          latency: 0,
          downloadThroughput: 0,
          uploadThroughput: 0,
        });
        await evaluate('mode.value="api";formulaire.requestSubmit()');
        await wait('statut.textContent.includes("Échec")');
        await call('Network.emulateNetworkConditions', {
          offline: false,
          latency: 0,
          downloadThroughput: -1,
          uploadThroughput: -1,
        });
        await evaluate('formulaire.requestSubmit()');
        await wait('statut.textContent.includes("Résultats : 2")');
      } finally {
        service.kill();
      }
    }
    for (let n = Math.max(first, 34); n <= Math.min(last, 38); n++) {
      await openStaticExercise(n);
      const labels = await evaluate(
        "Array.from(document.querySelectorAll('#livres button'),b=>b.textContent)",
      );
      assert.deepEqual(
        labels,
        n === 37 ? ['Les marées', 'Le grand large'] : ['Atlas des îles', 'Carnet de montagne'],
      );
      await key('Tab', 'Tab', 9);
      await key('Enter', 'Enter', 13);
      assert.equal(await evaluate("document.activeElement.getAttribute('aria-pressed')"), 'true');
      if (n === 38) {
        await key('Tab', 'Tab', 9);
        await key('Enter', 'Enter', 13);
        assert.deepEqual(await evaluate("JSON.parse(localStorage.getItem('favoris'))"), ['a', 'b']);
        await openStaticExercise(n);
        assert.equal(await evaluate("document.querySelectorAll('[aria-pressed=true]').length"), 2);
        await evaluate("localStorage.setItem('favoris','{')");
        await openStaticExercise(n);
        assert.equal(await evaluate("document.querySelectorAll('[aria-pressed=true]').length"), 0);
      } else {
        await key('Enter', 'Enter', 13);
        assert.equal(
          await evaluate("document.activeElement.getAttribute('aria-pressed')"),
          'false',
        );
      }
    }
    for (let n = Math.max(first, 35); n <= Math.min(last, 41); n++) {
      for (const version of ['depart', 'correction']) {
        const result = spawnSync(process.execPath, ['--test'], {
          cwd: path.join(profile, String(n), version),
          encoding: 'utf8',
        });
        const shouldFail = version === 'depart' && [35, 36, 38, 39, 40].includes(n);
        assert.equal(
          result.status,
          shouldFail ? 1 : 0,
          'J' + n + ' ' + version + ' ' + result.stdout + result.stderr,
        );
        if (shouldFail) assert.match(result.stdout, /ERR_ASSERTION/);
      }
    }
    if (first <= 41 && last >= 41) {
      const cwd = path.join(profile, '41', 'depart');
      fs.copyFileSync(
        path.join(profile, '41', 'correction', 'stockage.test.js'),
        path.join(cwd, 'stockage.test.js'),
      );
      const regression = spawnSync(process.execPath, ['--test', 'stockage.test.js'], {
        cwd,
        encoding: 'utf8',
      });
      assert.equal(regression.status, 1);
      assert.match(regression.stdout, /ERR_ASSERTION/);
    }
    if (first <= 42 && last >= 42) {
      for (const sub of ['correction', 'reprise-corrigee'])
        execFileSync(process.execPath, ['--test'], { cwd: path.join(profile, '42', sub) });
      const verifySource = (sub) =>
        spawnSync(process.execPath, ['verification.mjs'], {
          cwd: path.join(profile, '42', sub),
          encoding: 'utf8',
        });
      const initialSource = verifySource('bibliotheque-inconnue');
      assert.notEqual(initialSource.status, 0);
      assert.match(initialSource.stderr, /Exporte la fonction adapter/);
      const newSource = verifySource('reprise-corrigee');
      assert.equal(newSource.status, 0, newSource.stderr);
      assert.match(newSource.stdout, /Arrivage et catalogue vide vérifiés/);
      // Rejouer les erreurs d'une reprise sur une copie extraite, sans changer le corrigé.
      const trial = path.join(profile, '42', 'essai-identifiants');
      fs.cpSync(path.join(profile, '42', 'reprise-corrigee'), trial, { recursive: true });
      const sourceFile = path.join(trial, 'source.js');
      const valid = fs.readFileSync(sourceFile, 'utf8');
      for (const [field, message] of [
        ["isnb: 'z10'", /texte non vide/],
        ['isbn: 12', /texte non vide/],
        ["isbn: '  '", /texte non vide/],
        ["isbn: 'z9'", /existe déjà/],
      ]) {
        fs.writeFileSync(sourceFile, valid.replace("isbn: 'z10'", field));
        const rejected = verifySource('essai-identifiants');
        assert.notEqual(rejected.status, 0, field);
        assert.match(rejected.stderr, /Livre 2/);
        assert.match(rejected.stderr, message);
      }
      const service = require('node:child_process').spawn(
        'python',
        ['-u', '-m', 'http.server', '8034', '--bind', '127.0.0.1'],
        {
          cwd: path.join(profile, '42'),
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );
      try {
        await new Promise((res, rej) => {
          service.once('error', rej);
          service.once('exit', (c) => rej(Error('Serveur ' + c)));
          service.stdout.once('data', res);
        });
        const openLibrary = async (directory) => {
          const url = 'http://127.0.0.1:8034/' + directory + '/';
          await call('Page.navigate', { url });
          await wait(
            'location.href === ' +
              JSON.stringify(url) +
              ' && document.querySelectorAll("li button").length === 2',
          );
        };
        const expectFavorites = async (count, pressed) => {
          assert.equal(
            await evaluate('document.querySelector("#statut").textContent'),
            'Favoris : ' + count,
          );
          assert.deepEqual(
            await evaluate(
              'Array.from(document.querySelectorAll("li button"), button => button.getAttribute("aria-pressed") === "true")',
            ),
            pressed,
          );
        };
        const selectFavorite = async (position) => {
          for (let index = 0; index < position; index += 1) await key('Tab', 'Tab', 9);
          await key('Enter', 'Enter', 13);
        };

        await openLibrary('correction');
        await expectFavorites(0, [false, false]);
        await selectFavorite(1);
        await expectFavorites(1, [true, false]);

        await openLibrary('reprise-corrigee');
        await expectFavorites(0, [false, false]);
        await selectFavorite(2);
        await expectFavorites(1, [false, true]);

        await openLibrary('correction');
        await expectFavorites(1, [true, false]);
        await selectFavorite(1);
        await expectFavorites(0, [false, false]);
        await openLibrary('reprise-corrigee');
        await expectFavorites(1, [false, true]);
        await openLibrary('correction');
        await expectFavorites(0, [false, false]);
        console.log(
          'J42 : compteur au chargement et favoris indépendants sur la même origine vérifiés.',
        );
      } finally {
        service.kill();
      }
    }
    for (const n of [43, 47, 50]) {
      if (n < first || n > last) continue;
      if (n === 50 && first <= 49) {
        for (const name of ['index.html', 'style.css', 'script.js']) {
          assert.deepEqual(
            fs.readFileSync(path.join(profile, '49', 'correction', name)),
            fs.readFileSync(path.join(profile, '50', 'depart', name)),
            'Reprise de J49 dans J50 : ' + name,
          );
        }
      }
      await openExercise(path.join(profile, String(n), 'correction'));
      await evaluate("champ.value='port'; rechercher()");
      await evaluate("liste.querySelector('button').click()");
      await key('End', 'End', 35);
      await key('Tab', 'Tab', 9);
      await call('Input.insertText', { text: '   ' });
      await key('Enter', 'Enter', 13);
      assert.equal(await evaluate('document.activeElement.id'), 'motif');
      assert.equal(await evaluate('selection.etat'), 'Ouverte');
      assert.match(await evaluate('message.textContent'), /Indique un motif/);
      await evaluate("element('panne').checked = true; element('motif').value = ''");
      await call('Input.insertText', { text: 'Accès <rétabli>' });
      await key('Enter', 'Enter', 13);
      assert.match(await evaluate('message.textContent'), /Échec/);
      assert.equal(await evaluate("element('motif').value"), 'Accès <rétabli>');
      await key('Enter', 'Enter', 13);
      await wait('document.activeElement === champ');
      assert.equal(await evaluate('champ.value'), 'port');
      assert.deepEqual(
        await evaluate('Array.from(liste.querySelectorAll("button"), b => b.textContent)'),
        [
          n === 50 ? 'Port fermé (Close, Accès <rétabli>)' : 'Port fermé (Close)',
          'Port <nord> (Ouverte)',
        ],
      );
      if (n === 50) {
        await key('Tab', 'Tab', 9);
        assert.equal(await evaluate('document.activeElement.id'), 'ouvertes');
        await key(' ', 'Space', 32);
        await wait('message.textContent === "1 résultat(s)"');
        assert.equal(await evaluate('liste.textContent'), 'Port <nord> (Ouverte)');
        await evaluate("champ.value='fermé'; rechercher()");
        assert.equal(await evaluate('message.textContent'), '0 résultat(s)');
        assert.equal(await evaluate('liste.children.length'), 0);
        await key(' ', 'Space', 32);
        await wait('message.textContent === "1 résultat(s)"');
        assert.equal(await evaluate('champ.value'), 'fermé');
        assert.equal(await evaluate('liste.textContent'), 'Port fermé (Close, Accès <rétabli>)');
      }
    }
    if (first <= 44 && last >= 44) {
      const trace = 'document.querySelector("#trace").textContent.trim()';
      for (const [version, expected] of [
        ['depart', 'début fin temporisateur'],
        ['correction', 'début fin promesse temporisateur'],
      ]) {
        await openExercise(path.join(profile, '44', version));
        assert.equal(await evaluate(trace), '');
        await key('Tab', 'Tab', 9);
        await key('Enter', 'Enter', 13);
        await wait(trace + '.includes("temporisateur")');
        assert.equal(await evaluate(trace), expected);
      }
      console.log('J44 : traces du départ et du corrigé vérifiées après activation au clavier.');
    }
    if (first <= 45 && last >= 45) {
      await openExercise(path.join(profile, '45', 'correction'));
      for (const offline of [false, true]) {
        await evaluate(`(() => { element('panneRecherche').checked = ${offline};
          champ.value = 'atlas'; const lente = rechercher();
          champ.value = 'port'; return Promise.all([lente, rechercher()]); })()`);
        assert.equal(await evaluate('message.textContent'), '2 résultat(s)');
        assert.equal(await evaluate('liste.children.length'), 2);
      }
      await evaluate("champ.value='atlas'; rechercher()");
      assert.equal(await evaluate('message.textContent'), 'Recherche indisponible.');
    }
    if (first <= 46 && last >= 46) {
      await call('Page.navigate', {
        url: pathToFileURL(path.join(profile, '46/correction/index.html')).href,
      });
      await wait('document.querySelectorAll("li").length===400');
      assert.ok(await evaluate('JSON.stringify(a)===JSON.stringify(b)'));
    }
    if (first <= 49 && last >= 49) {
      const url = new URL('/assistance/', base).href;
      const serve = (version) => {
        const folder = path.join(profile, '49', version);
        exerciseFiles.set('/assistance/', {
          file: path.join(folder, 'index.html'),
          type: 'text/html; charset=utf-8',
        });
        exerciseFiles.set('/assistance/style.css', {
          file: path.join(folder, 'style.css'),
          type: 'text/css; charset=utf-8',
        });
        exerciseFiles.set('/assistance/script.js', {
          file: path.join(folder, 'script.js'),
          type: 'text/javascript; charset=utf-8',
        });
      };
      const scriptUrl = 'document.querySelector("script[src]").src';
      const scriptStatus = 'fetch(' + scriptUrl + ').then(response => response.status)';

      serve('depart');
      await call('Page.navigate', { url });
      await wait(
        'location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"',
      );
      assert.equal(await evaluate(scriptUrl), new URL('/script.js', url).href);
      assert.equal(await evaluate(scriptStatus), 404);
      assert.equal(await evaluate('document.querySelectorAll("#resultats button").length'), 0);

      serve('correction');
      await call('Page.reload', { ignoreCache: true });
      await wait('document.querySelector("#resultats button")');
      assert.equal(await evaluate('location.href'), url);
      assert.equal(await evaluate(scriptUrl), new URL('script.js', url).href);
      assert.equal(await evaluate(scriptStatus), 200);
      console.log(
        'J49 : script introuvable au départ, puis chargé sous /assistance/ après correction.',
      );
    }
    // The five workshops share one installation, after checking their lockfiles.
    const test = (cwd) => {
      const result = spawnSync('npm test', {
        cwd,
        shell: true,
        encoding: 'utf8',
        timeout: 30000,
      });
      assert.ifError(result.error);
      return { status: result.status, output: result.stdout + result.stderr };
    };
    for (let n = Math.max(first, 51); n <= Math.min(last, 55); n++) {
      const prefix = '/P' + (n - 50) + '/';
      const folder = path.join(workshops, String(n));
      const starter = path.join(folder, 'depart');
      const project = path.join(folder, 'correction');
      for (const name of ['package.json', 'package-lock.json']) {
        const shared = path.join(workshops, name);
        if (!fs.existsSync(shared)) fs.copyFileSync(path.join(starter, name), shared);
        for (const dir of [starter, project]) {
          assert.deepEqual(
            fs.readFileSync(path.join(dir, name)),
            fs.readFileSync(shared),
            prefix + name,
          );
        }
      }
      if (n === Math.max(first, 51)) installExerciseDependencies(workshops);
      if (n === 52) {
        const initial = test(starter);
        assert.notEqual(initial.status, 0, initial.output);
        assert.match(initial.output, /src\/exemples\.ts[^\n]*error TS2322/, initial.output);
        assert.deepEqual(initial.output.match(/error TS\d+/g), ['error TS2322'], initial.output);

        const example = path.join(starter, 'src', 'exemples.ts');
        const source = fs.readFileSync(example, 'utf8');
        assert.ok(source.includes("statut: 'en attente'"), 'P2 : statut du départ introuvable');
        fs.writeFileSync(example, source.replace("statut: 'en attente'", "statut: 'ouverte'"));

        const statusFixed = test(starter);
        assert.notEqual(statusFixed.status, 0, statusFixed.output);
        assert.doesNotMatch(statusFixed.output, /error TS\d+/, statusFixed.output);
        assert.match(statusFixed.output, /signale un titre absent/, statusFixed.output);
        assert.match(statusFixed.output, /Missing expected exception/, statusFixed.output);

        console.log('P2 : erreur de statut puis échec du test du titre manquant vérifiés.');
      }
      const corrected = test(project);
      assert.equal(corrected.status, 0, corrected.output);
      if (n === 52) assert.match(corrected.output, /signale un titre absent/);
      const openWorkshop = async (cwd, route) => {
        const build = path.join(cwd, 'dist');
        execSync('npm run build -- --base ./', { cwd, timeout: 30000 });
        exerciseFiles.set(route, {
          file: path.join(build, 'index.html'),
          type: 'text/html; charset=utf-8',
        });
        for (const asset of fs.readdirSync(path.join(build, 'assets'))) {
          exerciseFiles.set(route + 'assets/' + asset, {
            file: path.join(build, 'assets', asset),
            type: asset.endsWith('.css')
              ? 'text/css; charset=utf-8'
              : 'text/javascript; charset=utf-8',
          });
        }

        const url = new URL(route, base).href;
        await call('Page.navigate', { url });
        await wait(
          'location.href === ' + JSON.stringify(url) + ' && !!document.querySelector("main h1")',
        );
        assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
      };
      await openWorkshop(project, prefix);
      const enter = () => key('Enter', 'Enter', 13);
      const tab = () => key('Tab', 'Tab', 9);
      if (n === 51) {
        assert.deepEqual(
          await evaluate('Array.from(document.querySelectorAll("li"),li=>li.textContent)'),
          ['Clavier muet · ouverte', 'Prise réseau · ouverte', 'Port réparé · close'],
        );
      } else if (n === 52) {
        assert.equal(
          await evaluate('document.querySelector("[role=status]").textContent'),
          'Demande incomplète',
        );
      } else if (n === 53) {
        const listTitle = () => evaluate('document.querySelector(".colonnes h2").textContent');
        assert.equal(await listTitle(), 'Liste (2)');
        const stacked =
          'document.querySelector("[aria-label=Fiche]").getBoundingClientRect().top >= document.querySelector(".colonnes section").getBoundingClientRect().bottom';
        await tab();
        await key('End', 'End', 35);
        await wait('document.querySelectorAll("li button").length===1');
        assert.equal(await listTitle(), 'Liste (1)');
        await tab();
        await enter();
        await wait('document.querySelector("[role=status]").textContent==="Port réparé · close"');
        assert.ok(await evaluate(stacked));
        await screenshot('p3-fiche-390');
        const resize = (width) =>
          call('Emulation.setDeviceMetricsOverride', {
            width,
            height: 844,
            deviceScaleFactor: 1,
            mobile: false,
          });
        await resize(1024);
        await wait('!(' + stacked + ')');
        await evaluate('document.querySelector("select").focus()');
        await key('Home', 'Home', 36);
        await wait('document.querySelectorAll("li button").length===2');
        assert.equal(await listTitle(), 'Liste (2)');
        await resize(390);
      } else if (n === 54) {
        await wait('document.querySelector("h1")?.textContent === "Modifier Clavier muet"');
        await key('Tab', 'Tab', 9);
        await key('End', 'End', 35);
        assert.equal(await evaluate('document.querySelector("select").value'), 'close');
        await key('Tab', 'Tab', 9);
        assert.ok(await evaluate('document.activeElement === document.querySelector("input")'));
        await key('Enter', 'Enter', 13);
        await wait('document.querySelector("[role=status]").textContent === "Indique un motif."');

        const motive = 'Câble changé';
        await call('Input.insertText', { text: motive });
        await key('Enter', 'Enter', 13);
        await wait('document.querySelector("[role=status]").textContent.includes("Réessaie.")');
        assert.equal(
          await evaluate('document.querySelector("input").value'),
          motive,
          'P4 : motif effacé après la panne',
        );
        await key('Enter', 'Enter', 13);
        await wait(
          'document.querySelector("[role=status]").textContent === "Modification enregistrée."',
        );
        console.log(
          'P4 : motif requis, saisie conservée après la panne et reprise au clavier vérifiés.',
        );
      } else if (n === 55) {
        const availability = () =>
          evaluate('document.querySelector("main > p:nth-of-type(2)").textContent');
        const submit = async (name, status) => {
          await evaluate('document.querySelector("input").select()');
          await call('Input.insertText', { text: name });
          await enter();
          await wait(
            'document.querySelector("[role=status]").textContent === ' + JSON.stringify(status),
          );
        };
        assert.equal(await availability(), '1 place libre');
        await tab();
        await submit('  lINA  ', 'Déjà inscrit.');
        assert.equal(await evaluate('document.querySelectorAll("li").length'), 1);
        assert.equal(await availability(), '1 place libre');
        await submit('Noé', 'Réservation enregistrée.');
        assert.equal(await availability(), 'Complet');
        await submit('LINA', 'Déjà inscrit.');
        await submit('Ali', 'Liste complète.');
        assert.equal(await availability(), 'Complet');
        assert.deepEqual(
          await evaluate('Array.from(document.querySelectorAll("li"),li=>li.textContent)'),
          ['Lina', 'Noé'],
        );
        const app = path.join(project, 'src/App.tsx');
        const twoPlaces = fs.readFileSync(app, 'utf8');
        fs.writeFileSync(app, twoPlaces.replace('places: 2', 'places: 3'));
        await openWorkshop(project, '/P5-trois-places/');
        assert.equal(await availability(), '2 places libres');
        await submit('Noé', 'Réservation enregistrée.');
        assert.equal(await availability(), '1 place libre');
        await openWorkshop(starter, '/P5-initial/');
        await submit('  lINA  ', 'Réservation enregistrée.');
        assert.equal(await evaluate('document.querySelectorAll("li").length'), 2);
        fs.copyFileSync(
          path.join(project, 'tests/pret.test.ts'),
          path.join(starter, 'tests/pret.test.ts'),
        );
        const regression = test(starter);
        assert.notEqual(regression.status, 0);
        assert.match(regression.output, /Missing expected exception/);
      }
      console.log(prefix + ' tests, compilation et rendu vérifiés.');
    }
    console.log('Pages et téléchargements vérifiés : ' + first + ' à ' + last);
  } finally {
    server.close();
  }
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
