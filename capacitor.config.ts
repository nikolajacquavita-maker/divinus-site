import type { CapacitorConfig } from "@capacitor/cli";

// O app é uma "casca" que abre o site. Quando o site é atualizado, o app
// atualiza junto, sem precisar reenviar para as lojas.
const config: CapacitorConfig = {
  appId: "br.com.divinusbr.app",
  appName: "Divinus",
  webDir: "mobile-www",
  server: {
    url: "https://divinusbr.com",
    cleartext: false,
  },
};

export default config;
