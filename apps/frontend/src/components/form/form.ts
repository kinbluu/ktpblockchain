import { createSignal } from 'solid-js';

export type FormValues = Record<string, unknown>;
export type FormErrors = Record<string, string>;

type SchemaLike = {
  safeParse: (v: unknown) => {
    success: boolean;
    error?: { issues: Array<{ path: PropertyKey[]; message: string }> };
  };
};

export interface FormApi {
  values: () => FormValues;
  errors: () => FormErrors;
  touched: () => Record<string, boolean>;
  setValue: (name: string, value: unknown) => void;
  blur: (name: string) => void;
  validate: (schema: SchemaLike) => boolean;
  reset: (next?: FormValues) => void;
  setErrors: (errors: FormErrors) => void;
}

export function createForm(defaults: FormValues = {}): FormApi {
  const [values, setValues] = createSignal<FormValues>({ ...defaults });
  const [errors, setErrors] = createSignal<FormErrors>({});
  const [touched, setTouched] = createSignal<Record<string, boolean>>({});

  const setValue = (name: string, value: unknown) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => {
      if (!(name in e)) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  };

  const blur = (name: string) => setTouched((t) => ({ ...t, [name]: true }));

  const validate = (schema: SchemaLike) => {
    const result = schema.safeParse(values());
    if (result.success) {
      setErrors({});
      return true;
    }
    const next: FormErrors = {};
    for (const issue of result.error?.issues ?? []) {
      const key = issue.path.map(String).join('.') || '_form';
      if (!next[key]) next[key] = issue.message;
    }
    setErrors(next);
    return false;
  };

  const reset = (next?: FormValues) => {
    setValues((v) => ({ ...v, ...next }));
    setErrors({});
    setTouched({});
  };

  return { values, errors, touched, setValue, blur, validate, reset, setErrors };
}
