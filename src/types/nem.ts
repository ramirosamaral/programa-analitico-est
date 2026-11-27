export interface Perfil {
  id: string;
  auth_user_id: string | null;
  nombre_completo: string;
  correo: string;
  rol: 'docente' | 'coordinador' | 'directivo';
  disciplina_principal: string | null;
}

export interface SemanaEscolar {
  id: number;
  codigo: string;
  mes_pestana: string;
  rango_fechas: string;
  actividad_comunitaria: string;
}

export interface Grupo {
  id: number;
  nombre: string;
  grado: number;
  seccion: string;
  enfasis_tecnologico: string | null;
}

export interface CatalogoNem {
  id: number;
  campo_formativo: string;
  disciplina: string;
  grado: number;
  contenido_sintetico: string;
  pda_sintetico: string;
}

export interface PlaneacionDetalle {
  id: string;
  docente_id: string;
  semana_id: number;
  campo_formativo: string;
  disciplina: string;
  catalogo_id: number | null;
  contenido_texto: string;
  pda_sintetico_texto: string | null;
  pda_contextualizado: string;
  ejes_articuladores: string[];
  orientaciones_pedagogicas: string;
  productos: string;
  evaluacion_continua: string;
  estado: 'borrador' | 'publicado';
  actualizado_en: string;
  perfiles?: { nombre_completo: string };
  planeacion_grupos?: { grupo_id: number; grupos: Grupo }[];
}

export interface FilaExportacionExcel {
  mes_pestana: string;
  Semana: string;
  fecha: string;
  'Actividades de la comunidad educativa': string;
  'Campo formativo': string;
  Disciplina: string;
  Grupos: string;
  Contenido: string;
  'PDA - sintético': string | null;
  'PDA Contextualizado': string;
  'Ejes Articuladores': string;
  'Orientaciones Pedagógicas': string;
  'Producto(s)': string;
  'Evaluacion Continua': string;
}

export const CAMPOS_FORMATIVOS = [
  'Lenguajes',
  'Saberes y Pensamiento Científico',
  'Ética, Naturaleza y Sociedades',
  'De lo Humano y lo Comunitario',
] as const;

export const DISCIPLINAS_SECUNDARIA = [
  'Español',
  'Inglés',
  'Artes',
  'Matemáticas',
  'Biología',
  'Física',
  'Quimica',
  'Geografía',
  'Historia',
  'Formacion Cívica y Ética',
  'Tecnología',
  'Educación Socioemocional - Tutoría',
  'Educación Física',
] as const;

export const EJES_NEM = [
  'Inclusión',
  'Pensamiento crítico',
  'Interculturalidad crítica',
  'Igualdad de género',
  'Vida saludable',
  'Apropiación de las culturas a través de la lectura y la escritura',
  'Artes y experiencias estéticas',
] as const;