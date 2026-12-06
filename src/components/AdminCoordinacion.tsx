'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { DISCIPLINAS_SECUNDARIA, Perfil, SemanaEscolar } from '@/types/nem';
import { CalendarPlus, Search, Trash2, UserPlus, Users } from 'lucide-react';

interface Props {
  semanas: SemanaEscolar[];
  perfiles: Perfil[];
  onRecargarDatos: () => Promise<void>;
  perfilActualId?: string;
}

export default function AdminCoordinacion({
  semanas,
  perfiles,
  onRecargarDatos,
  perfilActualId,
}: Props) {
  const [codigo, setCodigo] = useState('_14');
  const [mesPestana, setMesPestana] = useState('PA-Diciembre');
  const [rangoFechas, setRangoFechas] = useState('');
  const [actividadComunitaria, setActividadComunitaria] = useState('');
  const [guardandoSemana, setGuardandoSemana] = useState(false);

  const [nombreDocente, setNombreDocente] = useState('');
  const [correoDocente, setCorreoDocente] = useState('');
  const [disciplinaDocente, setDisciplinaDocente] = useState<string>('Tecnología');
  const [rolDocente, setRolDocente] = useState<'docente' | 'coordinador' | 'directivo'>('docente');
  const [guardandoDocente, setGuardandoDocente] = useState(false);

  // Estados para búsqueda, cambio de rol y eliminación de cuentas
  const [busquedaDocente, setBusquedaDocente] = useState('');
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const perfilesFiltrados = perfiles.filter(
    (p) =>
      p.nombre_completo?.toLowerCase().includes(busquedaDocente.toLowerCase()) ||
      p.correo?.toLowerCase().includes(busquedaDocente.toLowerCase()) ||
      p.disciplina_principal?.toLowerCase().includes(busquedaDocente.toLowerCase())
  );

  async function crearSemana(e: React.FormEvent) {
    e.preventDefault();
    setGuardandoSemana(true);
    const { error } = await supabase.from('semanas_escolares').upsert(
      {
        codigo: codigo.trim(),
        mes_pestana: mesPestana.trim(),
        rango_fechas: rangoFechas.trim(),
        actividad_comunitaria: actividadComunitaria.trim(),
      },
      { onConflict: 'codigo' }
    );
    setGuardandoSemana(false);
    if (error) {
      alert(`Error al guardar semana: ${error.message}`);
    } else {
      setRangoFechas('');
      setActividadComunitaria('');
      await onRecargarDatos();
      alert('Semana escolar registrada correctamente.');
    }
  }

  async function registrarDocente(e: React.FormEvent) {
    e.preventDefault();
    setGuardandoDocente(true);
    const { error } = await supabase.from('perfiles').upsert(
      {
        nombre_completo: nombreDocente.trim(),
        correo: correoDocente.trim().toLowerCase(),
        disciplina_principal: disciplinaDocente,
        rol: rolDocente,
      },
      { onConflict: 'correo' }
    );
    setGuardandoDocente(false);
    if (error) {
      alert(`Error al registrar docente: ${error.message}`);
    } else {
      setNombreDocente('');
      setCorreoDocente('');
      await onRecargarDatos();
      alert('Compañero registrado. Ya puede iniciar sesión con su correo.');
    }
  }

  async function cambiarRolUsuario(
    usuario: Perfil,
    nuevoRol: 'docente' | 'coordinador' | 'directivo'
  ) {
    if (usuario.rol === nuevoRol) return;

    const confirmar = confirm(
      `¿Confirmas cambiar el rol de "${usuario.nombre_completo}" a ${nuevoRol.toUpperCase()}?`
    );
    if (!confirmar) return;

    setProcesandoId(usuario.id);
    const { error } = await supabase
      .from('perfiles')
      .update({ rol: nuevoRol })
      .eq('id', usuario.id);
    setProcesandoId(null);

    if (error) {
      alert(`Error al actualizar rol: ${error.message}`);
    } else {
      await onRecargarDatos();
    }
  }

  async function eliminarCuentaUsuario(usuario: Perfil) {
    if (perfilActualId && usuario.id === perfilActualId) {
      alert('Por seguridad, no puedes eliminar tu propia cuenta activa.');
      return;
    }

    const confirmar = confirm(
      `⚠️ ¿Eliminar la cuenta autorizada de "${usuario.nombre_completo}" (${usuario.correo})?\n\nPerderá el acceso inmediato al sistema.`
    );
    if (!confirmar) return;

    setProcesandoId(usuario.id);
    const { error } = await supabase.from('perfiles').delete().eq('id', usuario.id);
    setProcesandoId(null);

    if (error) {
      if (error.code === '23503') {
        alert(
          'No se puede eliminar esta cuenta porque el docente ya tiene planeaciones registradas en el ciclo escolar. Primero elimina o reasigna sus planeaciones.'
        );
      } else {
        alert(`Error al eliminar cuenta: ${error.message}`);
      }
    } else {
      await onRecargarDatos();
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* COLUMNA IZQUIERDA: SEMANAS ESCOLARES */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <CalendarPlus className="w-5 h-5 text-emerald-600" />
          Programar Semana y Detonante Comunitario
        </h2>

        <form onSubmit={crearSemana} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Código</label>
              <input
                required
                placeholder="Ej: _14"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Pestaña Excel (Mes)
              </label>
              <input
                required
                placeholder="Ej: PA-Diciembre"
                value={mesPestana}
                onChange={(e) => setMesPestana(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Rango de fechas</label>
            <input
              required
              placeholder="Ej: 30 nov - 04 dic"
              value={rangoFechas}
              onChange={(e) => setRangoFechas(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Actividades de la comunidad educativa
            </label>
            <textarea
              required
              rows={3}
              placeholder="Ej: Muestra pedagógica decembrina y campaña de convivencia..."
              value={actividadComunitaria}
              onChange={(e) => setActividadComunitaria(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={guardandoSemana}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
          >
            {guardandoSemana ? 'Guardando...' : 'Guardar / Actualizar Semana'}
          </button>
        </form>

        <div className="border-t pt-4">
          <p className="text-xs font-bold uppercase text-slate-400 mb-2">
            Semanas activas ({semanas.length})
          </p>
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {semanas.map((s) => (
              <div
                key={s.id}
                className="text-xs p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between"
              >
                <span>
                  <strong>{s.codigo}</strong> ({s.rango_fechas}) — {s.mes_pestana}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COLUMNA DERECHA: PERSONAL DOCENTE, ROLES Y BAJAS */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-blue-600" />
          Registrar / Actualizar Personal Docente
        </h2>

        <form onSubmit={registrarDocente} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre completo</label>
            <input
              required
              placeholder="Prof. Juan Pérez García"
              value={nombreDocente}
              onChange={(e) => setNombreDocente(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Correo electrónico (para Magic Link)
            </label>
            <input
              type="email"
              required
              placeholder="docente@nuevaescuela.mx"
              value={correoDocente}
              onChange={(e) => setCorreoDocente(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Disciplina</label>
              <select
                value={disciplinaDocente}
                onChange={(e) => setDisciplinaDocente(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
              >
                {DISCIPLINAS_SECUNDARIA.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Rol en sistema</label>
              <select
                value={rolDocente}
                onChange={(e) =>
                  setRolDocente(e.target.value as 'docente' | 'coordinador' | 'directivo')
                }
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
              >
                <option value="docente">Docente</option>
                <option value="coordinador">Coordinador</option>
                <option value="directivo">Directivo</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={guardandoDocente}
            className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-sm transition"
          >
            {guardandoDocente ? 'Registrando...' : 'Autorizar Docente'}
          </button>
        </form>

        <div className="border-t pt-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Cuentas autorizadas ({perfilesFiltrados.length}/{perfiles.length})
            </p>
            <div className="relative w-full sm:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Filtrar docente..."
                value={busquedaDocente}
                onChange={(e) => setBusquedaDocente(e.target.value)}
                className="w-full pl-7 pr-2.5 py-1 text-xs rounded-lg border border-slate-300 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {perfilesFiltrados.map((p) => {
              const esMismoUsuario = perfilActualId === p.id;
              return (
                <div
                  key={p.id}
                  className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-800 truncate">
                      {p.nombre_completo}
                      {esMismoUsuario && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                          Tú
                        </span>
                      )}
                    </p>
                    <p className="text-slate-500 truncate">
                      {p.correo} • {p.disciplina_principal}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      aria-label={`Rol de ${p.nombre_completo}`}
                      disabled={procesandoId === p.id || esMismoUsuario}
                      value={p.rol}
                      onChange={(e) =>
                        cambiarRolUsuario(
                          p,
                          e.target.value as 'docente' | 'coordinador' | 'directivo'
                        )
                      }
                      className={`px-2 py-1 rounded-lg border text-[11px] font-bold uppercase outline-none transition ${
                        p.rol === 'coordinador' || p.rol === 'directivo'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-slate-300 text-slate-700'
                      } disabled:opacity-60`}
                    >
                      <option value="docente">Docente</option>
                      <option value="coordinador">Coordinador</option>
                      <option value="directivo">Directivo</option>
                    </select>

                    <button
                      type="button"
                      disabled={procesandoId === p.id || esMismoUsuario}
                      onClick={() => eliminarCuentaUsuario(p)}
                      title={
                        esMismoUsuario
                          ? 'No puedes eliminar tu propia cuenta'
                          : 'Eliminar cuenta autorizada'
                      }
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}