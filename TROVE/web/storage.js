export default { async getItem(k) { return localStorage.getItem(k); }, async setItem(k, v) { localStorage.setItem(k, v); } };
