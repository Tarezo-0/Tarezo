import { t, getLocale } from "@/lib/i18n";
import { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpLeft,
  X,
  MoreHorizontal,
  FolderOpen,
  Clapperboard,
  BookOpen,
  Shirt,
  Sparkles,
  Baby,
  LucideIcon,
} from "lucide-react";
import { Category, categories } from "@shared/tarezo";

export const categoryIcon: Record<Category, LucideIcon> = {
  content: Clapperboard,
  books: BookOpen,
  kids: Baby,
  fashion: Shirt,
};
export function Badge({
  children,
  tone = "gray",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span className={`t-badge ${tone}`}>
      {typeof children === "string" ? t(children) : children}
    </span>
  );
}
export function IconBox({
  icon: Icon = FolderOpen,
  tone = "green",
  size = 40,
}: {
  icon?: LucideIcon;
  tone?: string;
  size?: number;
}) {
  return (
    <span className={`icon-box ${tone}`} style={{ width: size, height: size }}>
      <Icon size={size > 40 ? 23 : 18} strokeWidth={1.7} />
    </span>
  );
}
export function SectionHead({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="section-head">
      <div>
        <h2>{t(title)}</h2>
        {subtitle && <p>{t(subtitle)}</p>}
      </div>
      {action && (
        <button className="text-button" onClick={onAction}>
          {t(action)}
          <ArrowUpLeft size={15} />
        </button>
      )}
    </div>
  );
}
export function Empty({
  title,
  detail,
  action,
  onAction,
  icon: Icon = FolderOpen,
}: {
  title: string;
  detail: string;
  action?: string;
  onAction?: () => void;
  icon?: LucideIcon;
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={30} strokeWidth={1.4} />
      </span>
      <h3>{t(title)}</h3>
      <p>{t(detail)}</p>
      {action && (
        <button className="btn primary" onClick={onAction}>
          {t(action)}
        </button>
      )}
    </div>
  );
}
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={o => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className={`modal-content ${wide ? "wide" : ""}`}
          dir={getLocale() === "ar" ? "rtl" : "ltr"}
        >
          <Dialog.Title className="modal-title">{t(title)}</Dialog.Title>
          <Dialog.Description className="modal-description">
            {t(subtitle || "راجع المعلومات قبل الحفظ.")}
          </Dialog.Description>
          <Dialog.Close className="modal-close" aria-label={t("إغلاق")}>
            <X size={20} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function CategorySelect({
  value,
  onChange,
}: {
  value: Category;
  onChange: (v: Category) => void;
}) {
  return (
    <select
      className="field"
      value={value}
      onChange={e => onChange(e.target.value as Category)}
    >
      {Object.entries(categories).map(([k, v]) => (
        <option key={k} value={k}>
          {t(v)}
        </option>
      ))}
    </select>
  );
}
export function CardDots({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="icon-button"
      aria-label={t("عرض التفاصيل")}
      onClick={onClick}
    >
      <MoreHorizontal size={20} />
    </button>
  );
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" dir="ltr">
      <span className="brand-mark">
        <svg width="29" height="31" viewBox="0 0 29 31" fill="none">
          <path
            d="M5 8H24M14.5 8V25"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="5" cy="8" r="3.5" fill="currentColor" />
          <circle cx="24" cy="8" r="3.5" fill="currentColor" />
          <circle cx="14.5" cy="25" r="3.5" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span>
          Tarezo<span className="brand-dot">.</span>
        </span>
      )}
    </div>
  );
}
export function MicroNote({ children }: { children: ReactNode }) {
  return (
    <div className="micro-note">
      <Sparkles size={15} />
      {typeof children === "string" ? t(children) : children}
    </div>
  );
}
