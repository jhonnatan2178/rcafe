import { TUTORIAL_IMAGES } from "./tutorialImages";

/** The maps ("intro") or code results ("output") of a tutorial. Each image opens at full size. */
export default function TutorialImages({ id, slot }: { id: string; slot: "intro" | "output" }) {
  const images = TUTORIAL_IMAGES[id]?.[slot];
  if (!images) return null;
  const tall = images.length > 1 && images.every((i) => i.height > i.width);
  return (
    <div className={`my-8 grid gap-8 ${tall ? "sm:grid-cols-2" : ""}`}>
      {images.map(({ file, width, height, alt, caption }) => {
        const src = `/images/tutorials/figures/${file}.webp`;
        return (
          <figure key={file} className="mx-auto" style={{ maxWidth: height > width ? 480 : 820 }}>
            <a href={src} target="_blank" rel="noopener noreferrer" className="block cursor-zoom-in">
              <img src={src} width={width} height={height} alt={alt} loading="lazy" className="w-full h-auto bg-white border border-slate-200 rounded-xl" />
            </a>
            <figcaption className="mt-2 text-sm leading-6 text-slate-600 [&_a]:underline" dangerouslySetInnerHTML={{ __html: caption }} />
          </figure>
        );
      })}
    </div>
  );
}
