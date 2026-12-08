/**
 * The app uses hash routing (https://host/#/dashboard). Links saved before that
 * (https://host/dashboard) still reach index.html because the server falls back
 * to it, so convert them to the hash form instead of showing a blank page.
 *
 * Returns the URL to redirect to, or null when no redirect is needed.
 * Old branch links used the integer id (/directory/branches/4); those ids are no
 * longer valid addresses, so they go to the Directory list.
 */
export function legacyPathToHash({ pathname = '/', search = '', hash = '' } = {}) {
    if (hash.startsWith('#/')) return null;            // already a hash route
    if (pathname === '/' || pathname === '') return null;
    if (/^\/directory\/branches\/\d+\/?$/.test(pathname)) return '/#/directory';
    return `/#${pathname}${search}`;
}
