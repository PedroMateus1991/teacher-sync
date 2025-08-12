export type Turma = { id: string; nome: string };
export type Aluno = {
  id: string;
  rollno: string;
  name: string;
  turmaId: string;
  notifications: number;
};
export type Evento = {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  title: string;
  description?: string;
};
export type Ocorrencia = {
  id: string;
  alunoId: string;
  turmaId: string;
  professor: string;
  date: string; // ISO datetime
  motivo: string;
};

export const turmasMock: Turma[] = [
  { id: "t-1", nome: "6º A" },
  { id: "t-2", nome: "6º B" },
  { id: "t-3", nome: "7º A" },
];

export const alunosMock: Aluno[] = [
  { id: "a-1", rollno: "001", name: "Ana Souza", turmaId: "t-1", notifications: 1 },
  { id: "a-2", rollno: "002", name: "Bruno Lima", turmaId: "t-1", notifications: 2 },
  { id: "a-3", rollno: "003", name: "Carla Nunes", turmaId: "t-2", notifications: 0 },
  { id: "a-4", rollno: "004", name: "Diego Alves", turmaId: "t-3", notifications: 3 },
];

export const eventosMock: Evento[] = [
  {
    id: "e-1",
    date: new Date().toISOString().slice(0, 10),
    title: "Reunião Pedagógica",
    description: "Planejamento semanal com coordenação",
  },
  {
    id: "e-2",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    title: "Feira de Ciências",
    description: "Montagem de estandes no pátio",
  },
];

export const ocorrenciasMock: Ocorrencia[] = [
  {
    id: "o-1",
    alunoId: "a-2",
    turmaId: "t-1",
    professor: "Prof. João",
    date: new Date().toISOString(),
    motivo: "Conversas em excesso durante a aula",
  },
];

export const byId = <T extends { id: string }>(arr: T[]) =>
  Object.fromEntries(arr.map((i) => [i.id, i]));
