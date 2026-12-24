import {
  Camera,
  Car,
  Clapperboard,
  Coffee,
  Eye,
  Film,
  Flower2,
  Heart,
  Home,
  KeyRound,
  Laptop,
  MessageCircle,
  Music,
  Phone,
  Send,
  Smile,
  Star,
  StickyNote,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { MemoryIcon } from "@/data/story";

const ICONS: Record<MemoryIcon, LucideIcon> = {
  heart: Heart,
  home: Home,
  laptop: Laptop,
  photo: Camera,
  eye: Eye,
  note: StickyNote,
  smile: Smile,
  locker: KeyRound,
  phone: Phone,
  ticket: Ticket,
  music: Music,
  film: Film,
  car: Car,
  reels: Clapperboard,
  message: Send,
  star: Star,
  flower: Flower2,
  cafe: Coffee,
};

export function MemoryIconGlyph({ icon, className }: { icon: MemoryIcon; className?: string }) {
  const Icon = ICONS[icon] ?? MessageCircle;
  return <Icon className={className} aria-hidden="true" strokeWidth={2.2} />;
}
