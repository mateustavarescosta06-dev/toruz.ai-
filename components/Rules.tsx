/** Ícones de linha, finos, como os da página de implantação da Wonderful. */
const icons = [
  <svg key="dono" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>,
  <svg key="registro" viewBox="0 0 24 24"><path d="M7 4h10v16H7z" /><path d="M10 9h4M10 12h4M10 15h2" /></svg>,
  <svg key="aprovacao" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M8.5 12.2l2.4 2.4 4.6-5" /></svg>,
  <svg key="modulo" viewBox="0 0 24 24"><path d="M12 4l8 4-8 4-8-4z" /><path d="M4 12l8 4 8-4M4 16l8 4 8-4" /></svg>,
];

const controls: [string, string][] = [
  ["Cada agente tem um dono", "Uma pessoa da sua equipe responde por ele e acompanha o que ele faz."],
  ["Tudo fica registrado", "Cada ação do agente fica no histórico: o que fez, quando e quem aprovou."],
  ["Aprovação onde importa", "Pagamentos, preços e publicações esperam uma pessoa da equipe aprovar."],
  ["Um módulo por vez", "Cada módulo entra em produção ligado aos sistemas que você já usa."],
];

/** As regras de controle, numa grade de quatro com ícones de linha, como o "Deploy anywhere" da Wonderful. */
export function Rules() {
  return (
    <section className="w-sec rules" aria-labelledby="regras-titulo">
      <div className="w-wrap">
        <div className="rules-head" data-reveal>
          <h2 id="regras-titulo">Sob o controle da sua equipe.</h2>
          <p>Os agentes trabalham dentro de regras claras, combinadas com você antes de entrar em produção.</p>
        </div>
        <ul className="rules-grid">
          {controls.map(([t, txt], i) => (
            <li key={t} data-reveal>
              <span className="rules-icon" aria-hidden="true">{icons[i]}</span>
              <h3>{t}</h3>
              <p>{txt}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
