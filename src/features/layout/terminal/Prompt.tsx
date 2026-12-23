// 仕様: SCR-terminal, SCR-play
import { SITE_HOST } from "@/domain/site";
import { CONTAINER_NAME, type Place } from "@/domain/terminal/lines";

/** 打つ所の前に出す印。スマホでは、打つ所を広く取るために短くする */
export function Prompt({ place }: { place: Place }) {
  if (place === "claude") {
    return <span className="shrink-0 whitespace-pre text-muted">❯ </span>;
  }
  return (
    <span className="shrink-0 whitespace-pre">
      {place === "container" ? (
        <span className="text-term-ok">{CONTAINER_NAME}</span>
      ) : (
        <span className="text-link">
          guest<span className="max-md:hidden">@{SITE_HOST}</span>
        </span>
      )}
      :<span className="text-term-path">~</span>${" "}
    </span>
  );
}
