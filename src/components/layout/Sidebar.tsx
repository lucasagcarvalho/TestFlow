'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Package, ClipboardList, Users, FileText, Settings } from 'lucide-react';
import type { UserRole } from '@/types/database';

interface SidebarProps {
  role: UserRole;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['MASTER', 'ADMIN', 'TECNICO'],
  },
  {
    label: 'Aplicativos',
    href: '/apps',
    icon: Package,
    roles: ['MASTER', 'ADMIN', 'TECNICO'],
  },
  {
    label: 'Rodadas de Teste',
    href: '/test-runs',
    icon: ClipboardList,
    roles: ['MASTER', 'ADMIN', 'TECNICO'],
  },
  {
    label: 'Usuários',
    href: '/admin/users',
    icon: Users,
    roles: ['MASTER', 'ADMIN'],
  },
  {
    label: 'Auditoria',
    href: '/admin/audit',
    icon: FileText,
    roles: ['MASTER', 'ADMIN'],
  },
];

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 border-r bg-card h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold">Sistema QA</h1>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent text-accent-foreground font-medium'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t text-xs text-muted-foreground">
        <p>© 2024 Sistema QA</p>
      </div>
    </aside>
  );
}
