/* =====================================================================
   js/forge/regles/forgeVitesseMax.js — « Max speed — … » : ce que la vitesse maximale accorde

   Lot F140. Forge écrit ces lignes comme une statique qui accorde,
   sous `Condition$ MaxSpeed`, une capacité, un remplacement ou une
   permission à la carte elle-même. Le moteur sait déjà tenir chacune de
   ces choses à sa manière ; la statique qui les enveloppe n'est qu'un
   détour. On la défait donc à la lecture du script :
   - la capacité activée depuis le cimetière (les Surveyors : « {3}, exile
     this card from your graveyard: draw a card ») devient une capacité de
     la carte, gardée par `Activation$ MaxSpeed` ;
   - le remplacement (Vnwxt : piocher deux cartes ; Far Fortune : un
     dégât de plus) devient un remplacement marqué `vitesseMax`, que
     `remplacementsEnJeu()` n'écoute qu'à la vitesse 4 ;
   - la permission de jouer depuis le cimetière (Lightwheel Enhancements)
     devient la statique elle-même, sous `Condition$ MaxSpeed`.
   Seul le cas de la carte seule est repris : un Max speed qui accorde
   autre chose à autre chose reste hors du moteur.
   ===================================================================== */

forgeSait('param', 'Draw.MaxSpeed', 'DamageDone.MaxSpeed');

/* Le nom unique d'un SVar accordé par la statique, ou null. */
function nomAccordeVitesse(t, cle) {
  const v = String(t[cle] || '').trim();
  return /^\w+$/.test(v) ? v : null;
}

/* Défait les statiques « Max speed » d'une face, en place. */
function defaitVitesseMax(f) {
  const sv = n => (n && f.svars[n] ? forgeTable(f.svars[n]) : null);
  f.s = f.s.map(t => {
    const seul = t.Mode === 'Continuous' && t.Condition === 'MaxSpeed' && (t.AffectedDefined === 'Self' || t.Affected === 'Card.Self') && !t.AddKeyword && !t.AddPower && !t.AddSVar && !t.AddTrigger;
    if (!seul) return t;
    const a = sv(nomAccordeVitesse(t, 'AddAbility')), r = sv(nomAccordeVitesse(t, 'AddReplacementEffect')), g = sv(nomAccordeVitesse(t, 'AddStaticAbility'));
    /* Depuis le cimetière seulement : sur le champ, la statique courante les tient déjà. */
    if (a && !r && !g && a.ActivationZone === 'Graveyard') { f.a.push({...a, Activation: 'MaxSpeed'}); return null; }
    if (r && !a && !g && /^(Draw|DamageDone)$/.test(r.Event)) { f.r.push({...r, MaxSpeed: 'True'}); return null; }
    if (g && !a && !r && t.EffectZone === 'Graveyard' && g.MayPlay === 'True') return {...g, Condition: 'MaxSpeed'};
    return t;
  }).filter(Boolean);
}

lisScriptForge = (g => function (texte) {
  const s = g(texte);
  if (/Condition\$ MaxSpeed/.test(String(texte || ''))) s.faces.forEach(defaitVitesseMax);
  return s;
})(lisScriptForge);

/* Un remplacement de vitesse maximale ne vaut qu'à la vitesse 4 : le
   remplacement porte son drapeau, posé quand la forme est construite. */
remplacementForge = (g => function (def, face, r) {
  const k = (def.remplacements || []).length, ok = g(def, face, r);
  if (ok && r.MaxSpeed === 'True' && (def.remplacements || []).length === k + 1) def.remplacements[k].vitesseMax = true;
  return ok;
})(remplacementForge);

remplacementsEnJeu = (g => function (P) {
  const r = g(P);
  return r.some(x => x.r.vitesseMax) ? r.filter(x => !x.r.vitesseMax || FORGE_CONDITIONS.MaxSpeed(P, {ctrl: x.src.ctrl})) : r;
})(remplacementsEnJeu);
