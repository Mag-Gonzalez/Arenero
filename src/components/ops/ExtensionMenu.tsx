import { EXTENSION_20_MIN_PRICE, EXTENSION_OPTIONS } from '../../features/registry/config'
import { useRegistry } from '../../features/registry/useRegistry'
import { formatCurrency } from '../../features/registry/utils'

type ExtensionMenuProps = {
  onSelect: (minutes: number) => void
  onClose: () => void
}

export function ExtensionMenu({ onSelect, onClose }: ExtensionMenuProps) {
  const { extensionPricePerMinute } = useRegistry()

  return (
    <>
      <div className="fixed inset-0 z-20" onClick={onClose} aria-hidden="true" />
      <div className="nb-fade-in absolute top-full right-0 z-30 mt-2 w-52 rounded-2xl border-2 border-[#e5c072] bg-[#fffdf7] p-2 shadow-[0_12px_28px_-8px_rgba(97,50,12,0.24)]">
        <p className="border-b border-[#f1e2c2] px-2.5 pb-1.5 text-[11px] font-bold text-muted">
          Ampliar · {formatCurrency(extensionPricePerMinute)}/min
        </p>
        <div className="mt-1.5 grid gap-1">
          {EXTENSION_OPTIONS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              onClick={() => onSelect(minutes)}
              className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-bold text-body transition-colors hover:bg-[#fff1cf]"
            >
              <span className="font-brand text-[13px] font-semibold text-body">
                +{minutes} min
              </span>
              <span className="tabular text-muted">
                {formatCurrency(minutes === 20 ? EXTENSION_20_MIN_PRICE : minutes * extensionPricePerMinute)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
