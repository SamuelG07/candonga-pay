type Props = {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
};

const sizeMap = {
  sm: 'w-8 h-8 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-sm',
  xl: 'w-20 h-20 text-xl',
};

export default function Avatar({ src, name, email, size = 'md', ring }: Props) {
  const label = (name ?? email ?? '?')
    .split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();

  // src já vem como "/uploads/avatars/xxx.jpg" — o proxy trata disso
  const fullSrc = src
    ? (src.startsWith('http') ? src : src)
    : null;

  return (
    <div
      className={`${sizeMap[size]} rounded-full overflow-hidden shrink-0 flex items-center justify-center
        bg-gradient-to-br from-crimson-600 to-coral-500 text-white font-bold
        ${ring ? 'ring-2 ring-white dark:ring-wine-900' : ''}`}
    >
      {fullSrc ? (
        <img src={fullSrc} alt={name ?? 'avatar'} className="w-full h-full object-cover" />
      ) : (
        <span>{label}</span>
      )}
    </div>
  );
}
