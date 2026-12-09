import type { ReactNode } from "react";
import { Footer } from "../components";
import SignalField from "./SignalField";
import surface from "./surfaces.module.css";
import s from "./chapters.module.css";

const links = [
  ["Home", "inicio"], ["Serviços", "solucoes"], ["Como funciona", "operacao"],
  ["Diferenciais", "atendimentos"], ["Sobre", "sobre"], ["Contato", "contato"],
];

export default function InstitutionalFooter({ children, product = false }: { children: ReactNode; product?: boolean }) {
  const navigation = links.map(([label, id]) => [label, (product ? "/" : "") + "#" + id]);
  return (
    <div className={surface.ending}>
      <SignalField surface="closing" mirrored />
      {children}
      <div className={s.footerFrame}><Footer navigation={navigation} /></div>
    </div>
  );
}
