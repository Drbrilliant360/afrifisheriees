import React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DashboardSquare01Icon,
  WavesIcon,
  FishIcon,
  Task01Icon,
  Wifi01Icon,
  Store01Icon,
  Settings01Icon,
  Notification02Icon,
  Menu01Icon,
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  SunCloudIcon,
  DropletIcon,
  WheatIcon,
  Calendar03Icon,
  Tick02Icon,
  Cancel01Icon,
  BookOpen01Icon,
  WarehouseIcon,
  Wallet01Icon,
  Activity01Icon,
} from "@hugeicons/core-free-icons";
function symbol(icon) {
  return function Icon({ size = 20, ...props }) {
    return (
      <HugeiconsIcon
        icon={icon}
        aria-hidden="true"
        size={size}
        strokeWidth={1.8}
        {...props}
      />
    );
  };
}
export const LayoutDashboard = symbol(DashboardSquare01Icon);
export const Waves = symbol(WavesIcon);
export const Fish = symbol(FishIcon);
export const ClipboardList = symbol(Task01Icon);
export const RadioTower = symbol(Wifi01Icon);
export const Store = symbol(Store01Icon);
export const Settings = symbol(Settings01Icon);
export const Bell = symbol(Notification02Icon);
export const Menu = symbol(Menu01Icon);
export const Plus = symbol(Add01Icon);
export const ChevronDown = symbol(ArrowDown01Icon);
export const ChevronRight = symbol(ArrowRight01Icon);
export const ArrowRight = symbol(ArrowRight02Icon);
export const CloudSun = symbol(SunCloudIcon);
export const Droplets = symbol(DropletIcon);
export const Wheat = symbol(WheatIcon);
export const CalendarDays = symbol(Calendar03Icon);
export const Check = symbol(Tick02Icon);
export const X = symbol(Cancel01Icon);
export const BookOpen = symbol(BookOpen01Icon);
export const Warehouse = symbol(WarehouseIcon);
export const Wallet = symbol(Wallet01Icon);
export const Activity = symbol(Activity01Icon);
