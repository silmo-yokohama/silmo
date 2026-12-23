// 仕様: SCR-common

/** 日時を、日本時間の「2026-12-23 09:05 JST」の形にする */
export function formatDateTime(iso: string): string {
  // sv-SE は「2026-12-23 09:05」の並びで書く
  const text = new Date(iso).toLocaleString("sv-SE", {
    timeZone: "Asia/Tokyo",
    dateStyle: "short",
    timeStyle: "short",
  });
  return `${text} JST`;
}
