const Cookies = require('js-cookie');
import Gconfig from 'globalconfig';
export async function marketplaceClient(path: string, method = 'GET', body?: any, admin = false) {
    let token = Cookies.get('accessToken_e');
    if (admin) {
        try {
            token = JSON.parse(Cookies.get('userData_ebike_panel') || '{}').accessToken;
        }
        catch {
            token = undefined;
        }
    }
    if (!token)
        throw new Error('Please log in to continue.');
    const response = await fetch(`${Gconfig.ebikeApi}${path}`, { method, headers: { 'Content-Type': 'application/json', 'x-access-token': token }, cache: 'no-store', ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    if (!response.ok || result.auth === false)
        throw new Error(result.message || `Request failed (${response.status})`);
    return result;
}
