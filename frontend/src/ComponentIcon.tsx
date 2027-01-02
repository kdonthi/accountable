import {
  AirVent,
  AlarmSmoke,
  ArrowDownToLine,
  ArrowUpFromLine,
  BatteryCharging,
  Cable,
  DoorOpen,
  Droplet,
  EthernetPort,
  Fan,
  Fence,
  Flame,
  Gauge,
  Heater,
  Lightbulb,
  MousePointer2,
  Network,
  Plug,
  Refrigerator,
  Router,
  Server,
  ShowerHead,
  Siren,
  Sun,
  Toilet,
  ToggleLeft,
  UtilityPole,
  Wifi,
  Zap,
  Box,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  Select: MousePointer2,
  Inlet: Droplet,
  Shower: ShowerHead,
  Toilet,
  Heater,
  Drain: ArrowDownToLine,
  Vent: ArrowUpFromLine,
  Panel: Server,
  Outlet: Plug,
  Light: Lightbulb,
  Switch: ToggleLeft,
  AirHandler: Fan,
  Fridge: Refrigerator,
  Hob: Flame,
  Branch: Network,
  Diffuser: AirVent,
  Router,
  NetworkSwitch: Cable,
  DataJack: EthernetPort,
  AccessPoint: Wifi,
  Smoke: AlarmSmoke,
  COAlarm: Siren,
  Meter: Gauge,
  Main: UtilityPole,
  Boundary: Fence,
  Entry: DoorOpen,
  Solar: Sun,
  Inverter: Zap,
  Battery: BatteryCharging,
}

const plumbing: Record<string, string> = {
  Tee: 'M2 5h20v6h-7v10H9V11H2z M2 3v10 M22 3v10 M7 21h10',
  Valve: 'M2 8l20 12V8L2 20z M12 14V4 M8 4h8',
  GasValve: 'M2 8l20 12V8L2 20z M12 14V4 M8 4h8',
  Sink: 'M2 11h20a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z M9 11V6a3 3 0 0 1 6 0v1 M12 18v3',
  KitchenSink:
    'M2 10h20v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z M12 10V6a3 3 0 0 1 6 0v1 M12 10v10 M6 15h2 M16 15h2',
  Vanity: 'M2 10h20 M4 10v11h16V10 M12 10v11 M8 14v2 M16 14v2 M9 10V6a3 3 0 0 1 6 0v1',
}

export function ComponentIcon({ part }: { part: string }) {
  const Icon = icons[part] ?? Box
  return plumbing[part] ? (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={plumbing[part]} />
    </svg>
  ) : (
    <Icon aria-hidden="true" />
  )
}
