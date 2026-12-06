import { useState } from 'react';
import { validate } from '../utils/validators';

/**
 * Small form helper: holds values and errors, validates on blur and submit,
 * and maps server-side field errors back onto the inputs.
 */
export function useForm(initialValues, schema) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
  };

  const onBlur = (e) => {
    const { name } = e.target;
    const rule = schema[name];
    if (rule) setErrors((er) => ({ ...er, [name]: rule(values[name], values) }));
  };

  // handleSubmit(async (values) => {...}) -> onSubmit handler for the <form>
  const handleSubmit = (fn) => async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values, schema);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await fn(values);
    } catch (err) {
      // Field errors go next to their inputs; anything else shows at the top.
      if (err.fields && Object.keys(err.fields).length) setErrors(err.fields);
      else setFormError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ name, value: values[name], onChange, onBlur, error: errors[name] });

  return { values, setValues, errors, formError, submitting, handleSubmit, field };
}
