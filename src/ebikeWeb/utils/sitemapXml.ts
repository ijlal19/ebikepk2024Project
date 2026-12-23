export function xmlEscape(value: unknown) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!)); }
export function sitemapXml(rows: Array<{
    url: string;
    lastModified?: string;
}>, index = false) {
    const tag = index ? 'sitemap' : 'url';
    return `<?xml version="1.0" encoding="UTF-8"?><${index ? 'sitemapindex' : 'urlset'} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${rows.map(row => `<${tag}><loc>${xmlEscape(row.url)}</loc>${row.lastModified && !Number.isNaN(Date.parse(row.lastModified)) ? '<lastmod>' + new Date(row.lastModified).toISOString() + '</lastmod>' : ''}</${tag}>`).join('')}</${index ? 'sitemapindex' : 'urlset'}>`;
}
