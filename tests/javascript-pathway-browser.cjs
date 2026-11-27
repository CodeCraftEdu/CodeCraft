const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { execFileSync, execSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { withBrowser } = require('./helpers/browser.cjs');
const { publicFile } = require('../scripts/lib/public-files.cjs');
const { loadCatalog } = require('../scripts/catalog/load-catalog.cjs');

withBrowser(async ({ call, evaluate, wait, profile, screenshot }) => {
  const root = path.resolve(__dirname, '..');
  const data = loadCatalog();
  const ids = data.pathways['web-javascript'].moduleIds;
  const first = Number(process.argv[2] || 14);
  const last = Number(process.argv[3] || ids.length);
  const p4Files = new Map();
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file =
      p4Files.get(pathname) ||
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
      const folder = path.join(profile, String(n));
      execFileSync('python', ['-m', 'zipfile', '-e', archive, folder]);
      assert.ok(fs.existsSync(path.join(folder, 'depart')));
      assert.ok(fs.existsSync(path.join(folder, 'correction')));
      if (n === 19) await screenshot('catalogue-j19-390');
    }
    if (first <= 19 && last >= 19) {
      const folder = path.join(profile, '19');
      const project = path.join(folder, 'correction');
      const openPage = async (directory) => {
        const url = pathToFileURL(path.join(directory, 'index.html')).href;
        await call('Page.navigate', { url });
        await wait(
          'location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"',
        );
      };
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
      await openPage(starter);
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
      await openPage(guided);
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
      await openPage(project);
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
      await openPage(project);
      await tab();
      await input('port');
      await tab();
      await home();
      await down();
      await down();
      await expect('l04', 'l06');
      console.log('J19 : départ, essai guidé, T01–T09, clavier et commit local vérifiés.');
    }
    if (first <= 26 && last >= 26) {
      await call('Page.navigate', {
        url: pathToFileURL(path.join(profile, '26/correction/index.html')).href,
      });
      await wait('document.querySelector("#reponse") === document.activeElement');
      const jouer = async (values) => {
        for (const value of values) {
          await call('Input.insertText', { text: String(value) });
          await key('Enter', 'Enter', 13);
        }
      };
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
    if (first <= 42 && last >= 42) {
      for (const sub of ['correction', 'reprise-corrigee'])
        execFileSync(process.execPath, ['--test'], { cwd: path.join(profile, '42', sub) });
      assert.throws(() =>
        execFileSync(process.execPath, ['--test'], { cwd: path.join(profile, '39/depart') }),
      );
      execFileSync(process.execPath, ['--test'], { cwd: path.join(profile, '39/correction') });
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
        await openLibrary('reprise-corrigee');
        await expectFavorites(1, [false, true]);
        console.log(
          'J42 : compteur au chargement et favoris indépendants sur la même origine vérifiés.',
        );
      } finally {
        service.kill();
      }
    }
    if (first <= 46 && last >= 46) {
      await call('Page.navigate', {
        url: pathToFileURL(path.join(profile, '46/correction/index.html')).href,
      });
      await wait('document.querySelectorAll("li").length===400');
      assert.ok(await evaluate('JSON.stringify(a)===JSON.stringify(b)'));
    }
    if (first <= 54 && last >= 54) {
      const project = path.join(profile, '54', 'correction');
      const build = path.join(project, 'dist');
      execSync('npm ci --no-audit --no-fund --prefer-offline', { cwd: project, timeout: 90000 });
      execFileSync(
        process.execPath,
        [path.join(project, 'node_modules/vite/bin/vite.js'), 'build', '--base', './'],
        { cwd: project, timeout: 30000 },
      );
      p4Files.set('/P4/', {
        file: path.join(build, 'index.html'),
        type: 'text/html; charset=utf-8',
      });
      for (const asset of fs.readdirSync(path.join(build, 'assets'))) {
        p4Files.set('/P4/assets/' + asset, {
          file: path.join(build, 'assets', asset),
          type: asset.endsWith('.css')
            ? 'text/css; charset=utf-8'
            : 'text/javascript; charset=utf-8',
        });
      }

      await call('Page.navigate', { url: new URL('/P4/', base).href });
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
    }
    console.log('Pages et téléchargements vérifiés : ' + first + ' à ' + last);
  } finally {
    server.close();
  }
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
