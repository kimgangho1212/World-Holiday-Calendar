import { CalendarDays, CalendarRange, Earth, Flag, GitCompare, Globe2, Heart, Home, Info, Briefcase, Sparkles, Sun } from 'lucide-react';

export function navItems(year: number) {
  return [
    { key: 'home', href: '/', icon: Home },
    { key: 'korea', href: `/holidays/kr/${year}`, icon: Flag },
    { key: 'world', href: '/holidays', icon: Globe2 },
    { key: 'continents', href: '/continents', icon: Earth },
    { key: 'calendar', href: '/calendar', icon: CalendarDays },
    { key: 'compare', href: '/compare', icon: GitCompare },
    { key: 'goldenWeek', href: '/golden-week', icon: Sparkles },
    { key: 'businessDays', href: '/business-days', icon: Briefcase },
    { key: 'today', href: '/today', icon: Sun },
    { key: 'favorites', href: '/favorites', icon: Heart },
    { key: 'about', href: '/about', icon: Info },
  ] as const;
}

export const PRIMARY_KEYS = ['home', 'korea', 'world', 'continents', 'compare', 'today'] as const;
export const BOTTOM_KEYS = ['home', 'korea', 'world', 'today'] as const;
export { CalendarRange };
