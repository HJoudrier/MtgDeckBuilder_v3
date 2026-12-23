/* =====================================================================
   js/forge/regles/forgeAttacheHote.js — « Equipped creature has "{T}, Unattach ~: …" »

   Lot F141. Le coût `Unattach<OriginalHost/…>` d'une capacité qu'un
   Équipement accorde à la créature équipée : c'est l'Équipement qui se
   détache, non la créature qui paie (Heartseeker, Leonin Bola, Razor
   Boomerang, Surestrike Trident). La capacité accordée est partagée par
   toutes les créatures équipées ; le coût retrouve son Équipement en
   cherchant, parmi les permanents attachés à la source, celui dont une
   statique accorde cette capacité-là — le coût en est l'identité.
   ===================================================================== */

coutForge = (g => function (txt, ...r) { return g(typeof txt === 'string' ? txt.replace(/Unattach<OriginalHost\/[^>]*>/g, 'Unattach<1/OriginalHost>') : txt, ...r); })(coutForge);
COUTS_B.Unattach = (c, n, p) => { if (p[1] === 'OriginalHost') c.deseqHote = true; else c.deseq = true; return true; };
CHAMPS_COUTS_B.push('deseqHote');

/* L'Équipement attaché à cette créature qui lui accorde la capacité de ce coût. */
function hoteDuCout(P, o, c) {
  return P.champ.map(id => obj(P, id)).find(a => a.att === o.id && a.def.statiques.some(s => s.accorde && s.accorde.some(k => k.cout === c))) || null;
}

coutAutrePossibleB = (g => function (P, j, o, c) { return (!c.deseqHote || (o.zone === 'champ' && !!hoteDuCout(P, o, c))) && g(P, j, o, c); })(coutAutrePossibleB);
paieAutreB = (g => function* (P, j, o, c) {
  if (c.deseqHote) { const a = hoteDuCout(P, o, c); if (a) { o.hoteOrigine = a.id; a.att = null; P.ver++; } }
  yield* g(P, j, o, c);
})(paieAutreB);

/* « OriginalHost » : l'Équipement dont la capacité accordée vient d'être payée, noté sur la créature qui l'a jouée. */
forgeSait('defini', 'OriginalHost');
forgeDefinis = (g => function (P, val, env) {
  if (String(val || '').trim() !== 'OriginalHost') return g(P, val, env);
  const a = env.src && env.src.hoteOrigine != null ? obj(P, env.src.hoteOrigine) : null;
  return a ? [a] : [];
})(forgeDefinis);
