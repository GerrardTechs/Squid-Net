'use client';

type SectionBackdropProps = {
  imageSrc: string;
  /** Makin besar angkanya, foto makin terang (contoh: opacity-40, opacity-50, opacity-60) */
  photoOpacity?: string;
  withGrid?: boolean;
};

export function SectionBackdrop({
  imageSrc,
  photoOpacity = 'opacity-50',
  withGrid = true,
}: SectionBackdropProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Layer 1: Foto background */}
      <div
        className={`absolute inset-0 scale-105 bg-cover bg-center bg-no-repeat ${photoOpacity}`}
        style={{ backgroundImage: `url('${imageSrc}')` }}
      />
      {/* Layer 2: Scrim gradasi lebih tipis agar foto tetap terlihat jelas */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050a14]/75 via-[#050a14]/45 to-[#050a14]/85" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(5,10,20,0.65)_100%)]" />
      {/* Layer 3: Tactical Cyan Grid */}
      {withGrid && <div className="bg-tactical-grid absolute inset-0 opacity-60" />}
    </div>
  );
}