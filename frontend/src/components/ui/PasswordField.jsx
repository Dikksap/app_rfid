import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

function PasswordField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  minLength,
  required = true,
  disabled = false,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        <input
          id={id}
          className="field__input field__input--action"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required={required}
          disabled={disabled}
        />
        <button
          type="button"
          className="icon-button icon-button--sm field__action"
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          disabled={disabled}
        >
          {visible ? <EyeOff className="icon icon--sm" aria-hidden="true" /> : <Eye className="icon icon--sm" aria-hidden="true" />}
        </button>
      </div>
      {error ? (
        <p className="field__hint field__hint--error" role="alert">
          {error}
        </p>
      ) : null}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  )
}

export default PasswordField
