#!/usr/bin/env node
/*
 * verify-design.js — 设计系统 token 一致性校验（防漂移）
 *
 * 背景：本站零构建、每个 HTML 自带内联 <style>，没有共享样式表，token 靠"每页复制同一套"维持一致。
 * 时间一长就会漂移（本脚本诞生前，全站 --r-xl 有 20/22/26/28 四种取值，--brand 甚至有页面被设成橙色）。
 * 真源（人看的可视化参照）见 design-system.html；本脚本把"生产事实标准 token"固化成机器可校验的规则，
 * 让任何页面偏离都能被 CI/本地一眼发现，从根上防止"改完又漂移"。
 *
 * 校验范围：学生可见的生产页面 = 全部 lesson-*-v2.html + 核心站点页。
 *   内部/参照/遗留页（design-system/color-system/icon-system/mascot-system/topic-bank 及规划稿）不在此列——
 *   它们本就允许用不同调色板做展示，不算违规。
 *
 * 判定分两级：
 *   ❌ 硬红线（失败，退出码 1）：学生页的 --brand 必须解析为品牌蓝，绝不能是橙色（橙只作强调色）。
 *   ⚠️  软漂移（警告，不阻断）：其余 token 定义值与生产事实标准不一致时提示，便于逐步收敛。
 *      （只在页面"确实定义了该 token"时才比对；页面没定义的 token 不算漂移——很多页只定义自己用到的。）
 *
 * 用法：node scripts/verify-design.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// —— 生产事实标准 token（数值字面量，直接比对；来源：78 个生产页的多数取值，见 design-system.html）——
const CANON = {
  '--r-xl': '20px',
  '--r-lg': '16px',
  '--r-md': '12px',
  '--r-pill': '999px',
  '--n-900': '#241c2f',
  '--n-700': '#4f4859',
  '--n-500': '#87828f',
  '--blue-600': '#3b5bdb',
  '--orange': '#ff5f1f',
  '--sh-md': '0 12px 30px -12px rgba(36,28,47,.22)',
};

// —— 核心站点页（lesson-*-v2.html 自动纳入，无需列举）——
const CORE_PAGES = [
  'home.html', 'learn.html', 'account.html', 'survey.html', 'explore-hub.html',
  'about.html', 'contribute.html', 'privacy.html', 'whitepaper.html', 'badges.html',
];

const failures = [];
const warnings = [];
function fail(file, msg) { failures.push(`❌ ${file}: ${msg}`); }
function warn(file, msg) { warnings.push(`⚠️  ${file}: ${msg}`); }

// 归一化 token 值：压掉多余空白，便于字面比对
function norm(v) { return v.replace(/\s+/g, ' ').trim(); }

// 从 HTML 抽取第一段 :root 里的 token 定义表
function rootTokens(html) {
  const m = html.match(/:root\s*\{([\s\S]*?)\}/);
  if (!m) return {};
  const body = m[1];
  const map = {};
  // 自定义属性值以 ; 结束，且不含未转义的 ;，因此按 --name:value; 抓取
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let mm;
  while ((mm = re.exec(body))) map[mm[1]] = norm(mm[2]);
  return map;
}

// —— 收集待校验文件 ——
const lessonFiles = fs.readdirSync(ROOT).filter(f => /^lesson-.*-v2\.html$/.test(f));
const pages = [...lessonFiles.sort(), ...CORE_PAGES.filter(f => fs.existsSync(path.join(ROOT, f)))];

if (pages.length === 0) {
  console.log('未发现任何待校验页面，跳过。');
  process.exit(0);
}

console.log(`校验 ${pages.length} 个学生可见页面的设计 token…\n`);

for (const file of pages) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const tok = rootTokens(html);

  // ❌ 硬红线：--brand 不能是橙（学生页品牌色必须是蓝）
  const brand = tok['--brand'] || '';
  const resolvedBrandOrange = /orange|ff5f1f|ef6f3c|f26b3a/i.test(brand)
    || (/(^|\W)var\(--orange\)/.test(brand)); // --brand:var(--orange)
  if (brand && resolvedBrandOrange) {
    fail(file, `--brand 被设成橙色（"${brand}"），学生页品牌色必须是蓝（var(--blue-600)）`);
  }

  // ⚠️ 软漂移：仅在页面确实定义了该 token 时比对
  for (const [name, want] of Object.entries(CANON)) {
    if (tok[name] === undefined) continue;
    if (norm(tok[name]) !== norm(want)) {
      warn(file, `${name} = "${tok[name]}"，生产标准应为 "${want}"`);
    }
  }
}

// —— 输出 ——
if (warnings.length) {
  console.log(warnings.join('\n'));
  console.log('');
}
if (failures.length) {
  console.log(failures.join('\n'));
  console.log(`\n❌ 共 ${failures.length} 处硬红线失败，${warnings.length} 处软漂移警告。`);
  process.exit(1);
}
console.log(`✅ 无硬红线违规（${warnings.length} 处软漂移警告，非阻断）。`);
process.exit(0);
