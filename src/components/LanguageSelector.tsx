import classNames from '@/lib/classNames'

const LanguageSelector = ({
  className,
  value,
  onChange,
}: {
  className?: string
  value: string
  onChange: (value: string) => void
}) => {
  return (
    <div className={classNames('mb-4', className)}>
      <label htmlFor="language" className="mb-1.5 block text-xs text-slate-400">
        Language
      </label>
      <select
        id="language"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="es">Español (Spanish)</option>
        <option value="en">English</option>
        <option value="fr">Français (French)</option>
        <option value="de">Deutsch (German)</option>
        <option value="pt">Português (Portuguese)</option>
      </select>
    </div>
  )
}

export default LanguageSelector
