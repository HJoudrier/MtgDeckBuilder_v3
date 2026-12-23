/* =====================================================================
   js/forge/regles/forgeCopiesAbilite.js — Copier un sort ou une capacité qu'on vient de payer

   Lot F99. Sunken Palace : « when you spend this mana to cast a spell or
   activate an ability, copy that spell or ability ». Le déclencheur
   `SpellAbilityCast` écoute les deux : un sort lancé, une capacité activée
   (jamais une capacité de mana, qui n'utilise pas la pile). La copie d'un
   sort existe déjà (js/forge/regles/forgeCopies.js) ; celle d'une capacité reprend son
   élément de pile, avec de nouvelles cibles si le texte le permet.
   ===================================================================== */

forgeMode('SpellAbilityCast', ['ValidSA', 'ValidActivatingPlayer'], (P, t, e, s, env) => {
  const sorts = /\bSpell\b/.test(t.ValidSA || 'Spell,Activated'), caps = /\bActivated\b/.test(t.ValidSA || 'Spell,Activated');
  return ((e.t === 'lance' && sorts) || (e.t === 'active' && caps && !e.loyaute)) && joueurOuRien(P, e.joueur, t.ValidActivatingPlayer, s, env);
});

/* « This ability can't be copied » (Gogo, Master of Mimicry). */
const incopiable = it => (it.effets || []).some(ef => (ef.ops || []).some(op => op.t && op.t.CantCopy === 'True'));

/* Copier un élément de pile qui n'est pas un sort, avec de nouvelles cibles si l'on veut. */
function* copieCapacite(P, j, it, nouvelles) {
  if (incopiable(it)) return;
  const src = obj(P, it.source) || it.lki;
  const effets = it.effets.map(ef => ({...ef, cibles: ef.cibles.map(c => c.slice())}));
  /* De nouvelles cibles, emplacement par emplacement : qui garde les mêmes les redit simplement. */
  if (nouvelles && src) for (const ef of effets) {
    if (!ef.slots || !ef.slots.length) continue;
    const c = yield* choisitCibles(P, j, src, ef.slots, src.lki ? src.couleurs : src.def.couleurs, {});
    if (c) ef.cibles = c;
  }
  P.pile.push({...it, id: P.prochainId++, copie: true, ctrl: j, effets, nom: it.nom + ' (copie)', manaDeSources: null});
  P.ver++;
  jn(P, 'jn.copieCapacite', {jo: P.joueurs[j].nom, carte: it.nom});
}

/* « Copy target activated or triggered ability you control » (Strionic Resonator, Lithoform Engine) : la cible est un élément de
   pile, non un objet, et la copie d'un sort (js/forge/regles/forgeCopies.js) ne la voit pas. */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const caps = env.op.slot != null ? (env.ctx.cibles[env.op.slot] || []).map(c => capacitePile(P, c)).filter(Boolean) : [];
  if (!caps.length) return yield* g(P, t, env);
  const j = t.Controller ? forgeDefinis(P, t.Controller, env).map(x => joueurDe(x))[0] : env.ctrl;
  if (j == null) return;
  for (const it of caps) for (let k = 0, n = Math.max(0, forgeNombre(P, t.Amount || 1, env)); k < n; k++) yield* copieCapacite(P, j, it, t.MayChooseTarget === 'True');
})(FORGE_API.CopySpellAbility.gen);

/* « Defined$ TriggeredSpellAbility » : le sort, ou — pour une capacité activée — son élément de pile. */
FORGE_API.CopySpellAbility.gen = (g => function* (P, t, env) {
  const e = (env.ctx || {}).evt || {};
  if (t.Defined !== 'TriggeredSpellAbility' || e.t !== 'active') return yield* g(P, t, env);
  const j = t.Controller ? forgeDefinis(P, t.Controller, env).map(x => joueurDe(x))[0] : env.ctrl;
  const it = [...P.pile].reverse().find(x => x.capacite && x.source === e.id && !x.copie);
  if (j == null || !it) return;
  yield* copieCapacite(P, j, it, t.MayChooseTarget === 'True');
})(FORGE_API.CopySpellAbility.gen);
