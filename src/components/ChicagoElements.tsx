interface ChicagoStarProps {
  className?: string;
  size?: number;
}

/**
 * Authentic Chicago 6-pointed star
 */
export function ChicagoStar({ className = 'text-red-500 fill-red-500', size = 16 }: ChicagoStarProps) {
  // Coordinates for a 6-pointed star (like the Chicago municipal flag)
  // Outer radius R, inner radius r (r = R / sqrt(3) or ~0.577 * R)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon
        points="
          12,1 14.5,7.7 21.5,6.5 17.5,12 21.5,17.5 14.5,16.3
          12,23 9.5,16.3 2.5,17.5 6.5,12 2.5,6.5 9.5,7.7
        "
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Decorative Chicago Flag Mini Ribbon (two light blue stripes + 4 red stars)
 */
export function ChicagoFlagRibbon() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-sky-200 rounded-full shadow-2xs">
      <div className="w-2.5 h-3.5 flex flex-col justify-between py-0.5">
        <div className="h-0.5 bg-sky-400 rounded-full w-full"></div>
        <div className="h-0.5 bg-sky-400 rounded-full w-full"></div>
      </div>
      <div className="flex items-center gap-1">
        <ChicagoStar size={11} className="text-red-500" />
        <ChicagoStar size={11} className="text-red-500" />
        <ChicagoStar size={11} className="text-red-500" />
        <ChicagoStar size={11} className="text-red-500" />
      </div>
    </div>
  );
}
