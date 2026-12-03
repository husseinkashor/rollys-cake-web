export default function SectionHeader({ eyebrow, title, text, align = "center" }) {
  const alignment = align === "start" ? "items-start text-right" : "items-center text-center";

  return (
    <div className={`mx-auto mb-8 flex max-w-3xl flex-col gap-3 ${alignment}`}>
      {eyebrow ? (
        <span className="inline-flex w-fit items-center rounded-full border border-blush-200 bg-white/75 px-4 py-2 text-sm font-bold text-blush-500 shadow-sm">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="text-balance text-3xl font-extrabold leading-tight text-cocoa md:text-4xl">{title}</h2>
      {text ? <p className="text-base leading-8 text-cocoa/75 md:text-lg">{text}</p> : null}
    </div>
  );
}
