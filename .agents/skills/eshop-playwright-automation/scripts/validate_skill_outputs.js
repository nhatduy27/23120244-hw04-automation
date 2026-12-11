const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');

function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  process.exitCode = 1;
}

function pass(msg) {
  console.log(`[PASS] ${msg}`);
}

function validateDataFile(dataPath) {
  const abs = path.resolve(ROOT, dataPath);
  if (!fs.existsSync(abs)) {
    fail(`Missing data file: ${dataPath}`);
    return;
  }
  const json = JSON.parse(fs.readFileSync(abs, 'utf-8'));
  const cases = Array.isArray(json.testCases) ? json.testCases : [];
  if (cases.length < 12) {
    fail(`${dataPath} has ${cases.length} test cases (minimum 12 required).`);
  } else {
    pass(`${dataPath} contains ${cases.length} test cases (>= 12).`);
  }

  const categories = new Set(cases.map((c) => c.category));
  for (const req of ['positive', 'negative', 'edge']) {
    if (!categories.has(req)) {
      fail(`${dataPath} is missing category "${req}".`);
    }
  }
  if (categories.has('positive') && categories.has('negative') && categories.has('edge')) {
    pass(`${dataPath} covers positive, negative, and edge categories.`);
  }

  const ids = cases.map((c) => c.id);
  if (new Set(ids).size !== ids.length) {
    fail(`${dataPath} contains duplicate test case IDs.`);
  } else {
    pass(`${dataPath} has ${ids.length} unique test case IDs.`);
  }
}

function validateSpecFile(specPath, dataPath) {
  const abs = path.resolve(ROOT, specPath);
  if (!fs.existsSync(abs)) {
    fail(`Missing spec file: ${specPath}`);
    return;
  }
  const code = fs.readFileSync(abs, 'utf-8');

  const dataBase = path.basename(dataPath);
  if (!code.includes(dataBase)) {
    fail(`${specPath} does not import external data file (${dataBase}).`);
  } else {
    pass(`${specPath} loads external data from ${dataBase}.`);
  }

  if (/waitForTimeout\s*\(/.test(code)) {
    fail(`${specPath} contains flaky waitForTimeout(). Use waitForResponse or web-first assertions.`);
  } else {
    pass(`${specPath} contains zero waitForTimeout() calls.`);
  }

  const pagesDir = path.join(ROOT, 'pages');
  if (fs.existsSync(pagesDir)) {
    const pageFiles = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.js') || f.endsWith('.ts'));
    const badPages = pageFiles.filter((f) =>
      /waitForTimeout\s*\(/.test(fs.readFileSync(path.join(pagesDir, f), 'utf-8'))
    );
    if (badPages.length > 0) {
      fail(`Page Object(s) contain waitForTimeout(): ${badPages.join(', ')}`);
    } else {
      pass(`Checked ${pageFiles.length} Page Object file(s): zero waitForTimeout() calls.`);
    }
  }

  const patternGroups = [
    { name: 'visibility/state/count', re: /\.(toBeVisible|toBeHidden|toBeDisabled|toBeEnabled|toHaveCount)\(/ },
    { name: 'text/value/class/attr', re: /\.(toHaveText|toContainText|toHaveValue|toHaveClass|toHaveAttribute)\(/ },
    { name: 'url', re: /\.toHaveURL\(/ },
    { name: 'dialog', re: /waitForEvent\(['"]dialog['"]|dialogMessage|dialogMsg/ },
    { name: 'api status/payload', re: /\.status\)\.(toBe|toContain)|expect\([^)]*\.status\)/ },
  ];
  const matched = patternGroups.filter((g) => g.re.test(code)).map((g) => g.name);
  if (matched.length < 3) {
    fail(`${specPath} uses only ${matched.length} assertion pattern(s): ${matched.join(', ')} (minimum 3).`);
  } else {
    pass(`${specPath} uses ${matched.length} assertion patterns: ${matched.join(', ')}.`);
  }
}

function validateConfigAndReport() {
  const cfgPath = path.join(ROOT, 'playwright.config.js');
  if (!fs.existsSync(cfgPath)) {
    fail('Missing playwright.config.js at repository root.');
    return;
  }
  const cfg = fs.readFileSync(cfgPath, 'utf-8');
  for (const browser of ['chromium', 'firefox', 'webkit']) {
    if (!cfg.includes(`'${browser}'`) && !cfg.includes(`"${browser}"`)) {
      fail(`playwright.config.js is missing project "${browser}".`);
    }
  }
  if (!cfg.includes('23120244')) {
    fail('playwright.config.js does not configure Student ID "23120244" for HTML report.');
  } else {
    pass('playwright.config.js configures 3 browsers and "Run by: 23120244" report metadata.');
  }

  const reportPath = path.join(ROOT, 'playwright-report', 'index.html');
  if (fs.existsSync(reportPath)) {
    pass(`HTML report exists at playwright-report/index.html (${fs.statSync(reportPath).size} bytes).`);
  } else {
    console.warn('[WARN] playwright-report/index.html not generated yet. Run tests to produce it.');
  }
}

function main() {
  const [specArg, dataArg] = process.argv.slice(2);
  if (!specArg || !dataArg) {
    console.error('Usage: node validate_skill_outputs.js <specPath> <dataPath>');
    process.exit(1);
  }
  validateDataFile(dataArg);
  validateSpecFile(specArg, dataArg);
  validateConfigAndReport();

  if (process.exitCode && process.exitCode !== 0) {
    console.error('\nSkill validation finished with errors.');
  } else {
    console.log('\nAll skill quality gates passed!');
  }
}

main();
