interface ResponsiveIframeProps {
  src: string;
  title?: string;
  className?: string;
}

export default function ResponsiveIframe({
  src,
  title = "Embedded content",
  className = "",
}: ResponsiveIframeProps) {
  if (!src || typeof src !== "string") {
    return null;
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg aspect-video min-h-[300px] max-h-[600px] bg-stone-100 ${className}`}
    >
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
