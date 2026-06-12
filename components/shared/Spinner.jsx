export default function Spinner({ size = 'md', className = '' }) {
  const s = { sm: 'w-3 h-3 border-[2px]', md: 'w-4 h-4 border-[2px]', lg: 'w-5 h-5 border-[2.5px]' }[size];
  return (
    <span
      className={`inline-block rounded-full border-current border-t-transparent animate-spin ${s} ${className}`}
      aria-label="Loading"
    />
  );
}