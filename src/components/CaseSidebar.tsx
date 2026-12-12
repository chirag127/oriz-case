import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  buttonVariants,
  cn,
} from '@chirag127/oriz-shell';
import { CASES } from '../lib/cases';

const toc = [
  { id: 'converter', label: 'Converter' },
  { id: 'ai', label: 'AI naming (optional)' },
  { id: 'about', label: 'About' },
];

const linkClass = cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'w-full justify-start');

function NavLists({ closeOnClick }: { closeOnClick?: boolean }) {
  const link = (href: string, label: string) => {
    const a = (
      <a href={href} className={linkClass}>
        {label}
      </a>
    );
    return closeOnClick ? <SheetClose asChild>{a}</SheetClose> : a;
  };
  return (
    <>
      <nav aria-label="On this page" className="mb-5">
        <p className="mb-2 px-2 text-sm font-semibold text-muted-foreground">On this page</p>
        <ul className="grid gap-1">
          {toc.map(t => (
            <li key={t.id}>{link(`#${t.id}`, t.label)}</li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Case formats">
        <p className="mb-2 px-2 text-sm font-semibold text-muted-foreground">Case formats</p>
        <ul className="grid gap-0.5">
          {CASES.map(c => (
            <li key={c.id}>{link(`#case-${c.id}`, c.label)}</li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default function CaseSidebar() {
  return (
    <>
      <div className="mb-4 lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button type="button" variant="outline">
              Formats and contents
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto p-4">
            <SheetHeader className="p-0">
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only">Jump to a section or a case format.</SheetDescription>
            </SheetHeader>
            <NavLists closeOnClick />
          </SheetContent>
        </Sheet>
      </div>
      <aside
        aria-label="Case navigation"
        className="hidden w-64 shrink-0 self-start rounded-xl border bg-card p-4 lg:block"
      >
        <NavLists />
      </aside>
    </>
  );
}
