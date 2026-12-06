import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  DesktopHeaderActions,
  MobileHeaderActions,
  MobileBottomBar,
} from '../../context/mobile-nav-context';
import { cn } from '../../utils/cn';

export interface FormSaveBarProps {
  label?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit';
  form?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  className?: string;
}

/**
 * Standar sticky bottom action bar (Mobile & Desktop via portal AppLayout)
 * mengacu pada form Tambah/Edit Karyawan: full-width, biru, teks saja tanpa icon.
 */
export const FormSaveBar: React.FC<FormSaveBarProps> = ({
  label = 'Simpan',
  onClick,
  type = 'button',
  form,
  disabled = false,
  loading = false,
  loadingLabel = 'Menyimpan...',
  className,
}) => {
  return (
    <MobileBottomBar>
      <div className="flex items-center justify-center w-full">
        <button
          type={type}
          form={form}
          onClick={onClick}
          disabled={disabled || loading}
          className={cn(
            'w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center justify-center shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer',
            className
          )}
        >
          {loading ? loadingLabel : label}
        </button>
      </div>
    </MobileBottomBar>
  );
};

export interface FormHeaderDeleteButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  title?: string;
  className?: string;
}

/**
 * Standar tombol Hapus pada posisi paling kanan header form edit:
 * icon Trash2 + teks "Hapus", teks putih, card/tombol berlatar belakang merah.
 */
export const FormHeaderDeleteButton: React.FC<FormHeaderDeleteButtonProps> = ({
  onClick,
  disabled = false,
  label = 'Hapus',
  title = 'Hapus data',
  className,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-3 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap',
        className
      )}
    >
      <Trash2 className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
};

export interface FormHeaderActionsProps {
  /** Tombol tambahan spesifik form (ditempatkan di sebelah kiri tombol Hapus, rata kanan) */
  children?: React.ReactNode;
  /** Versi mobile opsional jika berbeda dari children desktop */
  mobileChildren?: React.ReactNode;
  /** Tampilkan tombol Hapus (khusus mode edit data tersimpan) */
  onDelete?: (() => void) | null;
  deleteDisabled?: boolean;
  deleteLabel?: string;
  deleteTitle?: string;
  /** Mode konfirmasi hapus inline dua langkah opsional */
  confirmingDelete?: boolean;
  onConfirmDelete?: () => void;
  onCancelDelete?: () => void;
}

/**
 * Pembungkus portal aksi header untuk form full-width.
 * Menjamin urutan: [Tombol Tambahan di kiri] -> [Tombol Hapus paling kanan].
 */
export const FormHeaderActions: React.FC<FormHeaderActionsProps> = ({
  children,
  mobileChildren,
  onDelete,
  deleteDisabled = false,
  deleteLabel = 'Hapus',
  deleteTitle = 'Hapus data',
  confirmingDelete = false,
  onConfirmDelete,
  onCancelDelete,
}) => {
  const hasDelete = Boolean(onDelete || (confirmingDelete && onConfirmDelete));
  if (!children && !mobileChildren && !hasDelete) return null;

  const renderDelete = () => {
    if (confirmingDelete && onConfirmDelete) {
      return (
        <div className="inline-flex items-center gap-1 bg-red-50 border border-red-200 rounded-xl p-0.5 shrink-0">
          <button
            type="button"
            onClick={onConfirmDelete}
            disabled={deleteDisabled}
            className="inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3 shrink-0" />
            <span>Ya, Hapus</span>
          </button>
          {onCancelDelete && (
            <button
              type="button"
              onClick={onCancelDelete}
              className="inline-flex items-center justify-center h-7 sm:h-8 px-2 rounded-lg text-slate-600 hover:bg-slate-200/70 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Tidak
            </button>
          )}
        </div>
      );
    }
    if (!onDelete) return null;
    return (
      <FormHeaderDeleteButton
        onClick={onDelete}
        disabled={deleteDisabled}
        label={deleteLabel}
        title={deleteTitle}
      />
    );
  };

  return (
    <>
      <DesktopHeaderActions>
        <div className="flex items-center justify-end gap-2">
          {children}
          {renderDelete()}
        </div>
      </DesktopHeaderActions>
      <MobileHeaderActions>
        <div className="flex items-center justify-end gap-1.5">
          {mobileChildren !== undefined ? mobileChildren : children}
          {renderDelete()}
        </div>
      </MobileHeaderActions>
    </>
  );
};
