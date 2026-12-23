// Schematic axonometric view. Each successive bay is 48 units right and 18 up.
const bays = [5, 4, 3, 2, 1, 0]
const truss = 'M0 -91V-99L100 -90.5 200 -24V-16Z'
const web =
  'M0 -91L25 -96.875 50 -72.25 75 -92.625 100 -53.5 125 -73.875 150 -34.75 175 -40.625 200 -16M100 -90.5V-53.5'
const purlins = 'M0 -99l240 -90M50 -94.75l240 -90M100 -90.5l240 -90M150 -57.25l240 -90M200 -24l240 -90'

function Dimensions() {
  return (
    <g className="dimensions">
      <path
        d="M92 127H55M92 226H55M65 120V233M59 133l12 -12M59 232l12 -12
        M95 235l-21 17M305 313v32M555 218l21 17M72 240l233 87 273 -102
        M74 247l10 -12M300 333l10 -12M566 221l10 12"
      />
      <text transform="translate(49 176) rotate(-90)">Высота</text>
      <text transform="translate(178 304) rotate(20.56)">Ширина</text>
      <text transform="translate(455 290) rotate(-20.56)">Длина</text>
    </g>
  )
}

function JointDetail() {
  return (
    <g className="joint-detail">
      <path
        d="M60 288H585M68 270V295M572 270V295M62 294l12 -12M566 294l12 -12M320 45V285"
        className="guides"
      />
      <g strokeLinejoin="round">
        <defs>
          <path
            id="truss-web"
            d="M68 255L131 186 194 255 257 144 320 255 383 144 446 255 509 186 572 255M320 123V255"
          />
          <path id="truss-outline" d="M68 255V207L320 123 572 207V255Z" />
        </defs>
        <use href="#truss-web" stroke="#26476c" strokeWidth="11" />
        <use href="#truss-web" stroke="#9fb4cb" strokeWidth="5" transform="translate(-1 -2)" />
        <use href="#truss-outline" stroke="#183653" strokeWidth="17" />
        <use href="#truss-outline" stroke="#728da9" strokeWidth="11" transform="translate(0 -2)" />
        <use href="#truss-outline" stroke="#c6d6e5" strokeWidth="3" transform="translate(0 -6)" />
      </g>
      <path d="M294 133L320 124 346 133V144L328 158H312L294 144Z" fill="#1763d4" stroke="#133d75" />
      <path d="M305 137h1m28 0h1m-15 9h1" stroke="#e0f0ff" strokeLinecap="round" strokeWidth="5" />
      <g stroke="#1059ce" strokeWidth="2">
        <circle cx="320" cy="139" r="44" />
        <path d="M350 107L398 59H506M194 255v-26M182 242h24M446 255v-26M434 242h24" />
      </g>
      <text x="400" y="46">
        Узел фермы
      </text>
    </g>
  )
}

export function FrameDrawing({ stage }: { stage: 'sketch' | 'estimate' | 'inspection' | 'assembly' }) {
  return (
    <svg
      viewBox="0 0 640 360"
      className="frame-drawing"
      data-view={stage}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <defs>
        <g id="steel-post">
          <path d="M-12 0L0 -5 12 0 0 5Z" fill="var(--foot)" />
          <path d="M-5 0V-95L0 -93V2Z" fill="var(--light)" />
          <path d="M0 2V-93L5 -95V0Z" fill="var(--shade)" />
        </g>
        <g id="steel-truss" strokeLinejoin="round">
          <path d={web} strokeWidth="var(--web)" />
          <path d={truss} strokeWidth="var(--beam)" />
          <path d={truss} stroke="var(--edge)" transform="translate(0 -1.5)" />
        </g>
        <g id="steel-brace">
          <path d="M0 -2L48 -110M0 -92L48 -20M192 -74L240 -182M192 -164L240 -92" />
          <path d="M0 -91l240 -90" strokeWidth="var(--web)" />
        </g>
      </defs>
      {stage === 'inspection' ? (
        <JointDetail />
      ) : (
        <>
          <g transform="translate(105 226)">
            <path d="M-17 0L240 -97 458 -15 200 82Z" fill="var(--base)" stroke="var(--outline)" />
            <path d="M-17 0L200 82 458 -15V-8L200 89 -17 7Z" fill="var(--foot)" stroke="var(--outline)" />
            {bays.map((bay) => (
              <path
                key={bay}
                d="M0 0L200 75"
                transform={'translate(' + bay * 48 + ' ' + -bay * 18 + ')'}
                className="guides"
              />
            ))}
            <g stroke="var(--outline)">
              <use href="#steel-brace" />
              {bays.map((bay) => (
                <g key={bay} transform={'translate(' + bay * 48 + ' ' + -bay * 18 + ')'}>
                  <use href="#steel-post" />
                  <use href="#steel-post" x="200" y="75" />
                  {stage === 'estimate' && <path d="M0 -92v-30M200 -17v-30" className="guides" />}
                  <use href="#steel-truss" className="roof" stroke="var(--roof)" />
                </g>
              ))}
              <use href="#steel-brace" x="200" y="75" />
              <g className="roof">
                <path d={purlins} strokeWidth="var(--web)" />
                {stage === 'assembly' && (
                  <path
                    d="M0 -99l240 -90 100 8.5 100 66.5 -240 90 -100 -66.5Z"
                    fill="#4697ea"
                    opacity=".16"
                  />
                )}
              </g>
            </g>
          </g>
          {stage === 'sketch' && <Dimensions />}
          {stage === 'estimate' && (
            <g className="callouts">
              <path d="M229 86L172 35H81M105 183H29M522 180l45 -57h52" />
              <circle cx="229" cy="86" r="4" />
              <circle cx="105" cy="183" r="4" />
              <circle cx="522" cy="180" r="4" />
              <text x="81" y="24">
                Фермы
              </text>
              <text x="5" y="171">
                Колонны
              </text>
              <text x="554" y="111">
                Связи
              </text>
            </g>
          )}
        </>
      )}
    </svg>
  )
}
