#!/usr/bin/env node
/**
 * 课程页交付校验 · 把 design/course-page-sop.md 的契约清单变成可执行断言
 *
 * 用法：node scripts/verify-lessons.js
 * 退出码：0 = 全部通过；1 = 有失败项（可接入 CI）
 *
 * 覆盖范围（对应 SOP「三、契约清单」+ 本轮审计发现的真实 bug）：
 *  A. 语法：<script> 内容能被 Function 构造器解析
 *  B. CSS token：--brand 是蓝、.shell max-width 是 1220px（v3 · 2026-07-23起，全站一致；旧 v2 课程页仍是 1080px，逐步迁移中不报错，只在两者都不匹配时报错）
 *  C. 判定题反馈：#opts 下方必须有 <div class="verdict" id="jv">，OPTS.forEach 里必须写 $('jt').textContent
 *  D. TTS 预加载：必须有 prefetch() 函数 + STEPS.forEach(...prefetch...) 调用
 *  E. 导航目标：顶部退出 + 完成页 CTA 必须都指向 learn.html 或另一个存在的 lesson-*.html 文件，不能是 topic-bank.html
 *  F. h.lit 契约：finish() 里写入的维度，必须与 (1) 完成页展示文案 (2) design/atoms/explore-atoms.json 的官方 literacy 字段，三者一致
 *  G. 入口覆盖：每个 lesson-*-v2.html 必须同时出现在 home.html / learn.html / topic-bank.html 的链接表里（否则是孤儿课程，学生进不去）
 *  H. 徽章体系：必须引入 assets/badges.js，且 finish() 里必须调用 Badges.touch(h)（否则「连续天数」徽章的 streak 字段永远不更新，见 design/badge-system.md）
 *  I. 展示文案：<title> 和顶部 .crumb 里的课程编号必须是"第N课"，不能是内部数据键"探N"（2026-07-23 起的命名规范，"探N"读起来太像缩写、语音转写还容易读岔）
 *  J. 离线兜底（警告级，不阻断）：有 SEEDS 却没有 FALLBACK 会被提醒——问小博断网时这几个常见问题不该只显示通用道歉语
 *
 * 零依赖：只用 Node 内置模块，不装包（遵守项目"零依赖"红线）。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIM = { 懂原理: '原', 会判断: '判', 善使用: '用' };

let failures = [];
let warnings = [];
function fail(file, msg) { failures.push(`❌ ${file}: ${msg}`); }
function warn(file, msg) { warnings.push(`⚠️  ${file}: ${msg}`); }

// ---- 找出所有课程页 ----
// sample-lesson.html 是刻意保留的旧版单栏过渡重定向页（页内已提示跳转 lesson-bias-v2.html），
// 不按 v2 标准校验内容，只在「入口覆盖」检查里确认它没有被三处入口误引用为主链接。
const LEGACY_PAGES = ['sample-lesson.html'];
const lessonFiles = fs.readdirSync(ROOT)
  .filter(f => /^lesson-.*-v2\.html$/.test(f) || LEGACY_PAGES.includes(f));

if (lessonFiles.length === 0) {
  console.log('未发现任何 lesson-*-v2.html 文件，跳过。');
  process.exit(0);
}

// ---- 读取原子化 JSON（h.lit 权威依据，四学段各一份）----
let atoms = [];
const ATOMS_FILES = ['explore-atoms.json', 'beginner-atoms.json', 'advanced-atoms.json', 'debate-atoms.json'];
for (const name of ATOMS_FILES) {
  const p = path.join(ROOT, 'design/atoms/' + name);
  if (!fs.existsSync(p)) continue;
  try { atoms = atoms.concat(JSON.parse(fs.readFileSync(p, 'utf8'))); }
  catch (e) { warn('design/atoms/' + name, 'JSON 解析失败: ' + e.message); }
}
function atomFor(impl) { return atoms.find(a => a.impl === impl); }

// ---- 读取三处入口文件，抽取 LINK/LESSONS 表 ----
function readFile(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
function extractLinks(html, varName) {
  const m = html.match(new RegExp(varName + '\\s*=\\s*(\\{[\\s\\S]*?\\});'));
  if (!m) return {};
  try { return eval('(' + m[1] + ')'); } catch (e) { return {}; }
}
let homeLinks = {}, learnLinks = {}, topicBankLinks = {};
try {
  const homeHtml = readFile('home.html');
  const lm = homeHtml.match(/var LESSONS=(\[[\s\S]*?\]);/);
  if (lm) { const arr = eval(lm[1]); arr.forEach(x => homeLinks[x.id] = x.link); }
} catch (e) { warn('home.html', '无法解析 LESSONS 数组: ' + e.message); }
try { learnLinks = extractLinks(readFile('learn.html'), 'LINK'); } catch (e) { warn('learn.html', e.message); }
try { topicBankLinks = extractLinks(readFile('topic-bank.html'), 'const LINK'); } catch (e) { warn('topic-bank.html', e.message); }

// ---- 逐文件校验 ----
for (const file of lessonFiles) {
  const full = path.join(ROOT, file);
  const html = fs.readFileSync(full, 'utf8');

  if (LEGACY_PAGES.includes(file)) {
    // 旧版过渡页：只做语法自检，不套 v2 契约（它本来就不是 v2）。
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    scripts.forEach((m, i) => {
      try { new Function(m[1]); }
      catch (e) { fail(file, `脚本#${i + 1} 语法错误: ${e.message}`); }
    });
    continue;
  }

  // A. 语法
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  scripts.forEach((m, i) => {
    try { new Function(m[1]); }
    catch (e) { fail(file, `脚本#${i + 1} 语法错误: ${e.message}`); }
  });

  // B. CSS token 一致性
  // v3（2026-07-23）把 .shell 从 1080px 放宽到 1220px（双栏）；v4（2026-07-24）再放宽到 1440px（三栏+右侧仪表盘）。
  // 迁移分批进行，三个宽度都算合规，免得在批量迁移完成前把还没改版的课程页标红。
  if (!/\.shell\{max-width:(1080|1220|1440)px/.test(html)) fail(file, '.shell max-width 既不是 1080px（v2）/1220px（v3）/1440px（v4）');
  // v4 三栏契约：迁到 1440px 的课程页必须带右侧上下文栏(rail)+renderRail 接线，否则右栏是死的
  if (/\.shell\{max-width:1440px/.test(html)) {
    if (!/<aside class="rail">/.test(html)) fail(file, 'v4(1440px三栏) 缺右侧上下文栏 <aside class="rail">');
    if (!/function renderRail\(/.test(html)) fail(file, 'v4(1440px三栏) 缺 renderRail() 学习仪表盘逻辑');
    if (!/id="i-lit-[ujw]"/.test(html)) fail(file, 'v4(1440px三栏) 缺能力成长图标 i-lit-u/j/w');
  }
  if (!/--brand:var\(--blue-600\)/.test(html) && !/--brand:#3b5bdb/.test(html)) {
    warn(file, '--brand 未指向蓝色系（请确认未误用橙/紫等旧主色）');
  }

  // C. 判定题内联反馈
  const hasOpts = /id="opts"/.test(html);
  if (hasOpts) {
    if (!/<div class="verdict" id="jv">/.test(html)) fail(file, '判定题缺少内联反馈框 #jv（选错会显得"没反应"）');
    if (!/\$\('jt'\)\.textContent\s*=\s*o\.fb/.test(html)) fail(file, '判定题反馈未写入 #jt（$(\'jt\').textContent=o.fb 缺失）');
  }

  // D. TTS 预加载
  if (/function speak\(t\)/.test(html)) {
    if (!/function prefetch\(t\)/.test(html)) fail(file, '缺少 prefetch() 函数（TTS 未预加载，切拍会卡顿）');
    if (!/STEPS\.forEach\(function\(s\)\{\s*prefetch\(s\.line\);\s*\}\)/.test(html)) {
      fail(file, '未见 STEPS.forEach(...prefetch...) 调用（prefetch 函数存在但没被调用）');
    }
  }

  // E. 导航目标
  const exitMatch = html.match(/<a class="exit" href="([^"]+)">/);
  if (exitMatch && exitMatch[1] === 'topic-bank.html') {
    fail(file, '顶部退出仍指向 topic-bank.html，应为 learn.html（学生返回目标统一规则）');
  }
  const ctaMatches = [...html.matchAll(/<a class="btn" href="([^"]+)">([^<]*)</g)];
  const lastCta = ctaMatches[ctaMatches.length - 1];
  if (lastCta) {
    const target = lastCta[1];
    if (target === 'topic-bank.html') {
      fail(file, `完成页 CTA 仍指向 topic-bank.html，应为 learn.html 或具体下一课（"${lastCta[2]}"）`);
    } else if (target !== 'learn.html' && !fs.existsSync(path.join(ROOT, target))) {
      fail(file, `完成页 CTA 指向的文件不存在: ${target}`);
    }
  }

  // F. h.lit 契约三方核对（展示文案 / finish()写入 / atoms 官方设计）
  const finishMatch = html.match(/function finish\(\)\{[\s\S]*?\}catch\(e\)\{\}\s*\}/);
  if (finishMatch) {
    const writeDims = [...finishMatch[0].matchAll(/h\.lit\.([原判用])\+\+/g)].map(m => m[1]).sort().join('');
    const dispMatch = html.match(/"rw lit">[\s\S]*?<\/svg>([^<]*)\+1/);
    const dispText = dispMatch ? dispMatch[1] : '';
    const dispDims = Object.keys(DIM).filter(k => dispText.includes(k)).map(k => DIM[k]).sort().join('');
    if (writeDims && dispDims && writeDims !== dispDims) {
      fail(file, `h.lit 展示文案[${dispDims}] 与 finish()写入[${writeDims}] 不一致`);
    }
    const atom = atomFor(file);
    if (atom && atom.literacy) {
      const officialDims = atom.literacy.map(l => DIM[l] || l).sort().join('');
      if (writeDims && officialDims && writeDims !== officialDims) {
        fail(file, `finish()写入维度[${writeDims}] 与官方设计 explore-atoms.json literacy[${officialDims}] 不一致`);
      }
    } else if (atoms.length) {
      warn(file, '未在 design/atoms/*.json 中找到对应 impl 条目，无法核对 h.lit 权威依据');
    }
  } else if (/function finish\(\)/.test(html)) {
    warn(file, 'finish() 存在但正则未能提取完整函数体，请人工核对 h.lit 写入');
  }

  // G. 入口覆盖（仅对 lesson-*-v2.html 生效，sample-lesson.html 是旧版过渡页不做要求）
  if (!LEGACY_PAGES.includes(file)) {
    const inHome = Object.values(homeLinks).includes(file);
    const inLearn = Object.values(learnLinks).includes(file);
    const inTopicBank = Object.values(topicBankLinks).includes(file);
    if (!inHome) fail(file, '未出现在 home.html 的 LESSONS 数组里（首页找不到入口）');
    if (!inLearn) fail(file, '未出现在 learn.html 的 LINK 映射里（课程地图点不进去）');
    if (!inTopicBank) fail(file, '未出现在 topic-bank.html 的 LINK 映射里（选题总库点不进去）');
  }

  // H. 徽章体系：badges.js 引入 + finish() 里调用 Badges.touch(h)
  if (/function finish\(\)/.test(html)) {
    if (!/<script src="assets\/badges\.js">/.test(html)) fail(file, '未引入 assets/badges.js（徽章体系读不到这节课的完成事件）');
    if (!/Badges\.touch\(h\)/.test(html)) fail(file, 'finish() 里未调用 Badges.touch(h)（「连续天数」徽章的 streak 字段不会更新）');
  }

  // I. 展示文案：<title>/.crumb 里的课程编号必须是"第N课"，不能漏改回内部键"探N"
  const titleMatch = html.match(/<title>([^<]*)<\/title>/);
  if (titleMatch && /探\d+\s*·/.test(titleMatch[1])) fail(file, '<title> 里仍用内部键"探N"展示，应改为"第N课"（见 templates/lesson-v2.template.html 顶部注释）');
  const crumbMatch = html.match(/class="crumb">([\s\S]*?)<\/div>/);
  if (crumbMatch && /探\d+\s*·/.test(crumbMatch[1])) fail(file, '.crumb 里仍用内部键"探N"展示，应改为"第N课"');

  // J. 离线兜底（非阻断，仅提醒）：SEEDS 存在时最好配一份 FALLBACK，否则问小博断网时只会道歉
  if (/var SEEDS=/.test(html) && !/var FALLBACK=/.test(html)) {
    warn(file, '有 SEEDS 但没有 FALLBACK——问小博断网时这几个常见问题也只会显示通用道歉语，建议参照其他13节课补上离线兜底答案');
  }
}

// ---- 汇总 ----
console.log(`\n校验 ${lessonFiles.length} 个课程页...\n`);
if (warnings.length) { console.log(warnings.join('\n')); console.log(''); }
if (failures.length) {
  console.log(failures.join('\n'));
  console.log(`\n❌ 共 ${failures.length} 处失败，${warnings.length} 处警告。`);
  process.exit(1);
} else {
  console.log(`✅ 全部通过（${warnings.length} 处警告，非阻断）。`);
  process.exit(0);
}
