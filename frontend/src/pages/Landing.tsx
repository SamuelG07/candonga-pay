import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import InstallPWA from '../components/InstallPWA';
import HeroAnimation from '../components/HeroAnimation';
import LandingNav from '../components/LandingNav';
import { useReveal } from '../hooks/useReveal';
import {
  QrCode, Wallet, Shield, MapPin, ArrowRight,
  Bus, Users, CreditCard, Clock, Star, ChevronDown, Sparkles,
  Zap, ScanLine, CheckCircle2,
} from 'lucide-react';

const TESTIMONIALS = [
  { name: 'Ana Silva', role: 'Passageira · Benfica', text: 'Antes perdia tempo a procurar troco. Agora só mostro o QR e pronto.', rating: 5 },
  { name: 'João Mateus', role: 'Cobrador · Benfica–Mutamba', text: 'No fim do dia, o sistema mostra-me tudo o que cobrei. Acabou a confusão das contas à mão.', rating: 5 },
  { name: 'Marta Kiala', role: 'Estudante · Mutamba', text: 'Consigo ver o saldo antes de sair de casa e recarregar com antecedência.', rating: 4 },
];

const FAQS = [
  { q: 'O Candonga Pay usa dinheiro real?', a: 'Não. Nesta versão, os pagamentos são 100% simulados com carteira digital interna. O objectivo é demonstrar o modelo completo sem movimentar dinheiro real.' },
  { q: 'Como faço para pagar a viagem?', a: 'Recarrega a carteira, gera um QR Code temporário na app, e o cobrador lê esse código. Em 2 segundos o pagamento é confirmado e recebes o comprovativo.' },
  { q: 'E se ficar sem rede?', a: 'O QR Code é gerado localmente e tem validade de 5 minutos. O sistema garante idempotência — nunca cobra duas vezes.' },
  { q: 'Que dados são guardados?', a: 'Apenas o essencial: nome, email, telefone e histórico. A palavra-passe usa hash bcrypt. O QR Code não contém dados pessoais.' },
];

export default function Landing() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const revealRef = useReveal<HTMLDivElement>();

  useEffect(() => {
    api.get('/routes/public')
      .then((r) => setRoutes(Array.isArray(r.data) ? r.data.slice(0, 6) : []))
      .catch(() => setRoutes([]));
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950" ref={revealRef}>
      <LandingNav />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 via-white to-white dark:from-wine-950 dark:via-neutral-950 dark:to-neutral-950" />
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-1.5 rounded-full mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Projecto académico · Luanda 2026
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight heading leading-[1.05]">
                Paga a tua viagem<br />
                <span className="bg-gradient-to-r from-crimson-600 to-coral-500 bg-clip-text text-transparent">
                  sem dinheiro nem troco
                </span>
              </h1>
              <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-lg subheading">
                Carteira digital, QR Code e comprovativo em segundos. Rota Benfica–Mutamba, Luanda.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-crimson-600 hover:bg-crimson-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lift-crimson">
                  Criar conta grátis <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#como-funciona" className="inline-flex items-center justify-center gap-2 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-neutral-200 font-semibold px-6 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-neutral-800 transition">
                  Ver como funciona
                </a>
              </div>
              <p className="mt-6 text-xs subheading flex items-center gap-2 justify-center lg:justify-start">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Sistema operacional · Rota activa
              </p>
            </div>
            <div className="relative">
              <HeroAnimation />
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-3 gap-3 sm:gap-6 reveal">
          {[
            { icon: Users, value: '127+', label: 'Passageiros activos' },
            { icon: Bus, value: '48', label: 'Viagens realizadas' },
            { icon: CreditCard, value: '384', label: 'Pagamentos processados' },
          ].map((s) => (
            <div key={s.label} className="card p-4 sm:p-6 text-center">
              <div className="w-10 h-10 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mx-auto mb-3">
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold heading">{s.value}</p>
              <p className="text-[11px] sm:text-xs subheading mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="bg-slate-50 dark:bg-neutral-900/50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-1.5 rounded-full mb-3">
              <Zap className="w-3.5 h-3.5" /> Simples
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold heading mb-2">Como funciona</h2>
            <p className="subheading max-w-xl mx-auto">3 passos, sem complicações.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { num: '1', icon: Wallet, title: 'Recarrega', desc: 'Adiciona saldo à tua carteira digital em segundos.' },
              { num: '2', icon: ScanLine, title: 'Mostra o QR', desc: 'Gera um código temporário no telemóvel.' },
              { num: '3', icon: CheckCircle2, title: 'Paga e segue', desc: 'O cobrador lê, o pagamento confirma, tu recebes o comprovativo.' },
            ].map((s, i) => (
              <div key={s.num} className="text-center reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lift-crimson">
                  <s.icon className="w-6 h-6" />
                </div>
                <p className="text-[11px] font-bold text-crimson-600 dark:text-crimson-400 uppercase tracking-wide mb-1">Passo {s.num}</p>
                <h3 className="font-bold heading mb-1">{s.title}</h3>
                <p className="text-sm subheading">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VANTAGENS */}
      <section id="vantagens" className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-10 reveal">
          <h2 className="text-3xl sm:text-4xl font-extrabold heading mb-2">Porquê Candonga Pay?</h2>
          <p className="subheading max-w-xl mx-auto">Simples para o passageiro, poderoso para o cobrador, transparente para o operador.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Wallet, title: 'Carteira digital', desc: 'Recarrega, paga e vê o histórico append-only.' },
            { icon: QrCode, title: 'QR Code único', desc: 'Identificação temporária, uso único, TTL 5 min.' },
            { icon: Shield, title: 'Pagamento atómico', desc: 'Idempotência e ledger imutável em cada transacção.' },
            { icon: MapPin, title: 'Mapa em tempo real', desc: 'Vê onde está o autocarro na rota Benfica–Mutamba.' },
          ].map((f, i) => (
            <div key={f.title} className="card p-5 reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="w-10 h-10 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold heading mb-1">{f.title}</h3>
              <p className="text-sm subheading">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ROTAS */}
      {routes.length > 0 && (
        <section id="rotas" className="bg-slate-50 dark:bg-neutral-900/50 py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-10 reveal">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 px-3 py-1.5 rounded-full mb-3">
                <Clock className="w-3.5 h-3.5" /> Rotas mais procuradas
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold heading mb-2">Onde estás a ir hoje?</h2>
              <p className="subheading">Rotas activas com preços transparentes e tempo estimado.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {routes.map((r, i) => (
                <div key={r.id} className="card p-5 hover:shadow-md transition reveal" style={{ transitionDelay: `${i * 60}ms` }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center">
                      <Bus className="w-5 h-5" />
                    </div>
                    <span className="badge-success">Activa</span>
                  </div>
                  <h3 className="font-semibold heading mb-1">{r.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs subheading mb-3">
                    <MapPin className="w-3 h-3" /> {r.origin} → {r.destination}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-neutral-800">
                    <div>
                      <p className="text-lg font-bold text-crimson-600 dark:text-crimson-400">300 <span className="text-xs">AOA</span></p>
                      <p className="text-[10px] subheading">por viagem</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium heading flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" /> ~25 min
                      </p>
                      <p className="text-[10px] subheading">duração média</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTEMUNHOS */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-10 reveal">
          <h2 className="text-3xl sm:text-4xl font-extrabold heading mb-2">O que dizem os utilizadores</h2>
          <p className="subheading max-w-xl mx-auto">Passageiros e cobradores da rota Benfica–Mutamba.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {TESTIMONIALS.map((t, i) => (
            <div key={t.name} className="card p-5 reveal" style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className={`w-3.5 h-3.5 ${j < t.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-neutral-700'}`} />
                ))}
              </div>
              <p className="text-sm subheading leading-relaxed mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-neutral-800">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {t.name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold heading">{t.name}</p>
                  <p className="text-[11px] subheading">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-50 dark:bg-neutral-900/50 py-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <h2 className="text-3xl sm:text-4xl font-extrabold heading mb-2">Perguntas frequentes</h2>
            <p className="subheading">Tudo o que precisas de saber antes de começar.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="card overflow-hidden reveal" style={{ transitionDelay: `${i * 60}ms` }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-neutral-800/50 transition"
                >
                  <span className="font-semibold heading text-sm pr-4">{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm subheading leading-relaxed border-t border-slate-100 dark:border-neutral-800 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-crimson-700 via-crimson-600 to-coral-500 p-10 sm:p-14 text-center text-white reveal">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <Zap className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">Pronto para começar?</h2>
            <p className="opacity-90 mb-6 max-w-lg mx-auto">Cria a tua conta em segundos e faz a tua primeira viagem digital.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-crimson-700 font-bold px-6 py-3 rounded-lg hover:bg-slate-100 transition">
                Criar conta <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="inline-flex justify-center"><InstallPWA variant="inline" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 mb-8">
            <div className="sm:col-span-2">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-extrabold">C</div>
                <span className="font-bold heading">Candonga Pay</span>
              </div>
              <p className="text-sm subheading max-w-sm">
                Sistema de pagamentos digitais para o transporte colectivo de Luanda. Projecto académico de fim de curso.
              </p>
            </div>
            <div>
              <p className="font-semibold heading text-sm mb-3">Explorar</p>
              <ul className="space-y-2 text-sm subheading">
                <li><a href="#como-funciona" className="hover:text-crimson-600 transition">Como funciona</a></li>
                <li><a href="#vantagens" className="hover:text-crimson-600 transition">Vantagens</a></li>
                <li><a href="#rotas" className="hover:text-crimson-600 transition">Rotas</a></li>
                <li><a href="#faq" className="hover:text-crimson-600 transition">FAQ</a></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold heading text-sm mb-3">Conta</p>
              <ul className="space-y-2 text-sm subheading">
                <li><Link to="/register" className="hover:text-crimson-600 transition">Criar conta</Link></li>
                <li><Link to="/login" className="hover:text-crimson-600 transition">Entrar</Link></li>
                <li>Luanda, Angola · 2026</li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 dark:border-neutral-800 text-center text-xs subheading">
            © 2026 Candonga Pay · Projecto académico · Luanda, Angola
          </div>
        </div>
      </footer>
    </div>
  );
}
