"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import SignalField from "./SignalField";
import s from "./chapters.module.css";

type Recording = { title: string; caption: string; src: string; transcript: string; kind: "demo" | "feedback" };

const featured: Recording = {
  kind: "demo",
  title: "Amostra do player",
  caption: "Áudio instrumental de demonstração",
  src: "/chapters/amostra.mp3",
  transcript: "Uma sequência curta de cinco notas instrumentais. Esta gravação serve para testar a reprodução.",
};

export default function Feedback({ allowLocalPreview }: { allowLocalPreview: boolean }) {
  const [file, setFile] = useState<{ name: string; url: string } | null>(null);
  const [error, setError] = useState("");
  const fileId = useId();
  const title = file?.name ?? featured.title;
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);

  function previewFile(event: ChangeEvent<HTMLInputElement>) {
    const selection = event.target.files?.[0];
    if (!selection) return;
    setError("");
    setFile({ name: selection.name, url: URL.createObjectURL(selection) });
    event.target.value = "";
  }

  return (
    <section id="feedback" className={s.feedback} aria-labelledby="feedback-title">
      <SignalField surface="paper" />
      <div className={s.wrap}>
        <div className={s.voiceGrid}>
          <div className={s.voiceCopy}>
            <p className={s.kicker}>Feedback dos provedores</p>
            <h2 id="feedback-title" className={s.heading}>O plantão, por<br /><em>quem contrata.</em></h2>
            <p className={s.lead}>Nos retornos que recebemos, os provedores destacam a profundidade do diagnóstico e o cuidado com que o técnico conduz cada conversa.</p>
          </div>
          <div className={s.voicePlayer}>
            <div className={s.voiceMeta}><span>{file ? "Arquivo do seu dispositivo" : featured.caption}</span>
              <span className={s.audioGlyph} aria-hidden="true"><i /><i /><i /><i /><i /></span>
            </div>
            <h3>{title}</h3>
            <audio key={file?.url ?? featured.src} controls preload="none" aria-label={title}
              src={file?.url ?? featured.src} onError={() => setError("Este áudio não pôde ser reproduzido. Experimente um arquivo MP3, M4A ou OGG.")}>
              Seu navegador não oferece reprodução de áudio.
            </audio>
            {error && <p role="status" className={s.mediaError}>{error}</p>}
            {!file && <details className={s.transcript}><summary>{featured.kind === "feedback" ? "Ler transcrição" : "Descrição da amostra"}</summary><p>{featured.transcript}</p></details>}
            {allowLocalPreview && (
              <div className={s.localPreview}>
                <input id={fileId} className={s.visuallyHidden} type="file" accept="audio/*,.mp3,.m4a,.ogg,.opus,.wav,.webm" onChange={previewFile} />
                <label htmlFor={fileId}>{file ? "Escolher outro áudio" : "Testar meu áudio nesta prévia"}</label>
                {file && <button type="button" onClick={() => { setFile(null); setError(""); }}>Voltar à amostra</button>}
                <small>O arquivo toca só no seu navegador.</small>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
