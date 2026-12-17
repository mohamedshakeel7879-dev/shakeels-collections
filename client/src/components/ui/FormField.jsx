import { useId, useState } from 'react';
import { Eye, EyeOff, ChevronDown } from 'lucide-react';
import './FormField.css';

/**
 * Accessible form controls with label, hint and error message wired up
 * (htmlFor, aria-invalid, aria-describedby). Used by every form in the store:
 * login, register, checkout, contact, newsletter and the admin dashboard.
 *
 *   <Input label="Email" type="email" name="email" error={errors.email} required />
 *   <PasswordInput label="Password" … />
 *   <Select label="Emirate" options={UAE_EMIRATES} placeholder="Choose…" />
 *   <TextArea label="Message" rows={5} />
 *   <Checkbox label="Remember me" />
 */

function useFieldIds(id) {
  const autoId = useId();
  const fieldId = id || autoId;
  return { fieldId, errorId: `${fieldId}-error`, hintId: `${fieldId}-hint` };
}

function Field({ fieldId, errorId, hintId, label, required, error, hint, className = '', children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      {label && (
        <label className="field__label" htmlFor={fieldId}>
          {label}
          {required && (
            <span className="field__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="field__hint" id={hintId}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function describedBy({ error, hint, errorId, hintId }) {
  if (error) return errorId;
  if (hint) return hintId;
  return undefined;
}

export function Input({ label, error, hint, required, id, className, icon, ...props }) {
  const ids = useFieldIds(id);
  return (
    <Field {...ids} label={label} required={required} error={error} hint={hint} className={className}>
      <div className={`field__control ${icon ? 'field__control--icon' : ''}`}>
        {icon && <span className="field__icon">{icon}</span>}
        <input
          id={ids.fieldId}
          className="field__input"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy({ error, hint, ...ids })}
          {...props}
        />
      </div>
    </Field>
  );
}

export function PasswordInput({ label = 'Password', error, hint, required, id, className, ...props }) {
  const ids = useFieldIds(id);
  const [visible, setVisible] = useState(false);
  return (
    <Field {...ids} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="field__control field__control--action">
        <input
          id={ids.fieldId}
          type={visible ? 'text' : 'password'}
          className="field__input"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy({ error, hint, ...ids })}
          {...props}
        />
        <button
          type="button"
          className="field__action"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
}

export function TextArea({ label, error, hint, required, id, className, rows = 4, ...props }) {
  const ids = useFieldIds(id);
  return (
    <Field {...ids} label={label} required={required} error={error} hint={hint} className={className}>
      <textarea
        id={ids.fieldId}
        rows={rows}
        className="field__input field__textarea"
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ error, hint, ...ids })}
        {...props}
      />
    </Field>
  );
}

/** options: array of strings, or of { value, label } */
export function Select({ label, error, hint, required, id, className, options = [], placeholder, ...props }) {
  const ids = useFieldIds(id);
  return (
    <Field {...ids} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="field__control field__control--select">
        <select
          id={ids.fieldId}
          className="field__input field__select"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy({ error, hint, ...ids })}
          {...props}
        >
          {placeholder && (
            <option value="" disabled={required}>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const text = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown size={18} className="field__chevron" aria-hidden="true" />
      </div>
    </Field>
  );
}

export function Checkbox({ label, error, id, className = '', ...props }) {
  const ids = useFieldIds(id);
  return (
    <div className={`field field--inline ${className}`}>
      <label className="checkbox" htmlFor={ids.fieldId}>
        <input
          id={ids.fieldId}
          type="checkbox"
          className="checkbox__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.errorId : undefined}
          {...props}
        />
        <span className="checkbox__box" aria-hidden="true" />
        <span className="checkbox__label">{label}</span>
      </label>
      {error && (
        <p className="field__error" id={ids.errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
