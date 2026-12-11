import { CheckCircle2, Wallet, MapPin } from 'lucide-react';

export default function HeroAnimation() {
  return (
    <div className="relative w-full max-w-lg mx-auto">
      {/* Glow ambiente */}
      <div className="absolute inset-0 blur-3xl opacity-30 dark:opacity-40 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-crimson-500 rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-coral-500 rounded-full" />
      </div>

      {/* SVG principal */}
      <svg
        viewBox="0 0 500 400"
        className="relative w-full text-slate-800 dark:text-neutral-100"
        role="img"
        aria-label="Autocarro a percorrer a rota Benfica–Mutamba"
      >
        <defs>
          {/* Grelha de fundo */}
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.4" opacity="0.08" />
          </pattern>

          {/* Gradiente da rota */}
          <linearGradient id="routeGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>

          {/* Gradiente do autocarro */}
          <linearGradient id="busGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>

          {/* Filtro de brilho */}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Caminho da rota — reutilizável pelo animateMotion */}
          <path
            id="routePath"
            d="M 60,320 C 180,300 220,220 280,240 S 380,140 440,100"
          />
        </defs>

        {/* Fundo grelhado */}
        <rect width="500" height="400" fill="url(#grid)" />

        {/* Rota tracejada animada */}
        <use
          href="#routePath"
          fill="none"
          stroke="url(#routeGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="10 10"
          className="route-anim"
          opacity="0.9"
        />

        {/* Rota sólida por baixo (suave) */}
        <use
          href="#routePath"
          fill="none"
          stroke="url(#routeGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.15"
        />

        {/* Ponto de partida — Benfica (verde) */}
        <g>
          <circle cx="60" cy="320" r="18" fill="#10b981" opacity="0.3" className="pulse-ring" />
          <circle cx="60" cy="320" r="9" fill="#10b981" filter="url(#glow)" />
          <circle cx="60" cy="320" r="4" fill="#fff" />
        </g>

        {/* Ponto de chegada — Mutamba (vermelho) */}
        <g>
          <circle cx="440" cy="100" r="18" fill="#e11d48" opacity="0.3" className="pulse-ring" style={{ animationDelay: '1s' }} />
          <circle cx="440" cy="100" r="9" fill="#e11d48" filter="url(#glow)" />
          <circle cx="440" cy="100" r="4" fill="#fff" />
        </g>

        {/* Autocarro a percorrer a rota */}
        <g>
          <animateMotion dur="9s" repeatCount="indefinite" rotate="auto">
            <mpath href="#routePath" />
          </animateMotion>

          {/* Halo do autocarro */}
          <circle r="22" fill="#f97316" opacity="0.25" className="bus-halo" />

          {/* Carroçaria */}
          <rect x="-16" y="-11" width="32" height="22" rx="5" fill="url(#busGrad)" filter="url(#glow)" />

          {/* Janelas */}
          <rect x="-11" y="-7" width="22" height="9" rx="1.5" fill="#fff" opacity="0.92" />
          <line x1="-4" y1="-7" x2="-4" y2="2" stroke="url(#busGrad)" strokeWidth="1.2" />
          <line x1="3" y1="-7" x2="3" y2="2" stroke="url(#busGrad)" strokeWidth="1.2" />

          {/* Farol dianteiro */}
          <circle cx="14" cy="4" r="2" fill="#fde68a" filter="url(#glow)" />

          {/* Rodas */}
          <circle cx="-9" cy="11" r="3.5" fill="#1f2937" />
          <circle cx="9" cy="11" r="3.5" fill="#1f2937" />
          <circle cx="-9" cy="11" r="1.2" fill="#f1f5f9" />
          <circle cx="9" cy="11" r="1.2" fill="#f1f5f9" />
        </g>

        {/* Partículas decorativas */}
        {[
          { x: 140, y: 120, d: 0 },
          { x: 340, y: 340, d: 1.5 },
          { x: 400, y: 250, d: 0.8 },
          { x: 200, y: 80, d: 2.1 },
          { x: 320, y: 60, d: 1.2 },
        ].map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="1.5"
            fill="#e11d48"
            opacity="0.5"
            className="twinkle"
            style={{ animationDelay: `${p.d}s` }}
          />
        ))}

        {/* Etiquetas */}
        <g className="text-[10px] font-bold">
          <text x="60" y="355" textAnchor="middle" fill="currentColor" opacity="0.85">
            Benfica
          </text>
          <text x="440" y="80" textAnchor="middle" fill="currentColor" opacity="0.85">
            Mutamba
          </text>
        </g>
      </svg>

      {/* Cartão flutuante — pagamento confirmado */}
      <div className="absolute top-6 right-2 sm:right-0 float-card" style={{ animationDelay: '0.3s' }}>
        <div className="card p-3 shadow-xl border-crimson-200/50 dark:border-crimson-900/50 backdrop-blur bg-white/95 dark:bg-neutral-900/95">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] subheading leading-tight">Pagamento</p>
              <p className="text-xs font-bold heading leading-tight">300 AOA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cartão flutuante — carteira */}
      <div className="absolute bottom-8 left-0 sm:-left-2 float-card" style={{ animationDelay: '1.5s' }}>
        <div className="card p-3 shadow-xl border-slate-200/50 dark:border-neutral-800 backdrop-blur bg-white/95 dark:bg-neutral-900/95">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] subheading leading-tight">Saldo</p>
              <p className="text-xs font-bold heading leading-tight">1.700 AOA</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cartão flutuante — rota */}
      <div className="absolute top-1/2 -right-2 sm:-right-4 float-card" style={{ animationDelay: '2.4s' }}>
        <div className="card p-2.5 shadow-xl border-coral-200/50 dark:border-coral-900/50 backdrop-blur bg-white/95 dark:bg-neutral-900/95">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-coral-50 dark:bg-coral-500/10 text-coral-600 dark:text-coral-400 flex items-center justify-center shrink-0">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[9px] subheading leading-tight">Chegada</p>
              <p className="text-[11px] font-bold heading leading-tight">~25 min</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
