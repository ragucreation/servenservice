export function AdminPageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-5">
      <h1 className="text-xl font-semibold tracking-tight text-[#1A241E]">{title}</h1>
      {subtitle && <p className="text-xs text-[#6B665E] mt-0.5">{subtitle}</p>}
    </div>
  );
}
