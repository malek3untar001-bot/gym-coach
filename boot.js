// boot.js — نقطة التشغيل في النسخة المستقلة. التخزين على الجهاز فقط.
import { mountApp } from './app.js';

const KEY = 'gymlog.v1';
const root = document.getElementById('root');

const store = {
  get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* مساحة ممتلئة */ } },
};

mountApp(root, store);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
