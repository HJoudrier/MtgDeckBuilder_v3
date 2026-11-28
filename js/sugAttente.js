/* =====================================================================
   js/sugAttente.js — Un ajout au deck ne renote pas sans qu'on le demande

   Dans les onglets EDHREC et Catalogue, on parcourt une longue liste de
   vignettes et l'on en monte une dans le deck, puis une autre. Renoter à chaque
   ajout coûte des secondes et réarrange ce qu'on avait sous les yeux ; ici, la
   liste reste telle quelle et un bandeau demande si les scores et les
   recommandations doivent être repris. La réponse est « Mettre à jour », ou le
   premier geste qui renote de toute façon (un filtre, une couleur, un format).
   ===================================================================== */

/* Une question reste posée. C'est le fil d'une séance, pas un réglage : rien
   n'en va dans `snapshot()`. */
let SUG_ATTENTE = false;

/* La liste qu'on parcourt est-elle de celles qu'un ajout ne doit pas bousculer ?
   Le graphe, lui, reste renoté sur-le-champ : il se dessine d'après le deck. */
function ongletAParcourir() {
  return S.onglet === 'edhrec' || S.onglet === 'catalogue';
}

/* Le deck vient de changer : renoter tout de suite, ou demander. On ne
   demande que si l'on a une sélection à garder et que rien d'autre qu'une
   carte de plus ou de moins la rend caduque — un commandant désigné par cet
   ajout change l'identité, donc tout le vivier, et se renote sans question. */
function deckChange(raison) {
  const base = SUG_MEMO.liste && SUG_MEMO.base === signatureCandidats();
  if (!ongletAParcourir() || !base || recalculEnCours) {
    recalculerAvecProgression(raison);
    return;
  }
  SUG_ATTENTE = true;
  const ancre = releveAncre();
  renderAll();
  restaureAncre(ancre);
}

/* La question est-elle encore à poser ? Elle tombe d'elle-même si la notation
   a rattrapé le deck entre-temps, ou si autre chose que le deck a changé. */
function suggestionsEnAttente() {
  return SUG_ATTENTE && !!SUG_MEMO.liste && SUG_MEMO.base === signatureCandidats();
}

/* Un recalcul répond à la question, quelle qu'en soit la cause. */
function renoteSuggestions() {
  SUG_ATTENTE = false;
}

function bandeauAttente() {
  if (!suggestionsEnAttente() || SUG_MEMO.sig === signatureSuggestions()) return '';
  return `<div class="bandeau-attente small" role="status" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
    Le deck a changé : les scores et les recommandations datent d'avant. Les mettre à jour ?
    <button class="btn sm" data-act="majScores" title="Renoter les cartes d'après le deck actuel">Mettre à jour</button>
  </div>`;
}
