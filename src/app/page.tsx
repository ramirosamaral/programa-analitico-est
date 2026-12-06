'use client';

import React, { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import ExcelJS from 'exceljs';
import {
  CAMPOS_FORMATIVOS,
  CatalogoNem,
  DISCIPLINAS_SECUNDARIA,
  EJES_NEM,
  FilaExportacionExcel,
  Grupo,
  Perfil,
  PlaneacionDetalle,
  SemanaEscolar,
} from '@/types/nem';
import TableroCTE from '@/components/TableroCTE';
import AdminCoordinacion from '@/components/AdminCoordinacion';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  KeyRound,
  Layers,
  LogOut,
  PenTool,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';

const DISCIPLINAS_POR_CAMPO: Record<string, string[]> = {
  'Lenguajes': ['Español', 'Inglés', 'Artes'],
  'Saberes y Pensamiento Científico': ['Matemáticas', 'Biología', 'Física', 'Química'],
  'Ética, Naturaleza y Sociedades': ['Geografía', 'Historia', 'Formación Cívica y Ética'],
  'De lo Humano y lo Comunitario': [
    'Tecnología',
    'Tutoría / Educación Socioemocional',
    'Educación Física',
  ],
};

function obtenerCampoDeDisciplina(nombreDisciplina: string): string | undefined {
  const normalizada = nombreDisciplina.trim().toLowerCase().replace('quimica', 'química');
  return Object.keys(DISCIPLINAS_POR_CAMPO).find((campo) =>
    DISCIPLINAS_POR_CAMPO[campo].some((d) => d.toLowerCase() === normalizada)
  );
}
const DISCIPLINAS_POR_CAMPO: Record<string, string[]> = {
  'Lenguajes': ['Español', 'Inglés', 'Artes'],
  'Saberes y Pensamiento Científico': ['Matemáticas', 'Biología', 'Física', 'Química'],
  'Ética, Naturaleza y Sociedades': ['Geografía', 'Historia', 'Formación Cívica y Ética'],
  'De lo Humano y lo Comunitario': [
    'Tecnología',
    'Tutoría / Educación Socioemocional',
    'Educación Física',
  ],
};

export default function ProgramaAnaliticoApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [pestanaActiva, setPestanaActiva] = useState<'captura' | 'cte' | 'admin'>('captura');

  const [semanas, setSemanas] = useState<SemanaEscolar[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [catalogo, setCatalogo] = useState<CatalogoNem[]>([]);
  const [perfilesList, setPerfilesList] = useState<Perfil[]>([]);
  const [planeacionesSemana, setPlaneacionesSemana] = useState<PlaneacionDetalle[]>([]);

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [semanaId, setSemanaId] = useState<number>(0);
  const [campoFormativo, setCampoFormativo] = useState<string>('De lo Humano y lo Comunitario');
  const [disciplina, setDisciplina] = useState<string>('Tecnología');
  const [gradoSeleccionado, setGradoSeleccionado] = useState<number>(1);
  const [modoLibre, setModoLibre] = useState(false);
  const [catalogoId, setCatalogoId] = useState<number | ''>('');
  const [contenidoTexto, setContenidoTexto] = useState('');
  const [pdaSinteticoTexto, setPdaSinteticoTexto] = useState('');
  const [pdaContextualizado, setPdaContextualizado] = useState('');
  const [ejesSeleccionados, setEjesSeleccionados] = useState<string[]>([]);
  const [orientaciones, setOrientaciones] = useState('');
  const [productos, setProductos] = useState('');
  const [evaluacion, setEvaluacion] = useState('');
  const [gruposSeleccionados, setGruposSeleccionados] = useState<number[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [notificacion, setNotificacion] = useState('');
  const [modalClaveAbierto, setModalClaveAbierto] = useState(false);
  const [nuevaClave, setNuevaClave] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const [errorClave, setErrorClave] = useState('');

//////////////////////////////////////////////////////////////////////////////////
// Estados para gestión de semanas_escolares
const [editandoSemanaId, setEditandoSemanaId] = useState<number | null>(null);
const [codigoSem, setCodigoSem] = useState<string>('');
const [mesPestanaSem, setMesPestanaSem] = useState<string>('');
const [rangoFechasSem, setRangoFechasSem] = useState<string>('');
const [actividadComunitariaSem, setActividadComunitariaSem] = useState<string>('');
const [guardandoSemana, setGuardandoSemana] = useState<boolean>(false);

function cargarSemanaEnFormulario(sem: any) {
  setEditandoSemanaId(sem.id);
  setCodigoSem(sem.codigo ?? '');
  setMesPestanaSem(sem.mes_pestana ?? '');
  setRangoFechasSem(sem.rango_fechas ?? '');
  setActividadComunitariaSem(sem.actividad_comunitaria ?? '');
}

function limpiarFormSemana() {
  setEditandoSemanaId(null);
  setCodigoSem('');
  setMesPestanaSem('');
  setRangoFechasSem('');
  setActividadComunitariaSem('');
}

async function guardarSemana(e: React.FormEvent) {
  e.preventDefault();
  if (!codigoSem.trim() || !rangoFechasSem.trim()) {
    alert('El código y el rango de fechas son obligatorios.');
    return;
  }

  setGuardandoSemana(true);

  const payload = {
    codigo: codigoSem.trim(),
    mes_pestana: mesPestanaSem.trim(),
    rango_fechas: rangoFechasSem.trim(),
    actividad_comunitaria: actividadComunitariaSem.trim() || null,
  };

  if (editandoSemanaId) {
    const { error } = await supabase
      .from('semanas_escolares')
      .update(payload)
      .eq('id', editandoSemanaId);

    if (error) {
      alert(`Error al actualizar semana: ${error.message}`);
      setGuardandoSemana(false);
      return;
    }
    mostrarAviso('Semana escolar actualizada correctamente.');
  } else {
    const { error } = await supabase
      .from('semanas_escolares')
      .insert(payload);

    if (error) {
      alert(`Error al agregar semana: ${error.message}`);
      setGuardandoSemana(false);
      return;
    }
    mostrarAviso('Nueva semana agregada al calendario.');
  }

  setGuardandoSemana(false);
  limpiarFormSemana();

  if (session?.user) {
    await cargarCatalogos(session.user.id, session.user.email || '');
  }

  // Refrescar lista de semanas en toda la aplicación
  const { data } = await supabase
    .from('semanas_escolares')
    .select('*')
    .order('id', { ascending: true });
  if (data) setSemanas(data);
}
////////////////////////////////////////////////////////////////////////////////////
  /*
// Estados para gestión de semanas escolares
const [editandoSemanaId, setEditandoSemanaId] = useState<number | null>(null);
const [numSemana, setNumSemana] = useState<string>('');
const [descSemana, setDescSemana] = useState<string>('');
const [fechaInicioSem, setFechaInicioSem] = useState<string>('');
const [fechaFinSem, setFechaFinSem] = useState<string>('');
const [guardandoSemana, setGuardandoSemana] = useState<boolean>(false);

function cargarSemanaEnFormulario(sem: any) {
  setEditandoSemanaId(sem.id);
  setNumSemana(String(sem.numero_semana ?? sem.numero ?? ''));
  setDescSemana(sem.descripcion ?? sem.nombre ?? sem.etiqueta ?? '');
  setFechaInicioSem(sem.fecha_inicio ?? '');
  setFechaFinSem(sem.fecha_fin ?? '');
}

function limpiarFormSemana() {
  setEditandoSemanaId(null);
  setNumSemana('');
  setDescSemana('');
  setFechaInicioSem('');
  setFechaFinSem('');
}

async function guardarSemana(e: React.FormEvent) {
  e.preventDefault();
  if (!descSemana.trim()) {
    alert('Escribe una descripción o etiqueta para la semana.');
    return;
  }

  setGuardandoSemana(true);
  
  // ⚠️ Ajusta estas llaves si la consulta del Paso 1 muestra nombres distintos (ej. 'nombre' en lugar de 'descripcion')
  const payload = {
    numero_semana: numSemana ? Number(numSemana) : null,
    descripcion: descSemana.trim(),
    fecha_inicio: fechaInicioSem || null,
    fecha_fin: fechaFinSem || null,
  };

  if (editandoSemanaId) {
    const { error } = await supabase
      .from('semanas_escolares')
      .update(payload)
      .eq('id', editandoSemanaId);

    if (error) {
      alert(`Error al actualizar semana: ${error.message}`);
      setGuardandoSemana(false);
      return;
    }
    mostrarAviso('Semana escolar actualizada correctamente.');
  } else {
    const { error } = await supabase
      .from('semanas_escolares')
      .insert(payload);

    if (error) {
      alert(`Error al crear semana: ${error.message}`);
      setGuardandoSemana(false);
      return;
    }
    mostrarAviso('Nueva semana agregada al calendario.');
  }

  setGuardandoSemana(false);
  limpiarFormSemana();

  // Sincronizar el estado global de semanas en la app
  const { data } = await supabase
    .from('semanas_escolares')
    .select('*')
    .order('id', { ascending: true });
  if (data) setSemanas(data);
}



////////////////////////////////////////////////////////////////////////////////////
*/
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        cargarCatalogos(session.user.id, session.user.email || '');
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        cargarCatalogos(session.user.id, session.user.email || '');
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (semanaId) {
      cargarPlaneacionesPorSemana(semanaId);
    }
  }, [semanaId]);
  async function cargarCatalogos(userId: string, correo: string) {
    // 1. Buscar perfil directamente por UUID de sesión (sin .or() ni .maybeSingle())
    let { data: listaPerf, error: errPerf } = await supabase
      .from('perfiles')
      .select('*')
      .eq('auth_user_id', userId)
      .limit(1);

    // Respaldo por correo si es el primer inicio de sesión del docente
    if ((!listaPerf || listaPerf.length === 0) && correo) {
      const resCorreo = await supabase
        .from('perfiles')
        .select('*')
        .ilike('correo', correo.trim())
        .limit(1);
      listaPerf = resCorreo.data;
      errPerf = resCorreo.error;
    }

    if (errPerf) {
      alert(`Error de permisos leyendo perfil: ${errPerf.message}`);
    }

    const perf = listaPerf && listaPerf.length > 0 ? listaPerf[0] : null;
    if (perf) {
      setPerfil(perf);
      if (perf.disciplina_principal) 
        {
          setDisciplina(perf.disciplina_principal);
          const campoDetectado = obtenerCampoDeDisciplina(perf.disciplina_principal);
        if (campoDetectado) setCampoFormativo(campoDetectado);
        }
    }

    // 2. Cargar catálogos escolares
    const [{ data: sem }, { data: grp }, { data: cat }, { data: allPerf }] = await Promise.all([
      supabase.from('semanas_escolares').select('*').order('codigo'),
      supabase.from('grupos').select('*').order('nombre'),
      supabase.from('catalogo_nem').select('*').order('disciplina'),
      supabase.from('perfiles').select('*').order('nombre_completo'),
    ]);

    if (sem && sem.length > 0) {
      setSemanas(sem);
      setSemanaId((prev) => prev || sem[sem.length - 1].id);
    }
    if (grp) setGrupos(grp);
    if (cat) setCatalogo(cat);
    if (allPerf) setPerfilesList(allPerf);
  }

   /*async function cargarCatalogos(userId: string, correo: string) {
    const [{ data: perf }, { data: sem }, { data: grp }, { data: cat }, { data: allPerf }] =
      await Promise.all([
        supabase
          .from('perfiles')
          .select('*')
          .or(`auth_user_id.eq.${userId},correo.ilike.${correo.trim()}`)
          .maybeSingle(),
        supabase.from('semanas_escolares').select('*').order('codigo'),
        supabase.from('grupos').select('*').order('nombre'),
        supabase.from('catalogo_nem').select('*').order('disciplina'),
        supabase.from('perfiles').select('*').order('nombre_completo'),
      ]);

    if (perf) {
      setPerfil(perf);
      if (perf.disciplina_principal) setDisciplina(perf.disciplina_principal);
    }
    if (sem && sem.length > 0) {
      setSemanas(sem);
      setSemanaId((prev) => prev || sem[sem.length - 1].id);
    }
    if (grp) setGrupos(grp);
    if (cat) setCatalogo(cat);
    if (allPerf) setPerfilesList(allPerf);
  }  */

  async function cargarPlaneacionesPorSemana(idSemana: number) {
    const { data } = await supabase
      .from('planeaciones')
      .select(`
        *,
        perfiles ( nombre_completo ),
        planeacion_grupos (
          grupo_id,
          grupos ( id, nombre, grado, seccion, enfasis_tecnologico )
        )
      `)
      .eq('semana_id', idSemana)
      .order('disciplina');

    if (data) setPlaneacionesSemana(data as PlaneacionDetalle[]);
  }

  async function iniciarConPassword(e: React.FormEvent) {
    e.preventDefault();
    setAuthMsg('Verificando credenciales...');
    const { error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passwordInput,
    });
    if (error) {
      setAuthMsg(`Error de acceso: ${error.message}`);
    } else {
      setAuthMsg('');
    }
  }

  async function enviarMagicLink() {
    if (!emailInput.trim()) {
      setAuthMsg('Escribe primero tu correo electrónico.');
      return;
    }
    setAuthMsg('Enviando enlace de acceso...');
    const { error } = await supabase.auth.signInWithOtp({
      email: emailInput.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    setAuthMsg(
      error
        ? `Error: ${error.message}`
        : '¡Enlace enviado! Revisa tu correo y haz clic para entrar.'
    );
  }

  function seleccionarContenidoCatalogo(idStr: string) {
    setCampoFormativo(nuevoCampo);
    const disponibles = DISCIPLINAS_POR_CAMPO[nuevoCampo] || [];
    if (!disponibles.includes(disciplina)) {
      setDisciplina(disponibles[0] || '');
      setCatalogoId('');
    }
  
    const id = Number(idStr);
    setCatalogoId(id || '');
    const item = catalogo.find((c) => c.id === id);
    if (item) {
      setContenidoTexto(item.contenido_sintetico);
      setPdaSinteticoTexto(item.pda_sintetico);
    }
  }

  function limpiarFormulario() {
    setEditandoId(null);
    setCatalogoId('');
    setContenidoTexto('');
    setPdaSinteticoTexto('');
    setPdaContextualizado('');
    setEjesSeleccionados([]);
    setOrientaciones('');
    setProductos('');
    setEvaluacion('');
    setGruposSeleccionados([]);
  }

  function cargarParaEditar(plan: PlaneacionDetalle, esClonacion = false) {
    setEditandoId(esClonacion ? null : plan.id);
    setCampoFormativo(plan.campo_formativo);
    setDisciplina(plan.disciplina);
    const grps = plan.planeacion_grupos?.map((pg) => pg.grupos) || [];
    if (grps.length > 0) setGradoSeleccionado(grps[0].grado);
    setGruposSeleccionados(grps.map((g) => g.id));
    setModoLibre(!plan.pda_sintetico_texto);
    setCatalogoId(plan.catalogo_id || '');
    setContenidoTexto(plan.contenido_texto);
    setPdaSinteticoTexto(plan.pda_sintetico_texto || '');
    setPdaContextualizado(plan.pda_contextualizado);
    setEjesSeleccionados(plan.ejes_articuladores || []);
    setOrientaciones(plan.orientaciones_pedagogicas);
    setProductos(plan.productos);
    setEvaluacion(plan.evaluacion_continua);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (esClonacion) {
      mostrarAviso('Planeación copiada al formulario. Elige la nueva semana destino y guarda.');
    }
  }

  function mostrarAviso(msg: string) {
    setNotificacion(msg);
    setTimeout(() => setNotificacion(''), 5000);
  }
  async function actualizarPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorClave('');

    if (nuevaClave.length < 6) {
      setErrorClave('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (nuevaClave !== confirmarClave) {
      setErrorClave('Las contraseñas no coinciden.');
      return;
    }

    setCambiandoClave(true);
    const { error } = await supabase.auth.updateUser({ password: nuevaClave });
    setCambiandoClave(false);

    if (error) {
      setErrorClave(`No se pudo actualizar: ${error.message}`);
    } else {
      setNuevaClave('');
      setConfirmarClave('');
      setModalClaveAbierto(false);
      mostrarAviso('Tu contraseña ha sido actualizada correctamente.');
    }
  }

  async function guardarPlaneacion(e: React.FormEvent) {
    e.preventDefault();
    /*if (!perfil || !semanaId || gruposSeleccionados.length === 0) {
      alert('Selecciona una semana y al menos un grupo.');
      return;
    }*/
   if (!perfil) {
      alert('No se cargó tu perfil docente. Verifica que tu correo esté registrado y vinculado en Administración.');
      return;
    }
    if (!semanaId) {
      alert('Falta seleccionar una semana en el menú superior.');
      return;
    }
    if (gruposSeleccionados.length === 0) {
      alert('Marca al menos un grupo antes de publicar.');
      return;
    }

    setGuardando(true);
    const payload = {
      docente_id: perfil.id,
      semana_id: Number(semanaId),
      campo_formativo: campoFormativo,
      disciplina,
      catalogo_id: modoLibre || !catalogoId ? null : Number(catalogoId),
      contenido_texto: contenidoTexto.trim(),
      pda_sintetico_texto: modoLibre ? null : pdaSinteticoTexto.trim() || null,
      pda_contextualizado: pdaContextualizado.trim(),
      ejes_articuladores: ejesSeleccionados,
      orientaciones_pedagogicas: orientaciones.trim(),
      productos: productos.trim(),
      evaluacion_continua: evaluacion.trim(),
      estado: 'publicado' as const,
      actualizado_en: new Date().toISOString(),
    };

    let targetPlanId = editandoId;

    if (editandoId) {
      const { error } = await supabase.from('planeaciones').update(payload).eq('id', editandoId);
      if (error) {
        alert(`Error al actualizar: ${error.message}`);
        setGuardando(false);
        return;
      }
      await supabase.from('planeacion_grupos').delete().eq('planeacion_id', editandoId);
    } else {
      const { data, error } = await supabase
        .from('planeaciones')
        .insert(payload)
        .select('id')
        .single();
      if (error || !data) {
        alert(`Error al publicar: ${error?.message}`);
        setGuardando(false);
        return;
      }
      targetPlanId = data.id;
    }

    const vinculos = gruposSeleccionados.map((gId) => ({
      planeacion_id: targetPlanId!,
      grupo_id: gId,
    }));

    const { error: errGrp } = await supabase.from('planeacion_grupos').insert(vinculos);
    setGuardando(false);

    if (errGrp) {
      alert(`Error al vincular grupos: ${errGrp.message}`);
    } else {
      mostrarAviso(
        editandoId
          ? 'Planeación actualizada correctamente.'
          : `Planeación publicada para ${gruposSeleccionados.length} grupo(s).`
      );
      limpiarFormulario();
      await cargarPlaneacionesPorSemana(semanaId);
    }
  }

  async function eliminarPlaneacion(id: string) {
    if (!confirm('¿Eliminar definitivamente esta planeación semanal?')) return;
    const { error } = await supabase.from('planeaciones').delete().eq('id', id);
    if (!error) {
      mostrarAviso('Planeación eliminada.');
      await cargarPlaneacionesPorSemana(semanaId);
    }
  }

  async function exportarExcelOficial() {
    if (!esCoordinador) return;
    const { data, error } = await supabase
      .from('vista_exportacion_excel')
      .select('*')
      .range(0, 4999);

    if (error || !data) {
      alert('No se pudieron obtener los registros de Supabase.');
      return;
    }

    const registros = data as FilaExportacionExcel[];
    const workbook = new ExcelJS.Workbook();
    const meses = Array.from(new Set(registros.map((r) => r.mes_pestana)));

    meses.forEach((mes) => {
      const sheet = workbook.addWorksheet(mes);
      const filasMes = registros.filter((r) => r.mes_pestana === mes);

      sheet.columns = [
        { header: 'Semana', key: 'Semana', width: 10 },
        { header: 'fecha', key: 'fecha', width: 22 },
        { header: 'Actividades de la comunidad educativa', key: 'Actividades de la comunidad educativa', width: 35 },
        { header: 'Campo formativo', key: 'Campo formativo', width: 26 },
        { header: 'Disciplina', key: 'Disciplina', width: 20 },
        { header: 'Grupos', key: 'Grupos', width: 15 },
        { header: 'Contenido', key: 'Contenido', width: 38 },
        { header: 'PDA - sintético', key: 'PDA - sintético', width: 42 },
        { header: 'PDA Contextualizado', key: 'PDA Contextualizado', width: 42 },
        { header: 'Ejes Articuladores', key: 'Ejes Articuladores', width: 28 },
        { header: 'Orientaciones Pedagógicas', key: 'Orientaciones Pedagógicas', width: 42 },
        { header: 'Producto(s)', key: 'Producto(s)', width: 32 },
        { header: 'Evaluacion Continua', key: 'Evaluacion Continua', width: 30 },
      ];

      sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      sheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

      filasMes.forEach((fila) => {
        const row = sheet.addRow(fila);
        row.alignment = { vertical: 'top', wrapText: true };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Programa_Analitico_NEM_${new Date().toISOString().slice(0, 10)}.xlsx`;
    a.click();
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 text-emerald-400 mb-4">
            <BookOpen className="w-8 h-8" />
            <span className="font-bold tracking-wide uppercase text-sm">NEM • Fase 6</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">Programa Analítico Digital</h1>
          <p className="text-slate-400 text-sm mb-6">
            Ingresa con tu correo registrado y contraseña para acceder a tu planeación semanal.
          </p>
          <form onSubmit={iniciarConPassword} className="space-y-4">
            <input
              type="email"
              required
              placeholder="tu_correo@gmail.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 outline-none"
            />
            <input
              type="password"
              required
              placeholder="Contraseña"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 outline-none"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold transition"
            >
              Entrar al sistema
            </button>
            <button
              type="button"
              onClick={enviarMagicLink}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition"
            >
              O enviar enlace mágico a mi correo
            </button>
          </form>
          {authMsg && (
            <p className="mt-4 text-sm text-emerald-300 bg-emerald-950/60 p-3 rounded-lg">{authMsg}</p>
          )}
        </div>
      </main>
    );
  }

  /*const esCoordinador = perfil?.rol === 'coordinador'|| perfil?.rol === 'directivo';*/
  const esCoordinador = ['coordinador', 'directivo'].includes(
  String(perfil?.rol || '').trim().toLowerCase()
);
  const semanaActual = semanas.find((s) => s.id === Number(semanaId));
  const catalogoFiltrado = catalogo.filter(
    (c) => c.disciplina === disciplina && c.grado === gradoSeleccionado  
  
  )
  const disciplinasFiltradas =
    DISCIPLINAS_POR_CAMPO[campoFormativo] || Array.from(DISCIPLINAS_SECUNDARIA)
  ;
  const gruposFiltrados = grupos.filter((g) => g.grado === gradoSeleccionado);
  const misPlaneaciones = planeacionesSemana.filter(
    (p) => p.docente_id === perfil?.id || (esCoordinador && p.disciplina === disciplina)
  );
  const disciplinasFiltradas = DISCIPLINAS_POR_CAMPO[campoFormativo] || [];






  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white px-6 py-4 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-bold text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              Programa Analítico Digital — Secundaria Técnica
            </h1>
            <p className="text-xs text-slate-300">
              {perfil?.nombre_completo || session.user.email} •{' '}
              <span className="uppercase font-bold text-emerald-400">{perfil?.rol || 'Docente'}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {esCoordinador && (
            <button
              onClick={exportarExcelOficial}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-xl text-xs font-bold transition shadow"
            >
              <Download className="w-4 h-4" /> Exportar Excel Oficial
            </button>
            )}
            <button
              type="button"
              onClick={() => {
                setErrorClave('');
                setNuevaClave('');
                setConfirmarClave('');
                setModalClaveAbierto(true);
              }}
              title="Cambiar contraseña de acceso"
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium border border-slate-700 transition"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Cambiar clave
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl text-xs font-medium"
            >
              <LogOut className="w-4 h-4" /> Salir
            </button>
          </div>
        </div>

        <nav className="max-w-6xl mx-auto flex gap-2 mt-4 pt-3 border-t border-slate-800">
          <button
            onClick={() => setPestanaActiva('captura')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              pestanaActiva === 'captura'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <PenTool className="w-4 h-4" /> 1. Mi Planeación Semanal
          </button>

          <button
            onClick={() => setPestanaActiva('cte')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
              pestanaActiva === 'cte'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" /> 2. Seguimiento y Articulación (CTE)
          </button>

          {esCoordinador && (
            <button
              onClick={() => setPestanaActiva('admin')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                pestanaActiva === 'admin'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
                  


              }`}
            >
              <Settings className="w-4 h-4" /> 3. Administración (Coordinación)
            </button>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {notificacion && (
          <div className="bg-emerald-100 border border-emerald-400 text-emerald-950 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> {notificacion}
          </div>
        )}

        {pestanaActiva === 'cte' && (
          <TableroCTE
            semanas={semanas}
            semanaSeleccionadaId={semanaId}
            onCambiarSemana={(id) => setSemanaId(id)}
            planeaciones={planeacionesSemana}
          />
        )}

       {pestanaActiva === 'admin' && esCoordinador && (
          <>
            <AdminCoordinacion
              semanas={semanas}
              perfiles={perfilesList}
              perfilActualId={perfil?.id}
              onRecargarDatos={() =>
                cargarCatalogos(session.user.id, session.user.email || '')
              }
            />

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-lg font-bold text-slate-800">
                  Gestión de Semanas Escolares y Actividad Comunitaria
                </h3>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900">
                  {semanas.length} semanas registradas
                </span>
              </div>

              <form
                onSubmit={guardarSemana}
                className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200"
              >
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Código
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. S15"
                    value={codigoSem}
                    onChange={(e) => setCodigoSem(e.target.value)}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Mes / Pestaña
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Diciembre"
                    value={mesPestanaSem}
                    onChange={(e) => setMesPestanaSem(e.target.value)}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Rango de Fechas
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 07 al 11 de diciembre de 2026"
                    value={rangoFechasSem}
                    onChange={(e) => setRangoFechasSem(e.target.value)}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-800"
                    required
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Actividad Comunitaria / Proyecto de Plantel (NEM)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Campaña escolar de cultura digital y prevención..."
                    value={actividadComunitariaSem}
                    onChange={(e) => setActividadComunitariaSem(e.target.value)}
                    className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>

                <div className="md:col-span-4 flex gap-2 justify-end pt-1">
                  {editandoSemanaId && (
                    <button
                      type="button"
                      onClick={limpiarFormSemana}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                    >
                      Cancelar edición
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={guardandoSemana}
                    className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 transition"
                  >
                    {guardandoSemana
                      ? 'Guardando...'
                      : editandoSemanaId
                      ? 'Actualizar Semana'
                      : 'Agregar Nueva Semana'}
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 bg-slate-50 text-xs uppercase">
                      <th className="py-2.5 px-3">Código</th>
                      <th className="py-2.5 px-3">Mes / Pestaña</th>
                      <th className="py-2.5 px-3">Rango de Fechas</th>
                      <th className="py-2.5 px-3">Actividad Comunitaria</th>
                      <th className="py-2.5 px-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {semanas.map((sem) => (
                      <tr key={sem.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-slate-800">{sem.codigo}</td>
                        <td className="py-2.5 px-3 text-slate-700">{sem.mes_pestana}</td>
                        <td className="py-2.5 px-3 text-slate-700">{sem.rango_fechas}</td>
                        <td className="py-2.5 px-3 text-slate-600 max-w-md truncate">
                          {sem.actividad_comunitaria || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => cargarSemanaEnFormulario(sem)}
                            className="text-emerald-700 hover:underline font-bold text-xs"
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {pestanaActiva === 'captura' && (
          <>
          <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Campo Formativo
                  </label>
                  <select
                    value={campoFormativo}
                    onChange={(e) => {
                      const nuevoCampo = e.target.value;
                      setCampoFormativo(nuevoCampo);
                      const disponibles = DISCIPLINAS_POR_CAMPO[nuevoCampo] || [];
                      setDisciplina(disponibles[0] || '');
                      setCatalogoId('');
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {Object.keys(DISCIPLINAS_POR_CAMPO).map((cf) => (
                      <option key={cf} value={cf}>
                        {cf}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Disciplina
                  </label>
                  <select
                    value={disciplina}
                    onChange={(e) => {
                      setDisciplina(e.target.value);
                      setCatalogoId('');
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {disciplinasFiltradas.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" /> Semana de trabajo
                  </label>
                  <select
                    value={semanaId}
                    onChange={(e) => setSemanaId(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 font-semibold text-sm"
                  >
                    {semanas.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.codigo} ({s.rango_fechas}) — {s.mes_pestana}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Campo Formativo
                  </label>
                  <select
                    value={campoFormativo}
                    onChange={(e) => setCampoFormativo(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {CAMPOS_FORMATIVOS.map((cf) => (
                      <option key={cf} value={cf}>
                        {cf}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Disciplina
                  </label>
                  <select
                    value={disciplina}
                    onChange={(e) => setDisciplina(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  >
                    {DISCIPLINAS_SECUNDARIA.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {semanaActual && (
                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl">
                  <p className="text-xs font-bold uppercase text-amber-800">
                    Actividades de la comunidad educativa (Detonante semanal):
                  </p>
                  <p className="text-sm text-amber-950 mt-1 whitespace-pre-line">
                    {semanaActual.actividad_comunitaria}
                  </p>
                </div>
              )}
            </section>

            <form
              onSubmit={guardarPlaneacion}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-slate-500">Grado:</span>
                  {[1, 2, 3].map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => {
                        setGradoSeleccionado(g);
                        setGruposSeleccionados([]);
                      }}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                        gradoSeleccionado === g
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {g}° Grado
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4">
                  {editandoId && (
                    <button
                      type="button"
                      onClick={limpiarFormulario}
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      Cancelar edición
                    </button>
                  )}
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={modoLibre}
                      onChange={(e) => setModoLibre(e.target.checked)}
                      className="rounded text-blue-600"
                    />
                    Modo Encuadre / Diagnóstico libre
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  <Users className="w-3.5 h-3.5 inline mr-1" /> Grupos donde aplicarás esta planeación:
                </label>
                <div className="flex flex-wrap gap-2">
                  {gruposFiltrados.map((g) => {
                    const activo = gruposSeleccionados.includes(g.id);
                    return (
                      <button
                        type="button"
                        key={g.id}
                        onClick={() =>
                          setGruposSeleccionados((prev) =>
                            prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          activo
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        {g.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!modoLibre && catalogoFiltrado.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Programa Sintético Fase 6 ({disciplina} {gradoSeleccionado}°)
                  </label>
                  <select
                    value={catalogoId}
                    onChange={(e) => seleccionarContenidoCatalogo(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-blue-50/50 text-sm"
                  >
                    <option value="">-- Elegir del catálogo o redactar abajo --</option>
                    {catalogoFiltrado.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.contenido_sintetico.slice(0, 100)}...
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Contenido</label>
                  <textarea
                    required
                    rows={3}
                    value={contenidoTexto}
                    onChange={(e) => setContenidoTexto(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">PDA - Sintético</label>
                  <textarea
                    rows={3}
                    disabled={modoLibre}
                    value={pdaSinteticoTexto}
                    onChange={(e) => setPdaSinteticoTexto(e.target.value)}
                    placeholder={modoLibre ? 'No aplica en semana de encuadre/diagnóstico' : ''}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  PDA Contextualizado (Codiseño)
                </label>
                <textarea
                  required
                  rows={3}
                  value={pdaContextualizado}
                  onChange={(e) => setPdaContextualizado(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1" /> Ejes Articuladores (NEM)
                </label>
                <div className="flex flex-wrap gap-2">
                  {EJES_NEM.map((eje) => {
                    const activo = ejesSeleccionados.includes(eje);
                    return (
                      <button
                        type="button"
                        key={eje}
                        onClick={() =>
                          setEjesSeleccionados((prev) =>
                            prev.includes(eje) ? prev.filter((x) => x !== eje) : [...prev, eje]
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          activo
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-700 border-slate-300'
                        }`}
                      >
                        {eje}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Orientaciones Pedagógicas
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={orientaciones}
                    onChange={(e) => setOrientaciones(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Producto(s)</label>
                  <textarea
                    required
                    rows={4}
                    value={productos}
                    onChange={(e) => setProductos(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Evaluación Continua
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={evaluacion}
                    onChange={(e) => setEvaluacion(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={guardando}
                  className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {guardando
                    ? 'Guardando...'
                    : editandoId
                    ? 'Actualizar Planeación'
                    : 'Publicar Planeación Semanal'}
                </button>
              </div>
            </form>

            {misPlaneaciones.length > 0 && (
              <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                  Registros publicados en la semana {semanaActual?.codigo} ({misPlaneaciones.length})
                </h3>
                <div className="space-y-3">
                  {misPlaneaciones.map((plan) => (
                    <div
                      key={plan.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-start justify-between gap-4 bg-slate-50/50"
                    >
                      <div className="space-y-1 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{plan.disciplina}</span>
                          {plan.planeacion_grupos?.map((pg) => (
                            <span
                              key={pg.grupo_id}
                              className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-100 text-emerald-900"
                            >
                              {pg.grupos.nombre}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-700">
                          <strong>Contenido:</strong> {plan.contenido_texto}
                        </p>
                        <p className="text-xs text-slate-600">
                          <strong>Producto:</strong> {plan.productos}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => cargarParaEditar(plan, true)}
                          title="Clonar a otra semana"
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200"
                        >
                          <Copy className="w-3.5 h-3.5" /> Clonar
                        </button>
                        {plan.docente_id === perfil?.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => cargarParaEditar(plan, false)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-100 text-blue-900 hover:bg-blue-200"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => eliminarPlaneacion(plan.id)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-100 text-rose-900 hover:bg-rose-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
      {modalClaveAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-500" /> Cambiar contraseña
              </h3>
              <button
                type="button"
                onClick={() => setModalClaveAbierto(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={actualizarPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Nueva contraseña (mín. 6 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={nuevaClave}
                  onChange={(e) => setNuevaClave(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Confirmar contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmarClave}
                  onChange={(e) => setConfirmarClave(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
                />
              </div>

              {errorClave && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-lg">
                  {errorClave}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalClaveAbierto(false)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={cambiandoClave}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-600 text-white disabled:opacity-50 transition"
                >
                  {cambiandoClave ? 'Guardando...' : 'Actualizar clave'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}