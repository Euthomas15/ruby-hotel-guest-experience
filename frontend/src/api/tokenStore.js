function createTokenStore(key) {
  return {
    get: () => sessionStorage.getItem(key),
    set: (token) => (token ? sessionStorage.setItem(key, token) : sessionStorage.removeItem(key)),
    clear: () => sessionStorage.removeItem(key),
  };
}

export const tokenStores = {
  guest: createTokenStore('ruby-guest-token'),
  staff: createTokenStore('ruby-staff-token'),
};
