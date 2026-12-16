export function Logo({
  style = "ink",
  variant = "lockup",
}: {
  style?: string;
  variant?: string;
}) {
  return (
    <img
      className="logo"
      src={"/kit/" + variant + "-" + style + ".svg"}
      alt="Margn"
    />
  );
}
export const photo = (name: string) => "/photos/" + name + ".webp";
export const number = (i: number) => String(i + 1).padStart(2, "0");
