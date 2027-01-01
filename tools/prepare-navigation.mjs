import fs from 'node:fs/promises';
import path from 'node:path';

// Single source for the "Hizmetler" menu. Every page is stored with its own copy of the
// header, so the grouped menu is written into the build output instead of 1,200+ sources.
const groups = [
  ['İnceleme ve rapor', [
    ['/deprem-performans-analizi', 'Yapı Performans Analizi'],
    ['/riskli-yapi-tespiti', 'Riskli Yapı Tespiti'],
    ['/depreme-dayaniklilik-raporu', 'Depreme Dayanıklılık Raporu'],
    ['/guclendirme-projesi-cizimi', 'Güçlendirme Projesi Hazırlama'],
    ['/universite-onay-sureci', 'Üniversite Değerlendirme ve Onay Süreci'],
    ['/tasarim-gozetmenligi', 'Tasarım Gözetmenliği'],
  ]],
  ['Güçlendirme', [
    ['/yapi-guclendirme', 'Yapısal Güçlendirme'],
    ['/betonarme-guclendirme', 'Betonarme Yapı Güçlendirme'],
    ['/kolon-guclendirme', 'Karbon Fiber (CFRP) Güçlendirme'],
    ['/celik-guclendirme', 'Çelik Güçlendirme'],
    ['/tarihi-eser-guclendirme', 'Tarihi ve Yığma Yapı Güçlendirme'],
  ]],
  ['Eleman ve bağlantı işleri', [
    ['/temel-guclendirme', 'Temel Güçlendirme'],
    ['/kiris-doseme-guclendirme', 'Kiriş ve Döşeme Güçlendirme'],
    ['/perde-duvar-guclendirme', 'Perde ve Duvar Güçlendirme'],
    ['/ankraj-guclendirme', 'Ankraj ve Bağlantı İmalatları'],
    ['/epoksi-enjeksiyon', 'Yapısal Onarım ve Enjeksiyon'],
    ['/karot-delim', 'Güçlendirme Amaçlı Karot'],
  ]],
];
const link = ([href, label]) => `<a href="${href}">${label}</a>`;
const menu = '<div class="yg-mega-links yg-mega-grouped">'
  + '<div class="yg-mega-top"><a href="/hizmetler">Tüm hizmetler</a><a href="/uzmanlik-alanlarimiz">Uzmanlık alanlarımız</a></div>'
  + groups.map(([title, items]) => `<div class="yg-mega-group"><p>${title}</p>${items.map(link).join('')}</div>`).join('')
  + '</div></details>';
const existing = /<div class="yg-mega-links">[\s\S]*?<\/div>\s*<\/details>/;

export async function prepareNavigation(output) {
  let pages = 0;
  async function walk(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) { await walk(filename); continue; }
      if (!entry.name.endsWith('.html')) continue;
      const source = await fs.readFile(filename, 'utf8');
      if (!existing.test(source)) continue;
      await fs.writeFile(filename, source.replace(existing, () => menu), 'utf8');
      pages++;
    }
  }
  await walk(output);
  console.log(`Navigation preparation: grouped service menu on ${pages} pages.`);
  return pages;
}
