import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/servicos", destination: "/#solucoes", permanent: true },
      { source: "/como-funciona", destination: "/#operacao", permanent: true },
      { source: "/diferenciais", destination: "/#atendimentos", permanent: true },
      { source: "/sobre", destination: "/#sobre", permanent: true },
      { source: "/contato", destination: "/#contato", permanent: true },
    ];
  },
};

export default nextConfig;
