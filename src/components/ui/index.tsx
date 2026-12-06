import React from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useDropdownPlacement } from '../../utils/use-dropdown-placement';
import {
  formatIndonesianPhoneLocal,
  formatIndonesianPhonePlaceholder,
  parseStoredIndonesianPhoneToLocalDigits,
  processIndonesianPhoneInputEdit,
  validateIndonesianPhone,
} from '../../utils/phone-indonesia';
export { HRMatrixLogo } from './logo';

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost', size?: 'sm' | 'md' | 'lg' }>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-white",
          {
            'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-xs': variant === 'primary',
            'bg-slate-100 text-slate-900 hover:bg-slate-200': variant === 'secondary',
            'border border-slate-200 hover:bg-slate-100': variant === 'outline',
            'bg-red-600 text-white hover:bg-red-700': variant === 'danger',
            'hover:bg-slate-100 text-slate-700': variant === 'ghost',
            'h-9 px-3 text-sm rounded-md': size === 'sm',
            'h-10 py-2 px-4 rounded-lg': size === 'md',
            'h-11 px-8 rounded-xl': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="block mb-1 text-[11px] font-normal text-slate-600/75">{label}</label>}
        <input
          ref={ref}
          className={cn(
            "flex h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 box-border min-h-[36px] leading-5",
            error && "border-red-500 focus:ring-red-500",
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    )
  }
)
Input.displayName = "Input"

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label?: string;
    error?: string;
    maxLines?: number;
  }
>(({ className, label, error, maxLines = 3, value, defaultValue, onChange, onInput, ...props }, ref) => {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
  React.useImperativeHandle(ref, () => innerRef.current!);

  const adjustHeight = React.useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    const lineHeight = 20;
    const verticalChrome = 16; // py-[7px] (14px) + border-y (2px)
    const minH = lineHeight + verticalChrome; // 1 line = 36px
    const maxH = lineHeight * maxLines + verticalChrome; // 3 lines = 76px

    el.style.height = '0px';
    const scrollH = el.scrollHeight;
    const contentHeight = scrollH > 0 ? scrollH + 2 : minH;
    const nextH = Math.max(minH, Math.min(contentHeight, maxH));
    el.style.height = `${nextH}px`;
    el.style.overflowY = contentHeight > maxH ? 'auto' : 'hidden';
  }, [maxLines]);

  React.useLayoutEffect(() => {
    adjustHeight();
  }, [value, defaultValue, adjustHeight]);

  React.useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => adjustHeight());
    ro.observe(el);
    return () => ro.disconnect();
  }, [adjustHeight]);

  return (
    <div className="w-full">
      {label && <label className="block mb-1 text-[11px] font-normal text-slate-600/75">{label}</label>}
      <textarea
        ref={innerRef}
        rows={1}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => {
          adjustHeight();
          if (onChange) onChange(e);
        }}
        onInput={(e) => {
          adjustHeight();
          if (onInput) onInput(e);
        }}
        className={cn(
          "block w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-[7px] text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 box-border min-h-[36px] leading-5 resize-none",
          error && "border-red-500 focus:ring-red-500",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    label?: string;
    error?: string;
    placeholder?: string;
    options?: { value: string | number; label: string; subLabel?: string; category?: string; displayLabel?: string }[];
    selectedTextColor?: string;
  }
>(({ className, label, error, options = [], value, onChange, disabled, name, placeholder, selectedTextColor, ...props }, ref) => {
  const safeOptions = Array.isArray(options) ? options : [];

  // Parse children if options prop is empty to support native <option> elements
  const finalOptions = React.useMemo(() => {
    if (safeOptions.length > 0) return safeOptions;
    const parsed: { value: string | number; label: string; subLabel?: string; category?: string; displayLabel?: string }[] = [];
    if (props.children) {
      React.Children.forEach(props.children, (child) => {
        if (React.isValidElement<React.OptionHTMLAttributes<HTMLOptionElement>>(child) && child.type === 'option') {
          const val = child.props.value !== undefined ? String(child.props.value) : '';
          const lbl = child.props.children ? String(child.props.children) : String(val);
          parsed.push({ value: val, label: lbl });
        }
      });
    }
    return parsed;
  }, [safeOptions, props.children]);

  const [isOpen, setIsOpen] = React.useState(false);
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const nativeSelectRef = React.useRef<HTMLSelectElement | null>(null);

  const { maxHeight, dropdownClasses } = useDropdownPlacement({
    isOpen,
    containerRef,
    defaultMaxHeight: 240,
  });

  React.useImperativeHandle(ref, () => nativeSelectRef.current!);

  // Close popup & reset filter query when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsSearching(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const currentValue = value !== undefined && value !== null ? String(value) : '';

  // If a non-empty value is provided but not in finalOptions, automatically augment options
  // so the dropdown never blanks out or loses the existing data from templates or state
  const effectiveOptions = React.useMemo(() => {
    if (currentValue !== '' && !finalOptions.some(o => String(o.value) === currentValue)) {
      return [...finalOptions, { value: currentValue, label: currentValue }];
    }
    return finalOptions;
  }, [finalOptions, currentValue]);

  const activeOption = effectiveOptions.find(o => String(o.value) === currentValue);
  const isPlaceholderSelected = !activeOption || activeOption.value === '';
  const displayLabel = !isPlaceholderSelected && activeOption
    ? (activeOption.displayLabel || (activeOption.category ? `${activeOption.category}: ${activeOption.label}` : activeOption.label))
    : (currentValue || '');

  // Filter out dummy placeholder options for clean popup menu
  const nonPlaceholderOptions = effectiveOptions.filter(
    o => o && o.value !== '' && !(String(o.label).includes('--') || String(o.label).toLowerCase().startsWith('pilih'))
  );
  const basePopupOptions = nonPlaceholderOptions.length > 0 ? nonPlaceholderOptions : effectiveOptions;

  const cleanQuery = isSearching ? searchQuery.trim().toLowerCase() : '';
  const filteredPopupOptions = React.useMemo(() => {
    if (!cleanQuery) return basePopupOptions;
    return basePopupOptions.filter((o) => {
      const lbl = String(o.label || '').toLowerCase();
      const disp = String(o.displayLabel || '').toLowerCase();
      const sub = String(o.subLabel || '').toLowerCase();
      const cat = String(o.category || '').toLowerCase();
      const val = String(o.value || '').toLowerCase();
      return (
        lbl.includes(cleanQuery) ||
        disp.includes(cleanQuery) ||
        sub.includes(cleanQuery) ||
        cat.includes(cleanQuery) ||
        val.includes(cleanQuery)
      );
    });
  }, [basePopupOptions, cleanQuery]);

  React.useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchQuery, isOpen]);

  const handleSelectOption = (optValue: string | number) => {
    if (disabled) return;
    setIsOpen(false);
    setIsSearching(false);
    setSearchQuery('');
    setHighlightedIndex(-1);

    const valStr = String(optValue);

    if (nativeSelectRef.current) {
      nativeSelectRef.current.value = valStr;
    }

    if (onChange) {
      const target = nativeSelectRef.current || document.createElement('select');
      target.value = valStr;
      if (name) target.name = name;

      const syntheticEvent = {
        target: target,
        currentTarget: target,
        preventDefault: () => {},
        stopPropagation: () => {},
        nativeEvent: new Event('change', { bubbles: true }),
        isDefaultPrevented: () => false,
        isPropagationStopped: () => false,
        persist: () => {},
      } as unknown as React.ChangeEvent<HTMLSelectElement>;

      onChange(syntheticEvent);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.key === 'Escape') {
      setIsOpen(false);
      setIsSearching(false);
      setSearchQuery('');
      setHighlightedIndex(-1);
      inputRef.current?.blur();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (filteredPopupOptions.length > 0) {
        setHighlightedIndex(prev => (prev + 1) % filteredPopupOptions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (filteredPopupOptions.length > 0) {
        setHighlightedIndex(prev => (prev <= 0 ? filteredPopupOptions.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      if (isOpen && filteredPopupOptions.length > 0) {
        e.preventDefault();
        const targetIdx = highlightedIndex >= 0 && highlightedIndex < filteredPopupOptions.length ? highlightedIndex : 0;
        handleSelectOption(filteredPopupOptions[targetIdx].value);
      } else if (!isOpen) {
        e.preventDefault();
        setIsOpen(true);
      }
    } else if ((e.key === 'Backspace' || e.key === 'Delete') && !isSearching && displayLabel) {
      e.preventDefault();
      setIsSearching(true);
      setSearchQuery('');
      if (!isOpen) setIsOpen(true);
    }
  };

  const showClearFilter = isOpen && !disabled && (isSearching ? searchQuery.length > 0 : Boolean(displayLabel));

  return (
    <div ref={containerRef} className={cn("w-full relative", isOpen ? "z-30" : "z-auto")}>
      {label && <label className="block mb-1 text-[11px] font-normal text-slate-600/75">{label}</label>}

      {/* Hidden native select for accessibility & refs */}
      <select
        ref={nativeSelectRef}
        value={currentValue}
        onChange={onChange}
        name={name}
        disabled={disabled}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        {...props}
      >
        <option value="" disabled></option>
        {safeOptions.map((o, idx) => (
          <option key={idx} value={o.value}>
            {o.label}{o.subLabel ? ` (${o.subLabel})` : ''}
          </option>
        ))}
      </select>

      {/* Combobox Filter Input Trigger */}
      <div
        onClick={() => {
          if (disabled) return;
          if (!isOpen) setIsOpen(true);
          inputRef.current?.focus();
        }}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs transition-all focus-within:outline-none focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-transparent text-left box-border min-h-[36px] cursor-text",
          disabled && "cursor-not-allowed opacity-50",
          isOpen && "border-blue-500 ring-1 ring-blue-500/20",
          error && "border-red-500 focus-within:ring-red-500 ring-red-500/20",
          className
        )}
      >
        <div className="flex flex-col text-left min-w-0 flex-1 pr-1 leading-tight">
          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            value={isSearching ? searchQuery : displayLabel}
            placeholder={isSearching && displayLabel ? displayLabel : (placeholder || '')}
            onChange={(e) => {
              if (disabled) return;
              setIsSearching(true);
              setSearchQuery(e.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            onFocus={(e) => {
              if (disabled) return;
              if (!isOpen) setIsOpen(true);
              if (!isSearching && displayLabel && typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches) {
                const target = e.currentTarget;
                requestAnimationFrame(() => {
                  try { target.select(); } catch { /* ignore */ }
                });
              }
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              "w-full bg-transparent focus:outline-none placeholder:text-slate-400 disabled:cursor-not-allowed truncate p-0",
              !isSearching && !isPlaceholderSelected && selectedTextColor
                ? selectedTextColor
                : "text-xs text-slate-900 font-normal"
            )}
          />
        </div>

        <div className="flex items-center shrink-0 ml-1">
          {showClearFilter ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                setIsSearching(true);
                setSearchQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Cari / bersihkan filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                if (disabled) return;
                setIsOpen(prev => {
                  const next = !prev;
                  if (next) {
                    inputRef.current?.focus();
                  } else {
                    setIsSearching(false);
                    setSearchQuery('');
                  }
                  return next;
                });
              }}
              className="p-0.5 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-slate-400 transition-transform duration-200",
                  isOpen && "rotate-180 text-blue-500"
                )}
              />
            </button>
          )}
        </div>
      </div>

      {/* Custom Popup Dropdown Menu */}
      {isOpen && (
        <div 
          style={{ maxHeight: `${maxHeight}px` }}
          className={cn(
            "absolute z-50 left-0 right-0 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 animate-in fade-in-50 zoom-in-95 duration-100",
            dropdownClasses
          )}
        >
          {filteredPopupOptions.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-slate-400 text-center">
              {cleanQuery ? 'Tidak ada opsi yang cocok' : 'Tidak ada opsi'}
            </div>
          ) : (
            filteredPopupOptions.map((option, idx) => {
              const isSelected = String(option.value) === currentValue;
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={`${option.value}-${idx}`}
                  type="button"
                  onClick={() => handleSelectOption(option.value)}
                  className={cn(
                    "w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between transition-colors my-0.5 cursor-pointer",
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : isHighlighted
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                  )}
                >
                  <div className="flex flex-col text-left min-w-0 flex-1 pr-2 leading-tight py-0.5">
                    {option.category ? (
                      <>
                        <span className="text-[10px] text-slate-400 font-normal truncate">
                          {option.category}
                        </span>
                        <span className={cn("whitespace-normal text-xs font-semibold mt-0.5", isSelected ? "text-blue-700 font-bold" : "text-slate-900")}>
                          {option.label}
                        </span>
                        {option.subLabel && (
                          <span className="text-[11px] text-slate-500 font-normal mt-0.5 whitespace-normal">
                            {option.subLabel}
                          </span>
                        )}
                      </>
                    ) : option.subLabel ? (
                      <>
                        <span className={cn("whitespace-normal text-xs font-semibold", isSelected ? "text-blue-700 font-bold" : "text-slate-900")}>
                          {option.label}
                        </span>
                        <span className="text-[11px] text-slate-500 font-normal mt-0.5 whitespace-normal">
                          {option.subLabel}
                        </span>
                      </>
                    ) : (
                      <span className="whitespace-normal text-xs">{option.label}</span>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-blue-500 shrink-0 ml-2" />}
                </button>
              );
            })
          )}
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});
Select.displayName = "Select";

export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn("rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm", className)} {...props}>{children}</div>
}

export const CardHeader = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props}>{children}</div>
}

export const CardTitle = ({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
  return <h3 className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props}>{children}</h3>
}

export const CardContent = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn("p-6 pt-0", className)} {...props}>{children}</div>
}

export const PhoneInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }>(
  ({ className, label, error, onChange, onBlur, value, placeholder, disabled, required, ...props }, ref) => {
    const localDigits = React.useMemo(
      () => parseStoredIndonesianPhoneToLocalDigits(value !== undefined && value !== null ? String(value) : ''),
      [value]
    );
    const localFormatted = React.useMemo(
      () => formatIndonesianPhoneLocal(localDigits),
      [localDigits]
    );

    const [blockedNotice, setBlockedNotice] = React.useState<string | null>(null);
    const [touched, setTouched] = React.useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const result = processIndonesianPhoneInputEdit(e.target.value, localDigits);
      setBlockedNotice(result.blockedReason || null);

      if (onChange) {
        const syntheticEvent = {
          ...e,
          target: {
            ...e.target,
            name: e.target.name,
            value: result.canonical,
          },
          currentTarget: {
            ...e.currentTarget,
            name: e.currentTarget.name,
            value: result.canonical,
          },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(syntheticEvent);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setTouched(true);
      setBlockedNotice(null);
      if (onBlur) onBlur(e);
    };

    const smartValidation = React.useMemo(() => {
      if (!localDigits) {
        return touched && required
          ? validateIndonesianPhone('', { required: true })
          : { valid: true };
      }
      return validateIndonesianPhone(localDigits, {
        required: Boolean(required),
        allowPartialWhileTyping: !touched,
      });
    }, [localDigits, touched, required]);

    const displayError = error || blockedNotice || (!smartValidation.valid ? smartValidation.reason : undefined);
    const cleanPlaceholder = placeholder === '' ? '' : formatIndonesianPhonePlaceholder(placeholder);

    return (
      <div className="w-full">
        {label && <label className="block mb-1 text-[11px] font-normal text-slate-600/75">{label}</label>}
        <div
          className={cn(
            "relative flex items-center rounded-xl border border-slate-200/90 bg-[#f3f6fa] focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden h-9 min-h-[36px] transition-all",
            displayError && "border-red-500 focus-within:ring-red-500",
            disabled && "bg-slate-100 opacity-60 cursor-not-allowed"
          )}
        >
          <span className="px-2.5 text-xs font-medium text-slate-500 select-none bg-slate-200/35 shrink-0 flex items-center justify-center self-stretch border-r border-slate-200/70">
            +62
          </span>
          <input
            ref={ref}
            type="tel"
            inputMode="tel"
            value={localFormatted}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={cleanPlaceholder}
            disabled={disabled}
            required={required}
            className={cn(
              "w-full min-w-0 flex-1 px-3 py-1.5 text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent disabled:cursor-not-allowed leading-5",
              className
            )}
            {...props}
          />
        </div>
        {displayError && <p className="mt-1 text-xs text-red-500">{displayError}</p>}
      </div>
    );
  }
);
PhoneInput.displayName = "PhoneInput";

export const CurrencyInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, headerRight?: React.ReactNode, compactPrefix?: boolean, error?: string }>(
  ({ className, label, headerRight, compactPrefix, error, onChange, value, placeholder, disabled, ...props }, ref) => {
    
    const [displayValue, setDisplayValue] = React.useState('');

    React.useEffect(() => {
      if (value !== undefined && value !== null && value !== '' && value !== 0 && value !== '0') {
        const num = typeof value === 'number' ? value : parseInt(value.toString().replace(/\D/g, ''), 10);
        if (!isNaN(num) && num > 0) {
          setDisplayValue(new Intl.NumberFormat('id-ID').format(num));
        } else {
          setDisplayValue('');
        }
      } else {
        setDisplayValue('');
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const digits = raw.replace(/\D/g, '');
      
      let syntheticValue = '';
      if (digits === '') {
        setDisplayValue('');
        syntheticValue = '';
      } else {
        const num = parseInt(digits, 10);
        if (num > 0) {
          setDisplayValue(new Intl.NumberFormat('id-ID').format(num));
          syntheticValue = num.toString();
        } else {
          setDisplayValue('');
          syntheticValue = '';
        }
      }
      
      const syntheticEvent = { ...e, target: { ...e.target, value: syntheticValue } } as React.ChangeEvent<HTMLInputElement>;
      if (onChange) onChange(syntheticEvent);
    };

    const cleanPlaceholder = placeholder ? placeholder.replace(/^Rp\.?\s*/i, '') : '';

    return (
      <div className="w-full">
        {(label || headerRight) && (
          <div className="flex items-center justify-between gap-2 mb-1">
            {label ? (
              <label className="block text-[11px] font-normal text-slate-600/75 truncate">
                {label}
              </label>
            ) : (
              <span />
            )}
            {headerRight && <div className="shrink-0">{headerRight}</div>}
          </div>
        )}
        <div className={cn(
          "relative flex items-center rounded-xl border border-slate-200/90 bg-[#f3f6fa] focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden h-9 min-h-[36px] transition-all",
          error && "border-red-500 focus-within:ring-red-500",
          disabled && "bg-slate-100 opacity-60 cursor-not-allowed"
        )}>
          <span className={cn(
            "font-medium text-slate-500 select-none bg-slate-200/35 shrink-0 flex items-center justify-center self-stretch border-r border-slate-200/70",
            compactPrefix
              ? "px-2 text-[11px]"
              : "px-2.5 text-xs"
          )}>
            Rp.
          </span>
          <input
            ref={ref}
            type="text"
            inputMode="numeric"
            value={displayValue}
            onChange={handleChange}
            placeholder={cleanPlaceholder}
            disabled={disabled}
            className={cn(
              "w-full min-w-0 flex-1 text-xs font-normal text-slate-900 focus:outline-none text-right tabular-nums bg-transparent placeholder:text-slate-400 disabled:cursor-not-allowed leading-tight py-1.5",
              compactPrefix ? "pl-1.5 pr-2" : "pl-2 pr-3",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    )
  }
)
CurrencyInput.displayName = "CurrencyInput"

export const BankAccountInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }>(
  ({ className, label, error, onChange, value, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const digits = raw.replace(/\D/g, '').slice(0, 16);
      
      let formatted = '';
      for (let i = 0; i < digits.length; i++) {
        if (i > 0 && i % 4 === 0) {
          formatted += '-';
        }
        formatted += digits[i];
      }
      
      const syntheticEvent = { ...e, target: { ...e.target, value: formatted } } as React.ChangeEvent<HTMLInputElement>;
      if (onChange) onChange(syntheticEvent);
    };

    return (
      <Input 
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern="[0-9\-]*"
        label={label}
        error={error}
        value={value}
        onChange={handleChange}
        className={className}
        {...props}
      />
    )
  }
)
BankAccountInput.displayName = "BankAccountInput"

export const DatePickerInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
    label?: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
  }
>(({ className, label, value, onChange, placeholder = '', required = false, disabled = false, error, ...props }, ref) => {
  const nativeRef = React.useRef<HTMLInputElement | null>(null);
  React.useImperativeHandle(ref, () => nativeRef.current!);

  const formatDateDisplay = (dateStr?: string): string => {
    if (!dateStr) return '';
    try {
      const [y, m, d] = dateStr.split('-');
      if (y && m && d) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const mIdx = parseInt(m, 10) - 1;
        if (mIdx >= 0 && mIdx < 12) {
          return `${parseInt(d, 10)} ${months[mIdx]} ${y}`;
        }
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div
        className={cn(
          "relative flex items-center h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs box-border min-h-[36px] transition-all focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500",
          error && "border-red-500 focus-within:ring-red-500",
          disabled && "bg-slate-100 opacity-60 cursor-not-allowed",
          className
        )}
      >
        <span
          className={cn(
            "flex-1 text-xs truncate select-none",
            value ? "text-slate-900 font-normal" : "text-transparent font-normal"
          )}
        >
          {value ? formatDateDisplay(value) : ''}
        </span>

        <input
          ref={nativeRef}
          type="date"
          value={value || ''}
          onChange={(e) => {
            if (onChange) onChange(e.target.value);
          }}
          disabled={disabled}
          required={required}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer text-base disabled:cursor-not-allowed"
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});
DatePickerInput.displayName = "DatePickerInput";

export const TimePickerInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
    label?: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    suffixText?: string;
  }
>(({ className, label, value, onChange, placeholder = '', required = false, disabled = false, error, suffixText = 'WIB', ...props }, ref) => {
  const nativeRef = React.useRef<HTMLInputElement | null>(null);
  React.useImperativeHandle(ref, () => nativeRef.current!);

  const formatTimeDisplay = (timeStr?: string) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      const hh = parts[0].padStart(2, '0');
      const mm = parts[1].padStart(2, '0');
      return `${hh}:${mm}${suffixText ? ` ${suffixText}` : ''}`;
    }
    return timeStr;
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div
        className={cn(
          "relative flex items-center h-9 w-full rounded-xl border border-slate-200/90 bg-[#f3f6fa] px-3 py-1.5 text-xs box-border min-h-[36px] transition-all focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500",
          error && "border-red-500 focus-within:ring-red-500",
          disabled && "bg-slate-100 opacity-60 cursor-not-allowed",
          className
        )}
      >
        <span
          className={cn(
            "flex-1 text-xs truncate select-none",
            value ? "text-slate-900 font-normal" : "text-transparent font-normal"
          )}
        >
          {value ? formatTimeDisplay(value) : ''}
        </span>

        <input
          ref={nativeRef}
          type="time"
          value={value || ''}
          onChange={(e) => {
            if (onChange) onChange(e.target.value);
          }}
          disabled={disabled}
          required={required}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer text-base disabled:cursor-not-allowed"
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});
TimePickerInput.displayName = "TimePickerInput";

export const NpwpInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }>(
  ({ className, label, error, onChange, value, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const digits = raw.replace(/\D/g, '').slice(0, 15);
      
      let formatted = '';
      if (digits.length > 0) formatted += digits.substring(0, 2);
      if (digits.length > 2) formatted += '.' + digits.substring(2, 5);
      if (digits.length > 5) formatted += '.' + digits.substring(5, 8);
      if (digits.length > 8) formatted += '.' + digits.substring(8, 9);
      if (digits.length > 9) formatted += '-' + digits.substring(9, 12);
      if (digits.length > 12) formatted += '.' + digits.substring(12, 15);
      
      const syntheticEvent = { ...e, target: { ...e.target, value: formatted } } as React.ChangeEvent<HTMLInputElement>;
      if (onChange) onChange(syntheticEvent);
    };

    return (
      <Input 
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern="[0-9\.\-]*"
        label={label}
        error={error}
        value={value}
        onChange={handleChange}
        className={className}
        {...props}
      />
    )
  }
)
NpwpInput.displayName = "NpwpInput"

export { ComboboxInput } from './combobox-input';
export type { ComboboxOption, ComboboxInputProps } from './combobox-input';
export { WilayahForm } from './wilayah-form';
export { EmployeeAvatar, EmployeeAvatar as Avatar, getEmployeePhotoUrl, getEmployeeInitials, resolveGoogleDriveImageUrl } from './employee-avatar';
export type { EmployeeAvatarProps } from './employee-avatar';
export { ContactDeveloperSection } from './contact-developer-section';
export { BtnDonationCard } from './btn-donation-card';
export { CustomDevInquirySection } from './custom-dev-inquiry-section';
export { GoogleIcon } from './google-icon';
export { AppleIcon } from './apple-icon';
export { ThreePeopleIcon } from './three-people-icon';
export { HRMatrixHIcon } from './hrmatrix-h-icon';
export { FormSectionCard, FormCardTopBar } from './form-section-card';
export type { FormSectionCardProps } from './form-section-card';
export { FormSaveBar, FormHeaderDeleteButton, FormHeaderActions } from './form-actions';
export type { FormSaveBarProps, FormHeaderDeleteButtonProps, FormHeaderActionsProps } from './form-actions';
export { RouteLoadingIndicator } from './route-loading-indicator';
