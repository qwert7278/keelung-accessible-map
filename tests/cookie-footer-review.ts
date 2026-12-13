import { saveConsent } from '../src/utils/consent';
const scenarios = [
  ['首頁', '/', '<footer class="site-footer"><nav class="footer-legal">網站政策</nav></footer>', '.footer-legal'],
  ['地圖', '/map', '<footer class="site-footer">回到首頁</footer>', 'footer.site-footer'],
  ['資訊頁', '/privacy', '<footer class="foot"><nav>資訊連結</nav></footer>', 'footer.foot nav'],
  ['管理頁', '/admin', '<footer class="site-footer">管理頁</footer>', ''],
] as const;
const controls = document.querySelector('#qa-controls')!;
const host = document.querySelector('#qa-footer')!;
const result = document.querySelector('#qa-result')!;
let expected = '';
let admin = false;
function scenario(index: number) {
  const [name, path, html, target] = scenarios[index];
  history.replaceState(null, '', path + '?cookie-footer-qa');
  expected = target; admin = path === '/admin';
  host.innerHTML = html;
  result.textContent = `情境：${name}`;
}
for (const [i, s] of scenarios.entries()) {
  const b = document.createElement('button'); b.textContent = `測試${s[0]}`; b.onclick = () => scenario(i); controls.append(b);
}
const verify = document.createElement('button'); verify.textContent = '驗證頁尾入口';
verify.onclick = () => {
  const buttons = document.querySelectorAll('.cookie-settings');
  const ok = admin ? buttons.length === 0 : buttons.length === 1 && buttons[0].parentElement === document.querySelector(expected);
  result.textContent = ok ? 'PASS：入口位置／admin 隱藏符合預期' : 'FAIL：入口位置錯誤';
}; controls.append(verify);
const verifyPanel = document.createElement('button'); verifyPanel.textContent = '驗證已開啟設定';
verifyPanel.onclick = () => { result.textContent = document.querySelector('.cookie-banner') ? 'PASS：設定面板已重新開啟' : 'FAIL：設定面板未開啟'; };
controls.append(verifyPanel);
saveConsent(false); scenario(0);
void import('../src/consent-entry');
