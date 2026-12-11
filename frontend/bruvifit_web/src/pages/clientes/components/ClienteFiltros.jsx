import { useState } from 'react';
import { TextField } from '../../../components/ui/TextField.jsx';
import { SelectField } from '../../../components/ui/SelectField.jsx';
import { FilterBar } from '../../../components/ui/FilterBar.jsx';
import { DateRangeFields } from '../../../components/ui/DateRangeFields.jsx';
import { todayLocalDate } from '../../../components/ui/date-range.js';

const ufs = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

export function ClienteFiltros({ onBuscar, onLimpar }) {
  const [filtros, setFiltros] = useState({ pesquisar: '', estado: '', dataInicial: '', dataFinal: '', incluirInativos: false });
  const [dataFinalErro, setDataFinalErro] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const erro = onBuscar(filtros);
    setDataFinalErro(erro || '');
  };

  const update = (field) => (event) => setFiltros((current) => ({ ...current, [field]: event.target.value }));
  const clear = () => {
    setFiltros({ pesquisar: '', estado: '', dataInicial: '', dataFinal: '', incluirInativos: false });
    setDataFinalErro('');
    onLimpar();
  };

  return (
    <FilterBar onSubmit={handleSubmit} onClear={clear}>
        <TextField id="cliente-pesquisar" label="Pesquisar" placeholder="Buscar cliente..." value={filtros.pesquisar} onChange={update('pesquisar')} />
        <SelectField id="cliente-estado" label="Estado" value={filtros.estado} onChange={update('estado')}>
          <option value="">Todos</option>
          {ufs.map((uf) => (
            <option key={uf} value={uf}>
              {uf}
            </option>
          ))}
        </SelectField>
        <DateRangeFields start={filtros.dataInicial} end={filtros.dataFinal} max={todayLocalDate()} onChange={(key, value) => setFiltros((current) => ({ ...current, [key]: value }))} />
        {dataFinalErro ? <span role="alert">{dataFinalErro}</span> : null}
        <label htmlFor="cliente-incluir-inativos">
          <input id="cliente-incluir-inativos" type="checkbox" checked={filtros.incluirInativos} onChange={(event) => setFiltros((current) => ({ ...current, incluirInativos: event.target.checked }))} />
          Incluir clientes inativos
        </label>
    </FilterBar>
  );
}
