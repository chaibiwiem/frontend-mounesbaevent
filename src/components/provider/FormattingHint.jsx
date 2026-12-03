// Aide sous les champs Description (fiche, packs) : mise en forme reconnue
// par FormattedText sur la fiche publique.
function FormattingHint() {
  return (
    <p className="mt-1 text-xs text-gray-500">
      Mise en forme : ligne vide = nouveau paragraphe · « - » en début de ligne = puce ·
      « Lieu : Tunis » dans une puce = libellé en gras · **texte** = gras.
    </p>
  );
}

export default FormattingHint;
