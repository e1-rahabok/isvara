import { THEME_IDS } from './themes';

// The script that sets the saved theme before the first paint. The layout puts it in every page, and the script
// policy of a page drawn per request names its hash (middleware.ts), since the layout cannot read that page's nonce
// without making every page drawn per request.
export const noFlash = `(function(){try{var t=localStorage.getItem('iops:theme');if(${JSON.stringify(THEME_IDS).replace(/[<>\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)}.indexOf(t)>-1)document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;
