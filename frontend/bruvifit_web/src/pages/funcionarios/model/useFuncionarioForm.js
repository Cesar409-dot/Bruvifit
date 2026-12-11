import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROLE, toEmployeePayload, validateEmployee } from './funcionariosModel.js';
import { friendlyError, isDuplicateEmail } from '../api/funcionariosRepository.js';
import { isPasswordValid } from '../../../shared/auth/password-policy.js';
import { maskCpf } from '../../../utils/masks.js';

export const INITIAL_FORM = { name: '', email: '', cpf: '', password: '', role: ROLE.MANAGER };
export default function useFuncionarioForm(repository, isEdit = false, id = undefined) {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [initialError, setInitialError] = useState('');
  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError('');
  }
  const load = useCallback(async () => {
    setInitialLoading(true); setInitialError('');
    try {
      const employee = await repository.get(id);
      setForm({ name: employee.name, email: employee.email, cpf: maskCpf(employee.cpf || ''), password: '', role: employee.role, active: employee.active });
    } catch (err) { setInitialError(friendlyError(err)); }
    finally { setInitialLoading(false); }
  }, [repository, id]);
  async function submit(event) {
    event.preventDefault();
    const validation = validateEmployee(form, { isEdit }); setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true); setServerError('');
    try {
      const payload = toEmployeePayload(form);
      if (isEdit) {
        await repository.update(id, payload);
        navigate(`/funcionarios/${id}`, { replace: true, state: { success: 'Dados do funcionário atualizados.' } });
      } else {
        const created = await repository.createInvite(payload);
        navigate('/funcionarios/convite-enviado', { state: { employee: created } });
      }
    } catch (err) {
      if (isDuplicateEmail(err)) setErrors((prev) => ({ ...prev, email: 'Este e-mail já está cadastrado. Informe um e-mail único.' }));
      setServerError(friendlyError(err));
    } finally { setSaving(false); }
  }
  const passwordValid = isEdit ? (!form.password || isPasswordValid(form.password)) && form.password.length <= 100 : isPasswordValid(form.password) && form.password.length <= 100;
  return { form, errors, serverError, saving, initialLoading, initialError, setField, load, submit, passwordValid };
}
