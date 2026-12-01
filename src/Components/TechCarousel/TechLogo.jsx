import { LuCode } from "react-icons/lu";

// Logo de una tecnología: la imagen subida, el dibujo de un trazo (que puede
// tomar su color) o uno genérico. `muted` le quita el color.
export default function TechLogo({ tech, muted = false, className = "size-4" }) {
  const classes = `shrink-0 ${className}`;
  const style = tech.color && !muted ? { color: tech.color } : undefined;

  if (tech.image) {
    return (
      <img
        src={tech.image}
        alt=""
        className={`${classes} object-contain ${muted ? "opacity-70 grayscale" : ""}`}
      />
    );
  }
  if (tech.path) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={classes} style={style}>
        <path d={tech.path} />
      </svg>
    );
  }
  return <LuCode aria-hidden="true" className={classes} style={style} />;
}
