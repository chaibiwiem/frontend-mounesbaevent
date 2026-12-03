// Affiche un texte libre saisi par un prestataire (description de la fiche,
// des packs) avec une mise en forme simple, SANS jamais interpreter de HTML
// (aucun dangerouslySetInnerHTML - CLAUDE.md, XSS) : tout est construit en
// elements React, le texte reste echappe.
//   - ligne vide            -> nouveau paragraphe
//   - retour a la ligne     -> conserve
//   - "- ", "• ", "* "      -> puce (liste)
//   - **texte**             -> gras
//   - puce "Libelle : ..."  -> libelle en gras (ex. "Lieu : Tunis")

const BULLET = /^\s*(?:[-•*●▪]|\d+[.)])\s+/;
// Libelle court en debut de puce, avant " :" (ex. "Spécialité :", "Téléphone :").
const LABEL = /^([^:.!?]{1,30}?)\s*:\s/;

// Le serveur (sanitize-html) enregistre &, < et > sous forme d'entites :
// on les reaffiche en caracteres normaux (React les echappe a nouveau).
function decodeEntities(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function renderInline(text, keyPrefix) {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={`${keyPrefix}-${i}`} className="font-semibold text-gray-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

function renderBullet(text, key) {
  const label = text.match(LABEL);
  if (label && !text.startsWith('**')) {
    return (
      <li key={key}>
        <strong className="font-semibold text-gray-900">{label[1]} :</strong>{' '}
        {renderInline(text.slice(label[0].length), key)}
      </li>
    );
  }
  return <li key={key}>{renderInline(text, key)}</li>;
}

function renderParagraph(paragraph, pIndex, listClassName) {
  const blocks = [];
  paragraph.split('\n').forEach((line) => {
    const isBullet = BULLET.test(line);
    const last = blocks[blocks.length - 1];
    if (last && last.isBullet === isBullet) last.lines.push(line);
    else blocks.push({ isBullet, lines: [line] });
  });

  return blocks.map((block, bIndex) => {
    const key = `${pIndex}-${bIndex}`;
    if (block.isBullet) {
      return (
        <ul key={key} className={listClassName}>
          {block.lines.map((line, i) => renderBullet(line.replace(BULLET, ''), `${key}-${i}`))}
        </ul>
      );
    }
    return (
      <p key={key} className="whitespace-pre-line">
        {renderInline(block.lines.join('\n'), key)}
      </p>
    );
  });
}

function FormattedText({ text, className = '', listClassName = 'list-disc space-y-1 pl-5' }) {
  if (!text) return null;
  const paragraphs = decodeEntities(String(text))
    .replace(/\r\n?/g, '\n')
    .trim()
    .split(/\n\s*\n/);

  return (
    <div className={`space-y-3 ${className}`}>
      {paragraphs.map((paragraph, i) => renderParagraph(paragraph, i, listClassName))}
    </div>
  );
}

export default FormattedText;
