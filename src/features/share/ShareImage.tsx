// 仕様: OVW-quality
import { baseName } from '@/domain/files';
import type { ShareCard } from '@/domain/share';

export const SHARE_SIZE = { width: 1200, height: 630 };

/** 最初の配色（ダーク）の色。CSS の変数は画像では使えないので写す。ずれはテストで見つける */
export const SHARE_COLORS = {
  editor: '#1f1f1f',
  panel: '#181818',
  line: '#2b2b2b',
  'line-active': '#0078d4',
  ink: '#cccccc',
  bright: '#ffffff',
  muted: '#9d9d9d',
  link: '#4daafc',
  'line-number': '#8d8d8d',
  'file-md': '#519aba',
  'term-ok': '#73c991',
  'tok-key': '#569cd6',
  'tok-string': '#ce9178',
  button: '#0078d4',
  'button-ink': '#ffffff',
} as const;

const PADDING = 44;
const GUTTER = 72;

/** 長い題も3行までに収まる大きさ（px） */
function headingSize(heading: string): number {
  if (heading.length <= 16) return 68;
  return heading.length <= 32 ? 58 : 48;
}

/** 行番号と、その行の中身 */
function Row({ number, children }: { number: number; children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex' }}>
      <div
        style={{
          width: GUTTER,
          paddingTop: 5,
          fontFamily: 'code',
          fontSize: 24,
          color: SHARE_COLORS['line-number'],
        }}
      >
        {String(number)}
      </div>
      <div style={{ display: 'flex', flex: 1 }}>{children}</div>
    </div>
  );
}

/** SNS で共有したときの画像。エディタでそのファイルを開いた画面に見せる */
export function ShareImage({ card, site }: { card: ShareCard; site: string }) {
  const { file, heading, art, facts } = card;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: SHARE_COLORS.editor,
        color: SHARE_COLORS.ink,
        fontFamily: 'code, text',
      }}
    >
      <div
        style={{
          display: 'flex',
          height: 68,
          background: SHARE_COLORS.panel,
          borderBottom: `2px solid ${SHARE_COLORS.line}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            height: 68,
            padding: '0 32px',
            borderTop: `4px solid ${SHARE_COLORS['line-active']}`,
            background: SHARE_COLORS.editor,
            color: SHARE_COLORS.bright,
            fontSize: 26,
          }}
        >
          <span style={{ color: SHARE_COLORS['file-md'], fontSize: 20 }}>MD</span>
          {baseName(file)}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          padding: `18px ${PADDING}px 0`,
          color: SHARE_COLORS.muted,
          fontSize: 22,
        }}
      >
        {['silmo', ...file.split('/')].join(' › ')}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flex: 1,
          gap: 18,
          padding: `0 ${PADDING}px`,
        }}
      >
        <Row number={1}>
          {art ? (
            <div
              style={{
                fontSize: 38,
                lineHeight: 1.15,
                whiteSpace: 'pre',
                color: SHARE_COLORS.link,
              }}
            >
              {art}
            </div>
          ) : (
            <div
              style={{
                display: 'block',
                lineClamp: 3,
                fontFamily: 'text',
                fontSize: headingSize(heading),
                lineHeight: 1.3,
                color: SHARE_COLORS.bright,
              }}
            >
              {heading}
            </div>
          )}
        </Row>
        <Row number={2} />
        {facts.map(([name, value], index) => (
          <Row key={name} number={index + 3}>
            <div style={{ display: 'flex', fontSize: 29 }}>
              <span style={{ width: 170, color: SHARE_COLORS['tok-key'] }}>{`${name}:`}</span>
              <div
                style={{
                  display: 'block',
                  lineClamp: 1,
                  maxWidth: SHARE_SIZE.width - PADDING * 2 - GUTTER - 170,
                  color: SHARE_COLORS['tok-string'],
                }}
              >
                {value}
              </div>
            </div>
          </Row>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 52,
          padding: `0 ${PADDING}px`,
          background: SHARE_COLORS.button,
          color: SHARE_COLORS['button-ink'],
          fontSize: 23,
        }}
      >
        <span>main</span>
        <span>{site}</span>
      </div>
    </div>
  );
}
