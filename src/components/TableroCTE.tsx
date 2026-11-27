'use client';

import React, { useState } from 'react';
import { DISCIPLINAS_SECUNDARIA, PlaneacionDetalle, SemanaEscolar } from '@/types/nem';
import { CheckCircle2, Clock, Filter, Layers, Sparkles } from 'lucide-react';

interface Props {
  semanas: SemanaEscolar[];
  semanaSeleccionadaId: number;
  onCambiarSemana: (id: number) => void;
  planeaciones: PlaneacionDetalle[];
}

export default function TableroCTE({
  semanas,
  semanaSeleccionadaId,
  onCambiarSemana,
  planeaciones,
}: Props) {
  const [filtroGrado, setFiltroGrado] = useState<number | 'todos'>('todos');
  const [filtroDisciplina, setFiltroDisciplina] = useState<string>('todas');

  const semanaActual = semanas.find((s) => s.id === semanaSeleccionadaId);

  const resumenDisciplinas = DISCIPLINAS_SECUNDARIA.map((disc) => {
    const registros = planeaciones.filter((p) => p.disciplina === disc);
    const gruposCubiertos = new Set(
      registros.flatMap((r) => r.planeacion_grupos?.map((pg) => pg.grupos.nombre) || [])
    );
    return {
      disciplina: disc,
      totalPlaneaciones: registros.length,
      grupos: Array.from(gruposCubiertos).sort(),
      completado: registros.length > 0,
    };
  });

  const entregadasCount = resumenDisciplinas.filter((d) => d.completado).length;
  const porcentajeGlobal = Math.round((entregadasCount / DISCIPLINAS_SECUNDARIA.length) * 100);

  const planeacionesFiltradas = planeaciones.filter((p) => {
    const matchDisc = filtroDisciplina === 'todas' || p.disciplina === filtroDisciplina;
    const matchGrado =
      filtroGrado === 'todos' ||
      p.planeacion_grupos?.some((pg) => pg.grupos.grado === filtroGrado);
    return matchDisc && matchGrado;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Seguimiento Académico y Articulación Transversal (CTE)
          </h2>
          <p className="text-sm text-slate-500">
            Visualiza el cumplimiento por academia y cruza productos entre disciplinas para proyectos integradores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={semanaSeleccionadaId}
            onChange={(e) => onCambiarSemana(Number(e.target.value))}
            className="p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-sm"
          >
            {semanas.map((s) => (
              <option key={s.id} value={s.id}>
                Semana {s.codigo} ({s.rango_fechas})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600">
            Estado de Entrega por Disciplina ({entregadasCount}/{DISCIPLINAS_SECUNDARIA.length} academias)
          </h3>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
            Avance semanal: {porcentajeGlobal}%
          </span>
        </div>

        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-500"
            style={{ width: `${porcentajeGlobal}%` }}
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {resumenDisciplinas.map((item) => (
            <div
              key={item.disciplina}
              className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${
                item.completado
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-800">{item.disciplina}</span>
                {item.completado ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" /> Cargado
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-medium text-amber-700">
                    <Clock className="w-4 h-4" /> Pendiente
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {item.grupos.length > 0 ? (
                  item.grupos.map((g) => (
                    <span
                      key={g}
                      className="text-[11px] px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-900 font-medium"
                    >
                      {g}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">Sin grupos registrados</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Mapa de Productos y Codiseño ({semanaActual?.codigo})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Detonante: {semanaActual?.actividad_comunitaria}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filtroGrado}
              onChange={(e) =>
                setFiltroGrado(e.target.value === 'todos' ? 'todos' : Number(e.target.value))
              }
              className="p-2 rounded-lg border border-slate-300 text-xs font-medium"
            >
              <option value="todos">Todos los grados</option>
              <option value={1}>1° Grado</option>
              <option value={2}>2° Grado</option>
              <option value={3}>3° Grado</option>
            </select>

            <select
              value={filtroDisciplina}
              onChange={(e) => setFiltroDisciplina(e.target.value)}
              className="p-2 rounded-lg border border-slate-300 text-xs font-medium"
            >
              <option value="todas">Todas las disciplinas</option>
              {DISCIPLINAS_SECUNDARIA.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {planeacionesFiltradas.length === 0 ? (
          <p className="text-center py-8 text-sm text-slate-400">
            No hay planeaciones registradas con los filtros seleccionados para esta semana.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {planeacionesFiltradas.map((plan) => (
              <div
                key={plan.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition space-y-2.5 bg-slate-50/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      {plan.campo_formativo}
                    </span>
                    <h4 className="font-bold text-slate-900">{plan.disciplina}</h4>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {plan.planeacion_grupos?.map((pg) => (
                      <span
                        key={pg.grupo_id}
                        className="px-2 py-0.5 text-xs font-bold rounded-md bg-slate-800 text-white"
                      >
                        {pg.grupos.nombre}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-600">
                  <strong className="text-slate-800">Contenido:</strong> {plan.contenido_texto}
                </p>

                <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200/80">
                  <p className="text-[11px] font-bold uppercase text-amber-900">Producto(s) esperado(s):</p>
                  <p className="text-xs text-amber-950 mt-0.5 whitespace-pre-line">{plan.productos}</p>
                </div>

                {plan.ejes_articuladores?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {plan.ejes_articuladores.map((eje) => (
                      <span
                        key={eje}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200"
                      >
                        {eje}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}