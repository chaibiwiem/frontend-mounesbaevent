import { sizedImage, sizedSrcSet } from '../utils/imageUrl';

// Image d'apercu d'une video :
// 1. vignette personnalisee (ou YouTube) si elle existe ;
// 2. sinon, pour un fichier envoye (MP4/WebM), une image de la video elle-meme :
//    le navigateur charge seulement le debut du fichier (preload="metadata")
//    et affiche l'image a 1 seconde (#t=1) - aucun traitement cote serveur ;
// 3. sinon (lien Vimeo sans vignette), un fond sombre.
function VideoPoster({ video, width = 480, className = '' }) {
  if (video.thumbnailUrl) {
    return (
      <img
        loading="lazy"
        decoding="async"
        src={sizedImage(video.thumbnailUrl, width)}
        srcSet={sizedSrcSet(video.thumbnailUrl, width)}
        alt=""
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (video.type === 'upload' && video.url) {
    return (
      <video
        src={`${video.url}#t=1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden="true"
        className={`pointer-events-none h-full w-full object-cover ${className}`}
      />
    );
  }

  return <div className="h-full w-full bg-gradient-to-br from-gray-800 to-black" />;
}

export default VideoPoster;
