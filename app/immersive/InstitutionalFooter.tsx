import type { ReactNode } from "react";
import { Footer } from "../components";
import SignalField from "./SignalField";
import { sections } from "./navigation";
import surface from "./surfaces.module.css";
import s from "./chapters.module.css";

export default function InstitutionalFooter({ children, product = false, contact }: {
  children: ReactNode; product?: boolean; contact: string;
}) {
  const navigation = sections.map(([label, id]) => [label, (product ? "/" : "") + "#" + id]);
  navigation.push(["Conecta Base", "/conecta-base"]);
  const description = product
    ? "Contato ativo com os assinantes do seu provedor após visitas, chamados recorrentes e relatos de insatisfação."
    : "Plantão de suporte para provedores de internet. Técnicos de telecom acompanham cada atendimento remoto do início ao fim.";
  return (
    <div className={surface.ending}>
      <SignalField surface="closing" mirrored />
      {children}
      <div className={s.footerFrame}>
        <Footer navigation={navigation} contact={contact} description={description} />
      </div>
    </div>
  );
}
