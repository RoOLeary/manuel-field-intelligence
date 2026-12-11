const MANUEL_AVATAR_SRC = '/manuel-avatar.webp';

export function ManuelAvatar({
  size = 'md',
  className = '',
  alt = 'Manuel',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  alt?: string;
}) {
  const dim =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-10 w-10';
  return (
    <img
      src={MANUEL_AVATAR_SRC}
      alt={alt}
      width={size === 'sm' ? 32 : size === 'lg' ? 44 : 40}
      height={size === 'sm' ? 32 : size === 'lg' ? 44 : 40}
      className={`${dim} shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
    />
  );
}