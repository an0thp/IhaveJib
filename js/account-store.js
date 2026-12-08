(() => {
  const prefix = "jibMember:";
  const sessionKey = "jibMemberSession";
  const normalize = (email) => String(email || "").trim().toLowerCase();
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const keyFor = (email, field) => prefix + encodeURIComponent(email) + ":" + field;
  const changed = () => window.dispatchEvent(new Event("jib-account-changed"));
  const primary = normalize(localStorage.getItem("jibAccountEmail"));
  const legacy = normalize(localStorage.getItem("signupEmail"));
  const importAccount = (email, name, hash, phone = "") => {
    if (email && hash && !read(keyFor(email, "credentials"), null)) {
      write(keyFor(email, "credentials"), { hash });
      write(keyFor(email, "profile"), { name: name || "", phone });
    }
  };
  importAccount(primary, localStorage.getItem("jibAccountName"),
    localStorage.getItem("jibAccountPasswordHash"), localStorage.getItem("jibAccountPhone") || "");
  importAccount(legacy, localStorage.getItem("signupName"), localStorage.getItem("signupPasswordHash"));

  const clearSession = () => {
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of [sessionKey, "jibAccountLoggedIn", "isLoggedIn"]) storage.removeItem(key);
    }
  };
  if (!sessionStorage.getItem(sessionKey) && !localStorage.getItem(sessionKey)) {
    const legacyStorage = sessionStorage.getItem("jibAccountLoggedIn") === "true" ? sessionStorage : localStorage;
    const previous = legacyStorage.getItem("jibAccountLoggedIn") === "true" ? primary || legacy
      : localStorage.getItem("isLoggedIn") === "true" ? legacy || primary : "";
    if (previous && read(keyFor(previous, "credentials"), null)) {
      clearSession();
      legacyStorage.setItem(sessionKey, previous);
    }
  }
  const current = () => {
    const email = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey);
    return email && read(keyFor(email, "credentials"), null) ? email : null;
  };
  const hashPassword = async (password) => {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
    return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  const get = (field, fallback) => {
    const email = current();
    return email ? read(keyFor(email, field), fallback) : fallback;
  };
  const set = (field, value) => {
    const email = current();
    if (!email) return false;
    write(keyFor(email, field), value);
    return true;
  };
  window.JIBAccount = {
    current, get, set, changed,
    profile: () => {
      const profile = get("profile", {});
      return { ...profile, email: profile.email || current() };
    },
    lastEmail: () => localStorage.getItem("jibLastMemberEmail") || primary || legacy,
    orders: () => {
      const email = current();
      const orders = read("jibOrders", []);
      return email && Array.isArray(orders) ? orders.filter((order) => order?.accountEmail === email) : [];
    },
    async signup(email, password, profile) {
      email = normalize(email);
      const hash = await hashPassword(password);
      if (read(keyFor(email, "credentials"), null)) return false;
      write(keyFor(email, "profile"), profile);
      write(keyFor(email, "credentials"), { hash });
      clearSession();
      localStorage.setItem("jibLastMemberEmail", email);
      changed();
      return true;
    },
    async login(email, password, remember = true) {
      email = normalize(email);
      const credentials = read(keyFor(email, "credentials"), null);
      if (!credentials || credentials.hash !== await hashPassword(password)) return false;
      clearSession();
      (remember ? localStorage : sessionStorage).setItem(sessionKey, email);
      localStorage.setItem("jibLastMemberEmail", email);
      changed();
      return true;
    },
    logout() {
      clearSession();
      changed();
    }
  };
  window.addEventListener("storage", (event) => {
    if (event.key === sessionKey || event.key === null || event.key === keyFor(current() || "", "profile")) changed();
  });
})();
