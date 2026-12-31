import { ENTERPRISE_CAPTION, ENTERPRISE_FLOW, ENTERPRISE_SUPPORT } from "@/lib/enterprise";

const NAVY = "#0F1B2D";
const PAPER = "#F7F5F0";
const SUN = "#F5B700";
const SLATE = "#6B7280";
const WHITE = "#FFFFFF";

function Box({
  x,
  y,
  w,
  h,
  label,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}) {
  const words = label.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > 22 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  const startY = y + h / 2 - ((lines.length - 1) * 14) / 2 + 4;

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={WHITE} stroke={NAVY} strokeWidth="1.5" />
      <rect x={x} y={y} width={w} height="3" fill={SUN} />
      {lines.map((line, index) => (
        <text
          key={`${label}-${line}`}
          x={x + w / 2}
          y={startY + index * 14}
          textAnchor="middle"
          fill={NAVY}
          fontFamily="Inter, sans-serif"
          fontSize="12"
          fontWeight="700"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function DesktopDiagram() {
  const boxW = 168;
  const boxH = 78;
  const gap = 36;
  const startX = 18;
  const y = 28;
  const centers = ENTERPRISE_FLOW.map((_, index) => startX + index * (boxW + gap) + boxW / 2);
  const appCenter = centers[2];
  const supportW = 250;
  const supportH = 70;
  const supportY = 250;
  const supportXs = [40, 395, 750];

  return (
    <svg
      className="enterprise-svg enterprise-svg-desktop"
      viewBox="0 0 1040 360"
      role="img"
      aria-labelledby="enterprise-diagram-title enterprise-diagram-desc"
    >
      <title id="enterprise-diagram-title">Enterprise reference architecture</title>
      <desc id="enterprise-diagram-desc">
        A person signs in with Entra ID, uses the attestation portal, a person approves through Logic Apps or Functions,
        and the result is saved in Azure SQL or Postgres. Managed Identity, optional AI help, and logging support the app.
      </desc>
      <rect width="1040" height="360" fill={PAPER} />
      {ENTERPRISE_FLOW.map((label, index) => {
        const x = startX + index * (boxW + gap);
        return (
          <g key={label}>
            <Box x={x} y={y} w={boxW} h={boxH} label={label} />
            {index < ENTERPRISE_FLOW.length - 1 ? (
              <g>
                <path
                  d={`M${x + boxW + 4} ${y + boxH / 2} H${x + boxW + gap - 10}`}
                  stroke={NAVY}
                  strokeWidth="1.6"
                />
                <path
                  d={`M${x + boxW + gap - 16} ${y + boxH / 2 - 5} L${x + boxW + gap - 8} ${y + boxH / 2} L${x + boxW + gap - 16} ${y + boxH / 2 + 5}`}
                  fill="none"
                  stroke={NAVY}
                  strokeWidth="1.8"
                />
              </g>
            ) : null}
          </g>
        );
      })}
      <path
        d={`M${appCenter} ${y + boxH} V${supportY - 36} H${supportXs[0] + supportW / 2} M${supportXs[0] + supportW / 2} ${supportY - 36} H${supportXs[2] + supportW / 2}`}
        fill="none"
        stroke={SLATE}
        strokeWidth="1.4"
        strokeDasharray="5 4"
      />
      {ENTERPRISE_SUPPORT.map((label, index) => {
        const x = supportXs[index];
        const cx = x + supportW / 2;
        return (
          <g key={label}>
            <path
              d={`M${cx} ${supportY - 36} V${supportY}`}
              fill="none"
              stroke={SLATE}
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
            <Box x={x} y={supportY} w={supportW} h={supportH} label={label} />
          </g>
        );
      })}
    </svg>
  );
}

function MobileDiagram() {
  const boxW = 300;
  const boxH = 64;
  const x = 30;
  const startY = 16;
  const step = 92;
  const supportY = startY + ENTERPRISE_FLOW.length * step + 28;

  return (
    <svg
      className="enterprise-svg enterprise-svg-mobile"
      viewBox="0 0 360 860"
      role="img"
      aria-labelledby="enterprise-diagram-title-mobile enterprise-diagram-desc-mobile"
    >
      <title id="enterprise-diagram-title-mobile">Enterprise reference architecture</title>
      <desc id="enterprise-diagram-desc-mobile">
        A person signs in with Entra ID, uses the attestation portal, a person approves through Logic Apps or Functions,
        and the result is saved in Azure SQL or Postgres. Managed Identity, optional AI help, and logging support the app.
      </desc>
      <rect width="360" height="860" fill={PAPER} />
      {ENTERPRISE_FLOW.map((label, index) => {
        const y = startY + index * step;
        return (
          <g key={label}>
            <Box x={x} y={y} w={boxW} h={boxH} label={label} />
            {index < ENTERPRISE_FLOW.length - 1 ? (
              <g>
                <path d={`M180 ${y + boxH + 4} V${y + step - 12}`} stroke={NAVY} strokeWidth="1.6" />
                <path
                  d={`M175 ${y + step - 18} L180 ${y + step - 10} L185 ${y + step - 18}`}
                  fill="none"
                  stroke={NAVY}
                  strokeWidth="1.8"
                />
              </g>
            ) : null}
          </g>
        );
      })}
      <path
        d={`M180 ${startY + (ENTERPRISE_FLOW.length - 1) * step + boxH} V${supportY}`}
        fill="none"
        stroke={SLATE}
        strokeWidth="1.4"
        strokeDasharray="5 4"
      />
      {ENTERPRISE_SUPPORT.map((label, index) => {
        const y = supportY + index * 84;
        return <Box key={label} x={x} y={y} w={boxW} h={64} label={label} />;
      })}
    </svg>
  );
}

export function EnterpriseDiagram() {
  return (
    <figure className="enterprise-diagram">
      <DesktopDiagram />
      <MobileDiagram />
      <figcaption>{ENTERPRISE_CAPTION}</figcaption>
    </figure>
  );
}
