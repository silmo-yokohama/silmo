// 仕様: SCR-play
import { FILES, workFile } from "../files";
import { SITE_HOST as HOST } from "../site";
import {
  type OutputLine,
  row,
  type Step,
  type TerminalData,
  text as toLine,
  type Tone,
} from "./lines";

/** 文書用に取ってある番地。実在の相手につながらない */
export const TARGET = "203.0.113.7";
export const TARGET_NAME = "SilMo本社 統合基盤";
export const ROUTE = ["Tokyo", "Reykjavik", "Lagos", "Yokohama"];
export const STAGES = [
  "偵察",
  "侵入",
  "権限取得",
  "データ収集",
  "持ち出し",
] as const;
const NEIGHBORS = "198.51.100";

/** 1行ごとの間（ミリ秒）。170行ほどが、12秒ほどで流れる速さにした */
const LINE_WAIT = 22;
const PACKET_WAIT = 12;
const COMMAND_WAIT = 200;
const HEADING_WAIT = 250;
const REFUSED_WAIT = 200;

const LETTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/** それっぽいハッキングのログ。盗めるのは、サイトに出ている経歴だけ */
export function soreppoi(data: TerminalData, random: () => number): Step[] {
  const below = (n: number) => Math.floor(random() * n);
  const one = <T>(items: ArrayLike<T>) => items[below(items.length)]!;
  const two = (n: number) => String(n).padStart(2, "0");

  const steps: Step[] = [];
  /** 次の行を出すまでの間。出した行のあとに空ける */
  let pause = 0;
  const put = (line: OutputLine, wait: number) => {
    steps.push({ after: pause, line });
    pause = wait;
  };
  const say = (
    text: string,
    tone: Tone | undefined = "muted",
    wait = LINE_WAIT,
  ) => put(toLine(text, tone), wait);
  const type = (command: string) =>
    say(`$ ${command}`, undefined, COMMAND_WAIT);
  const refuse = (text: string) => say(text, "error", REFUSED_WAIT);
  const heading = (stage: (typeof STAGES)[number]) => {
    const step = `${STAGES.indexOf(stage) + 1}/${STAGES.length}`;
    say("", "muted", 0);
    say(`==== [${step}] ${stage} ====`, "strong", HEADING_WAIT);
  };

  say(`[*] VPN経由で接続中: ${ROUTE.join(" -> ")}`, "muted", 300);
  say(`[*] ターゲット: ${TARGET_NAME} (${HOST})`, "muted", 350);

  heading("偵察");
  type(`ping -c 4 ${HOST}`);
  for (let i = 1; i <= 4; i += 1) {
    say(
      `64 bytes from ${TARGET}: icmp_seq=${i} ttl=52 time=${below(30) + 8}.${below(9)} ms`,
    );
  }
  type(`traceroute ${HOST}`);
  for (let i = 1; i <= 12; i += 1) {
    say(
      `${String(i).padStart(2)}  ${NEIGHBORS}.${below(250) + 2}  ${below(40) + 2}.${below(999)} ms`,
    );
  }
  type(`nmap -sV -p 1-1000 ${TARGET}`);
  say("PORT     STATE    SERVICE  VERSION");
  say("22/tcp   open     ssh      OpenSSH 9.6");
  say("25/tcp   closed   smtp");
  say("80/tcp   open     http     nginx 1.27");
  say("443/tcp  open     https    nginx 1.27");
  say("3306/tcp filtered mysql");
  type(`curl -I https://${HOST}`);
  say("HTTP/2 200");
  say("server: nginx");
  say("content-type: text/html; charset=utf-8");
  say("x-frame-options: DENY");
  say("strict-transport-security: max-age=31536000");

  heading("侵入");
  type(`dirb https://${HOST} common.txt`);
  for (const [path, status] of [
    ["/admin", 403],
    ["/login", 200],
    ["/.git/HEAD", 404],
    ["/.env", 404],
    ["/wp-admin", 404],
    ["/phpmyadmin", 404],
    ["/api/v1/users", 401],
    ["/backup.zip", 404],
    ["/server-status", 403],
    ["/readme", 200],
    ["/works/", 200],
  ] as const) {
    say(
      `  GET ${path.padEnd(18)} -> ${status}`,
      status === 200 ? "ok" : "muted",
    );
  }
  type(`hydra -l admin -P rockyou.txt ${HOST} https-post-form`);
  for (const word of [
    "123456",
    "password1",
    "qwerty",
    "admin",
    "letmein",
    "iloveyou",
    "admin123",
    "P@ssw0rd",
    "welcome1",
    "dragon",
    "monkey",
    "sunshine",
    "abc123",
    "11111111",
    "passw0rd",
  ]) {
    say(`[ATTEMPT] admin:${word.padEnd(10)} -> 401 Unauthorized`);
  }
  say("[+] login: admin  password: password", "ok", 500);
  type(`ssh admin@${TARGET}`);
  refuse(`admin@${TARGET}: Permission denied (publickey).`);

  heading("権限取得");
  type("whoami");
  say("www-data");
  type("sudo su");
  refuse(
    "www-data is not in the sudoers file. This incident will be reported.",
  );
  type("cat /etc/passwd");
  say("root:x:0:0:root:/root:/bin/bash");
  say("daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin");
  say("www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin");
  say("mysql:x:106:111:MySQL Server,,,:/nonexistent:/bin/false");
  say("deploy:x:1001:1001::/home/deploy:/bin/bash");
  type("cat /etc/shadow");
  refuse("cat: /etc/shadow: Permission denied");
  type("ls -la /var/www/html");
  say("drwxr-xr-x  5 www-data www-data  4096 Dec 21 03:14 .");
  say("-rw-r--r--  1 www-data www-data  1203 Dec 21 03:14 README.md");
  say("drwxr-xr-x  2 www-data www-data  4096 Dec 21 03:14 works");
  say("-rw-r--r--  1 www-data www-data   861 Dec 21 03:14 skills.yml");
  say("-rw-------  1 root     root      2048 Dec 21 03:14 config.php");

  heading("データ収集");
  type("mysql -u root -p -e 'SELECT * FROM users;'");
  refuse("ERROR 1045 (28000): Access denied for user 'root'@'localhost'");
  type("cat /var/www/html/config.php");
  refuse("cat: config.php: Permission denied");
  type("base64 -d payload.b64");
  for (let i = 0; i < 10; i += 1)
    say(Array.from({ length: 44 }, () => one(LETTERS)).join(""));
  type("tcpdump -i eth0 port 443");
  for (let i = 0; i < 24; i += 1) {
    say(
      `${two(below(24))}:${two(below(60))}:${two(below(60))} IP ${NEIGHBORS}.${below(250) + 2} > ${TARGET}.443: Flags [${one(["S", "S.", "P.", ".", "F."])}], length ${below(1460)}`,
      "muted",
      PACKET_WAIT,
    );
  }
  type("npm install exploit-kit");
  say("added 1,204 packages in 38s");
  say("37 vulnerabilities (12 moderate, 25 high)", "error", 300);

  heading("持ち出し");
  type(`scp www-data@${TARGET}:/var/www/html/* ./loot/`);
  const loot = [
    FILES.readme,
    ...data.works.map(({ id }) => workFile(id)),
    FILES.skills,
  ];
  for (const file of loot) {
    say(`${file.padEnd(24)}  50% [#####.....]`, "ok", 0);
    say(`${file.padEnd(24)} 100% [##########]`, "ok", 40);
  }
  type("history -c && rm -rf /var/log/*");
  refuse("rm: cannot remove /var/log/auth.log: Permission denied");
  say("", "muted", 200);
  say("[+] ACCESS GRANTED", "ok", 800);
  say(`[+] 機密データを取得しました (${loot.length} files)`, "ok", 450);
  say("[+] MISSION COMPLETE", "ok", 300);
  for (const [text, command] of [
    [`${FILES.readme}（プロフィール）`, `code ${FILES.readme}`],
    [`works/（業務経歴${data.works.length}件）`, "code works/"],
    [`${FILES.skills}（スキル）`, `code ${FILES.skills}`],
  ] as const) {
    put(row("loot", text, command), 120);
  }
  return steps;
}
