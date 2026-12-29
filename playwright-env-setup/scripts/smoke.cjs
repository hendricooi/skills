const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { parseArgs } = require('node:util');

async function main() {
  const options = Object.fromEntries(['url', 'root', 'test-dir', 'output', 'heading', 'button'].map(key => [key, { type: 'string' }]));
  const { values } = parseArgs({ options });
  const root = path.resolve(values.root || '.');
  const testDir = path.resolve(root, values['test-dir'] || '.trae/test');
  const parent = path.resolve(root, values.output || path.join(testDir, 'runs'));
  fs.mkdirSync(parent, { recursive: true });
  const out = fs.mkdtempSync(path.join(parent, 'smoke-' + new Date().toISOString().replace(/[:.]/g, '-') + '-'));
  fs.mkdirSync(path.join(out, 'screenshots'));
  const log = [];
  let browser, page, evidence;
  let status = 'BLOCKED';
  let step = '检查参数与项目配置';
  try {
    let target = values.url || process.env.BASE_URL;
    if (!target) {
      const configPath = path.join(root, '.trae/config/env.json');
      if (fs.existsSync(configPath)) target = JSON.parse(fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, '')).frontend?.url;
    }
    if (!target) throw new Error('请设置 BASE_URL 或 --url');
    const url = new URL(target);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('请提供无内嵌凭据的 HTTP(S) 地址');
    const checks = ['heading', 'button'].filter(role => values[role]);
    if (!checks.length) throw new Error('请提供 --heading 或 --button 指定预期结果');
    const headless = (process.env.HEADLESS || 'false').toLowerCase();
    const slowMo = Number(process.env.SLOWMO ?? 300);
    if (!['true', 'false', '1', '0'].includes(headless) || !Number.isFinite(slowMo) || slowMo < 0) throw new Error('请核对 HEADLESS 和 SLOWMO');
    step = '加载 playwright-core';
    const requireProject = createRequire(path.join(testDir, 'package.json'));
    const { chromium } = requireProject('playwright-core');
    step = '启动浏览器';
    for (const channel of ['chrome', 'msedge', undefined]) {
      try {
        browser = await chromium.launch({ channel, headless: ['true', '1'].includes(headless), slowMo });
        log.push(`浏览器：${channel || 'chromium'}`);
        break;
      } catch { log.push(`无法启动 ${channel || 'chromium'}`); }
    }
    if (!browser) throw new Error('请检查系统浏览器或安装与 playwright-core 匹配的 Chromium');
    step = '打开目标页面';
    page = await browser.newPage();
    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (!response) throw new Error('未收到主文档响应');
    log.push(`主文档响应：HTTP ${response.status()}`);
    status = 'FAIL';
    if (!response.ok()) throw new Error('预期主文档返回 HTTP 2xx');
    for (const role of checks) {
      step = `等待可见的 ${role}「${values[role]}」`;
      await page.getByRole(role, { name: values[role], exact: true }).waitFor({ state: 'visible', timeout: 8000 });
      log.push(`${role}「${values[role]}」已可见`);
    }
    status = 'PASS';
  } catch (error) {
    // Browser errors may include request URLs, tokens or page content. Keep the report scoped to the assertion.
    const detail = step === '检查参数与项目配置' && error.name === 'Error' ? `（${error.message}）` : '';
    log.push(`未完成：${step}${detail}`);
    if (status === 'FAIL' && step.startsWith('等待可见')) log.push('实际结果：未能在时限内定位唯一的可见控件');
  } finally {
    if (page) {
      try {
        await page.screenshot({ path: path.join(out, 'screenshots/page.png'), mask: [page.locator('input,textarea,[contenteditable="true"]')], timeout: 5000 });
        evidence = '[页面截图](screenshots/page.png)';
      } catch { log.push('未能保存页面截图'); }
    }
    if (browser) await browser.close().catch(() => {});
    const report = path.join(out, 'test-report.md');
    fs.writeFileSync(report, [`# 页面冒烟测试 · ${status}`, '', ...log.map(line => `- ${line}`), '', evidence || '', ''].join('\n'));
    console.log(`${status} ${report}`);
    process.exitCode = { PASS: 0, FAIL: 1, BLOCKED: 2 }[status];
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 2; });