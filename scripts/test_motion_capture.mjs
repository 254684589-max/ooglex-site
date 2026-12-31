import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const dir = resolve(import.meta.dirname, '..');
const read = p => readFileSync(resolve(dir, p), 'utf8');
const product = read('motion-capture/index.html');
const home = read('index.html');
const library = read('motion-studio/index.html');
const sitemap = read('sitemap.xml');
test('new independent product, existing library and localized home entries coexist', () => {
  assert.match(home, /href="motion-capture\/"[\s\S]{0,550}item\.motionCapture\.name/);
  assert.match(home, /"item\.motionCapture\.name":/);
  assert.match(home, /"item\.motionCapture\.desc":/);
  assert.match(home, /href="motion-studio\/">/);
  assert.match(library, /href="\.\.\/motion-capture\/">AI 动作采集/);
});
test('product anchor navigation, image and workspace destinations are valid', () => {
  for (const [, anchor] of product.matchAll(/href="#([^"]+)"/g))
    assert.ok(product.includes('id="' + anchor + '"'), 'missing anchor ' + anchor);
  for (const [, path] of product.matchAll(/(?:href|src)="((?:\.\.\/motion-studio\/|\.\/motion\.css)[^"#]*)"/g))
    assert.ok(existsSync(resolve(dir, 'motion-capture', path)), 'missing asset ' + path);
  assert.match(product, /href="\.\.\/motion-studio\/capture\.html"/);
  assert.match(product, /href="\.\.\/motion-studio\/chinese-kung-fu\.html"/);
  assert.doesNotMatch(product, /<script\b|<iframe\b|<form\b|<video\b|<model-viewer\b/);
});
test('pricing and availability remain honest, no live checkout or promised commercial license', () => {
  assert.match(product, /均不可购买/);
  assert.match(product, /公众账号权益、任务额度、支付与自动调度仍待接入/);
  assert.match(product, /暂不授权商用/);
  assert.match(product, /访问令牌/);
  assert.match(product, /尚无公众云端计算购买或自动派单能力/);
  assert.doesNotMatch(product, /stripe\.com|checkout\.com|paypal\.com|<input\b/);
});
test('canonical and sitemap support product discoverability', () => {
  const url = 'https://www.ooglex.com/motion-capture/';
  assert.ok(product.includes('rel="canonical" href="' + url + '"'));
  assert.ok(product.includes('name="description"'));
  assert.equal(sitemap.split('<loc>' + url + '</loc>').length, 2);
});
