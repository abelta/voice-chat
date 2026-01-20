import useLanguages from '@/hooks/useLanguages'
import classNames from '@/lib/classNames'

const LanguageSelector = ({
  className,
  onChange,
}: {
  className?: string
  onChange?: (value: string) => void
}) => {
  const { AVAILABLE_LANGUAGES, selectedLanguage, setSelectedLanguage } = useLanguages()

  const handleChange = (languageId: string) => {
    setSelectedLanguage(languageId)
    if (onChange) {
      onChange(languageId)
    }
  }

  return (
    <div className={classNames('mb-4', className)}>
      <label htmlFor="language" className="mb-1.5 block text-xs text-black">
        Language
      </label>
      <select
        id="language"
        value={selectedLanguage}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full rounded-lg border border-black bg-white px-3 py-2 text-sm text-black focus:ring-1"
      >
        {AVAILABLE_LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default LanguageSelector
