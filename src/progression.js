export function createProgression(onChange = () => {}) {
  let stage = "ready";
  const next = {
    ready: { ignite: "burning" },
    burning: { finish: "revealed" },
    revealed: { open: "envelope" },
    envelope: { unseal: 'opening', close: 'revealed' },
    opening: { unfold: 'letter', close: 'revealed' },
    letter: { close: "revealed" },
  };
  return {
    get stage() {
      return stage;
    },
    send(event) {
      const target = event === "reset" ? "ready" : next[stage][event];
      if (!target) return false;
      stage = target;
      onChange(stage);
      return true;
    },
  };
}
