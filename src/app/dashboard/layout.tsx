// src/app/dashboard/layout.tsx
import { kernel } from '@/lib/kernel/core'
import { signOutAction } from '@/actions/authActions'
import { 
  LayoutGrid, Users, Handshake, Building2, 
  DollarSign, CheckSquare, BarChart2, Settings, 
  LogOut, Bell, Search, UserSquare2 
} from 'lucide-react'
import Link from 'next/link'
import { NextMobileMenu } from '@/components/MobileMenu'

const NAV = [
  { href: '/dashboard/overview',   label: "Vue d'ensemble",    Icon: LayoutGrid  },
  { href: '/dashboard/leads',      label: 'Pipeline Leads',     Icon: Users       },
  { href: '/dashboard/deals',      label: 'Transactions',       Icon: Handshake   },
  { href: '/dashboard/clients',    label: 'Base Clients',       Icon: UserSquare2 },
  { href: '/dashboard/properties', label: 'Propriétés',         Icon: Building2   },
  { href: '/dashboard/finance',    label: 'Finance',            Icon: DollarSign  },
  { href: '/dashboard/tasks',      label: 'Tâches',             Icon: CheckSquare },
  { href: '/dashboard/agents',     label: 'Classement Agents',  Icon: Users       },
  { href: '/dashboard/metrics',    label: 'Statistiques',       Icon: BarChart2   },
  { href: '/dashboard/settings',   label: 'Paramètres',         Icon: Settings    },
]

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // 1. Fetch the real identity from our dynamic Kernel
  const identity = await kernel.identity();

  // 2. Fetch the full profile details from the DB using the Service Role through the Kernel
  // This ensures we get the display name and avatar
  const profiles = await kernel.query<any>('profiles', {
    filters: { id: identity.userId },
    limit: 1
  });
  
  const profile = profiles[0];
  const initial = profile?.full_name?.charAt(0).toUpperCase() || 'U';
  const roleDisplay = identity.role.charAt(0).toUpperCase() + identity.role.slice(1);

  return (
    <div className="flex bg-[#0A0A0A] h-[100dvh] overflow-hidden font-sans text-gray-100">
      {/* Sidebar - Desktop */}
      <aside className="w-[280px] bg-[#0A0A0A] border-r border-[#262626] flex-col shrink-0 hidden md:flex z-10 relative">
        <div className="px-6 py-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-bl from-blue-600 to-indigo-900 border border-blue-500/30 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" strokeWidth={1.5} />
            </div>
            <div>
              <p className="font-extrabold text-white tracking-tight leading-tight text-lg">ASAS</p>
              <p className="text-[9px] uppercase font-bold tracking-[0.2em] text-blue-400/80 leading-tight">Operating System</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-4 flex-1 overflow-y-auto custom-scrollbar">
          <nav className="flex flex-col gap-1">
            {NAV.map(({ href, label, Icon }) => (
              <Link key={href} href={href}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#A3A3A3] rounded-xl hover:bg-[#171717] hover:text-white transition-all group">
                <Icon className="h-4 w-4 text-[#525252] group-hover:text-blue-400 transition-colors" strokeWidth={1.5} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto px-6 py-6 border-t border-[#262626]">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-[#171717] border border-[#262626] flex items-center justify-center text-gray-300 font-bold">
               {initial}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{profile?.full_name}</p>
              <p className="text-[11px] text-[#A3A3A3] capitalize truncate font-medium">{roleDisplay}</p>
            </div>
          </div>
          
          <form action={signOutAction}>
            <button type="submit" className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl hover:bg-red-400/20 transition-all">
              <LogOut className="h-4 w-4" strokeWidth={2} /> Déconnexion
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-[#050505] rounded-tl-2xl md:rounded-tl-[2.5rem] border-t border-l border-[#262626] md:m-2 shadow-2xl">
        <header className="h-[72px] bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 sm:px-8 shrink-0 z-20">
          <div className="flex items-center gap-4 w-full max-w-xl">
            <NextMobileMenu profile={profile} initial={initial} roleDisplay={roleDisplay} />
            <div className="hidden sm:flex items-center px-4 py-2.5 bg-[#171717] border border-[#262626] rounded-2xl w-full">
              <Search className="w-4 h-4 text-gray-500 mr-3" />
              <input type="text" placeholder="Rechercher..." className="bg-transparent border-none outline-none text-sm w-full text-white" />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2.5 text-gray-400 hover:text-white rounded-xl">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0A0A0A]"></span>
            </button>
            <div className="hidden sm:flex items-center gap-3 pl-2">
              <div className="flex flex-col items-end">
                <span className="text-sm font-bold text-white leading-none">{profile?.full_name}</span>
                <span className="text-[11px] text-gray-500 font-medium mt-1">{roleDisplay}</span>
              </div>
              <div className="w-9 h-9 rounded-full bg-blue-900/50 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                {initial}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl mx-auto w-full custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  )
}