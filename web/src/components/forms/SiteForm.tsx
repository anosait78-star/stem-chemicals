'use client'

import { useTranslations } from 'next-intl'
import {
  createContext,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import { Link } from '@/i18n/navigation'
import { track } from '@/lib/analytics'
import { checkForm, type FormErrors, type FormName, TRAP_FIELD } from '@/lib/forms'

import { Icon } from '../Icon'
import { useSiteLocale } from '../ui'
import { Turnstile } from './Turnstile'

type Context = { id: string; errors: FormErrors; valid: Set<string> }
const FormContext = createContext<Context>({ id: '', errors: {}, valid: new Set() })

type Props = {
  name: FormName
  submitLabel: string
  children: ReactNode
  success: (reference: string | undefined, again: () => void) => ReactNode
}

/** Checks while typing, sends without leaving the page, and shows what went wrong next to the field */
export function SiteForm({ name, submitLabel, children, success }: Props) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLDivElement>(null)
  const touched = useRef(new Set<string>())
  const [errors, setErrors] = useState<FormErrors>({})
  const [valid, setValid] = useState(new Set<string>())
  const [problem, setProblem] = useState('')
  const [sending, setSending] = useState(false)
  const [botCheck, setBotCheck] = useState(0)
  const [result, setResult] = useState<{ reference?: string } | null>(null)

  useEffect(() => {
    if (result) done.current?.focus()
  }, [result])

  const review = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      const field = (event.target as HTMLInputElement).name
      if (!field || !form.current) return
      const data = new FormData(form.current)
      // Complain about a field only once the visitor has put something in it or left it
      if (event.type === 'blur' || data.get(field)) touched.current.add(field)
      const found = checkForm(name, data).errors
      const fields = [...touched.current]
      setErrors(Object.fromEntries(Object.entries(found).filter(([key]) => fields.includes(key))))
      setValid(
        new Set(
          fields.filter((key) => {
            const value = data.get(key)
            return !found[key] && (value instanceof File ? value.size > 0 : Boolean(value))
          }),
        ),
      )
    },
    [name],
  )

  const reject = (message: string, found: FormErrors = {}) => {
    setProblem(message)
    setErrors(found)
    Object.keys(found).forEach((key) => touched.current.add(key))
    const names = Object.keys(found)
    const first = [...(form.current?.elements ?? [])].find((el) => names.includes((el as HTMLInputElement).name))
    ;(first as HTMLElement | undefined)?.focus()
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const { errors: found } = checkForm(name, data)
    if (Object.keys(found).length) return reject('fix_errors', found)
    if (!data.get('cf-turnstile-response')) return reject('err_robot_wait')

    data.set('locale', locale)
    setProblem('')
    setSending(true)
    try {
      const response = await fetch(`/api/forms/${name}`, { method: 'POST', body: data })
      const body = (await response.json()) as { error?: string; errors?: FormErrors; reference?: string }
      if (response.ok) {
        touched.current.clear()
        track('form_sent', { form: name })
        setResult({ reference: body.reference })
      } else reject(body.error ?? 'err_send', body.errors)
    } catch {
      reject('err_send')
    } finally {
      setSending(false)
      setBotCheck((n) => n + 1) // each bot check is good for one try
    }
  }

  const again = () => {
    setErrors({})
    setValid(new Set())
    setResult(null)
  }

  if (result) {
    return (
      <div className="success" ref={done} tabIndex={-1} role="status">
        <div className="ok-ic">
          <Icon name="check" />
        </div>
        {success(result.reference, again)}
      </div>
    )
  }

  return (
    <FormContext.Provider value={{ id, errors, valid }}>
      <form ref={form} noValidate onSubmit={submit} onInput={review} onBlur={review}>
        {children}
        <div className="trap" aria-hidden="true">
          <input name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
        </div>
        <Turnstile key={botCheck} />
        {problem && (
          <p className="form-problem" role="alert">
            <Icon name="alert" /> {t(problem)}
          </p>
        )}
        <button className="btn btn-p btn-lg btn-block" type="submit" disabled={sending}>
          <Icon name="check" /> {sending ? t('sending') : submitLabel}
        </button>
        <p className="small muted center form-privacy">
          {t.rich('privacy_consent', { link: (text) => <Link href="/privacy">{text}</Link> })}
        </p>
      </form>
    </FormContext.Provider>
  )
}

type FieldProps = { name: string; label: string; required?: boolean; full?: boolean; hint?: string }

/** Label, control and error, tied together for screen readers */
export function Field({
  name,
  label,
  required,
  full,
  hint,
  group,
  children,
}: FieldProps & {
  group?: boolean
  children: (control: { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode
}) {
  const t = useTranslations('ui')
  const { id, errors, valid } = useContext(FormContext)
  const error = errors[name]
  const control = {
    id: `${id}-${name}`,
    name,
    'aria-invalid': Boolean(error),
    'aria-describedby': `${id}-${name}-help`,
  }
  const caption = (
    <>
      {label} {required && <i className="req">*</i>}
    </>
  )
  const Tag = group ? 'fieldset' : 'div'
  return (
    <Tag className={`field ${full ? 'full' : ''} ${error ? 'bad' : ''} ${valid.has(name) ? 'ok' : ''}`}>
      {group ? (
        <legend className="lab">{caption}</legend>
      ) : (
        <label className="lab" htmlFor={control.id}>
          {caption}
        </label>
      )}
      {children(control)}
      <span id={control['aria-describedby']}>
        {error ? <small className="err">{t(error)}</small> : hint && <small className="hint">{hint}</small>}
      </span>
    </Tag>
  )
}

export function TextField({ name, label, required, full, hint, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field {...{ name, label, required, full, hint }}>
      {(control) => <input className="inp" aria-required={required} {...input} {...control} />}
    </Field>
  )
}

export function TextArea({ name, label, required, placeholder, maxLength }: FieldProps & { placeholder?: string; maxLength: number }) {
  return (
    <Field name={name} label={label} required={required} full>
      {(control) => (
        <textarea className="inp" aria-required={required} placeholder={placeholder} maxLength={maxLength} {...control} />
      )}
    </Field>
  )
}

export function SelectField({
  name,
  label,
  required,
  full,
  placeholder,
  defaultValue = '',
  options,
}: FieldProps & { placeholder?: string; defaultValue?: string; options: { value: string; label: string }[] }) {
  return (
    <Field {...{ name, label, required, full }}>
      {(control) => (
        <select className="inp" aria-required={required} defaultValue={defaultValue} {...control}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function RadioField({
  name,
  label,
  required,
  full,
  options,
}: FieldProps & { options: { value: string; label: string; icon: string }[] }) {
  return (
    <Field {...{ name, label, required, full }} group>
      {({ 'aria-describedby': describedBy }) => (
        <div className="seg-r">
          {options.map((o) => (
            <label key={o.value}>
              <input type="radio" name={name} value={o.value} aria-describedby={describedBy} />
              <span>
                <Icon name={o.icon} />
                {o.label}
              </span>
            </label>
          ))}
        </div>
      )}
    </Field>
  )
}

export function FileField({ name, label }: FieldProps) {
  const t = useTranslations('ui')
  const [file, setFile] = useState('')
  return (
    <Field name={name} label={label} hint={t('file_hint')}>
      {(control) => (
        <span className="file">
          <Icon name="upload" />
          <span className="fn">{file || t('choose_file')}</span>
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')}
            {...control}
          />
        </span>
      )}
    </Field>
  )
}
