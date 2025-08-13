// Professor.tsx
import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScheduleCalendar } from "@/components/calendar/ScheduleCalendar";
import {
  Aluno,
  Evento,
  Ocorrencia,
  Turma,
  alunosMock,
  eventosMock,
  ocorrenciasMock,
  turmasMock,
} from "@/data/mock";
import { toast } from "sonner";

// Util local para chave yyyy-mm-dd
function dateKeyLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const key = {
  turmas: "turmas",
  alunos: "alunos",
  eventos: "eventos",
  ocorrencias: "ocorrencias",
  profName: "profName",
};

export default function Professor() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);

  const [profName, setProfName] = useState<string>(
    localStorage.getItem(key.profName) || "Prof. Anônimo"
  );

  useEffect(() => {
    setTurmas(JSON.parse(localStorage.getItem(key.turmas) || "null") || turmasMock);
    setAlunos(JSON.parse(localStorage.getItem(key.alunos) || "null") || alunosMock);
    setEventos(JSON.parse(localStorage.getItem(key.eventos) || "null") || eventosMock);
    setOcorrencias(JSON.parse(localStorage.getItem(key.ocorrencias) || "null") || ocorrenciasMock);
  }, []);

  useEffect(() => localStorage.setItem(key.profName, profName), [profName]);
  useEffect(() => localStorage.setItem(key.ocorrencias, JSON.stringify(ocorrencias)), [ocorrencias]);
  useEffect(() => localStorage.setItem(key.alunos, JSON.stringify(alunos)), [alunos]);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const eventosByDate = useMemo(
    () =>
      eventos.reduce<Record<string, Evento[]>>((acc, e) => {
        (acc[e.date] ||= []).push(e);
        return acc;
      }, {}),
    [eventos]
  );

  const [filtroTurma, setFiltroTurma] = useState<string>("");
  const [filtroAluno, setFiltroAluno] = useState<string>("");
  const alunosFiltrados = useMemo(
    () => alunos.filter((a) => !filtroTurma || a.turmaId === filtroTurma),
    [alunos, filtroTurma]
  );

  const [motivo, setMotivo] = useState("");

  const registrarOcorrencia = () => {
    if (!filtroTurma || !filtroAluno || !motivo) {
      toast.error("Selecione turma, aluno e escreva o motivo");
      return;
    }
    const nova: Ocorrencia = {
      id: crypto.randomUUID(),
      alunoId: filtroAluno,
      turmaId: filtroTurma,
      professor: profName,
      date: new Date().toISOString(),
      motivo,
    };
    setOcorrencias((prev) => [nova, ...prev]);
    setAlunos((prev) =>
      prev.map((a) =>
        a.id === filtroAluno ? { ...a, notifications: a.notifications + 1 } : a
      )
    );
    setMotivo("");

    const aluno = alunos.find((a) => a.id === filtroAluno);
    const novoTotal = (aluno?.notifications || 0) + 1;
    if (novoTotal >= 3) {
      toast.warning("Aluno atingiu 3 notificações: suspensão automática");
    } else {
      toast.success("Ocorrência registrada");
    }
  };

  const ocorrenciasFiltradas = useMemo(
    () =>
      ocorrencias.filter(
        (o) =>
          (!filtroTurma || o.turmaId === filtroTurma) &&
          (!filtroAluno || o.alunoId === filtroAluno)
      ),
    [ocorrencias, filtroTurma, filtroAluno]
  );

  return (
    <main className="container mx-auto py-6 space-y-6">
      <Helmet>
        <title>Professor | Agenda Do Professor</title>
        <meta
          name="description"
          content="Calendário e registro de ocorrências pelos professores."
        />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="relative">
        <div className="hero-blob -top-28 -left-10" />
      </div>

      {/* Responsivo: uma coluna no mobile, duas no md+ */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Calendário de Eventos</CardTitle>
          </CardHeader>
          {/* Remove padding lateral extra para o calendário poder usar 100% */}
          <CardContent className="p-3 sm:p-4">
            <ScheduleCalendar
              selected={selectedDate}
              onSelect={setSelectedDate}
              eventsByDate={eventosByDate}
            />

            <div className="mt-4 space-y-2">
              <div className="text-sm text-muted-foreground">
                {selectedDate
                  ? selectedDate.toLocaleDateString("pt-BR")
                  : "Selecione um dia"}
              </div>
              <div className="space-y-2">
                {selectedDate && eventosByDate[dateKeyLocal(selectedDate)] ? (
                  eventosByDate[dateKeyLocal(selectedDate)].map((e) => (
                    <div key={e.id} className="rounded-md border p-2">
                      <div className="font-medium">{e.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {e.description}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Sem eventos para este dia.
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registrar Ocorrência</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Select
                value={filtroTurma}
                onValueChange={(v) => {
                  setFiltroTurma(v);
                  setFiltroAluno("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Turma" />
                </SelectTrigger>
                <SelectContent>
                  {turmas.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filtroAluno}
                onValueChange={setFiltroAluno}
                disabled={!filtroTurma}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aluno" />
                </SelectTrigger>
                <SelectContent>
                  {alunosFiltrados.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} ({a.notifications})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input
                placeholder="Nome do professor"
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
              />
              <Input value={new Date().toLocaleString("pt-BR")} disabled />
            </div>

            <Textarea
              placeholder="Descreva o motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />

            <Button variant="hero" onClick={registrarOcorrencia}>
              Salvar Ocorrência
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ocorrências Registradas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-3">
            <Select
              value={filtroTurma || "all"}
              onValueChange={(v) => {
                setFiltroTurma(v === "all" ? "" : v);
                setFiltroAluno("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por turma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {turmas.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filtroAluno}
              onValueChange={setFiltroAluno}
              disabled={!filtroTurma}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por aluno" />
              </SelectTrigger>
              <SelectContent>
                {alunosFiltrados.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Pesquisar por nome"
              onChange={(e) => {
                const term = e.target.value.toLowerCase();
                const found = alunos.find((a) =>
                  a.name.toLowerCase().includes(term)
                );
                setFiltroTurma(found?.turmaId || "");
                setFiltroAluno(found?.id || "");
              }}
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Aluno</TableHead>
                <TableHead>Turma</TableHead>
                <TableHead>Professor</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ocorrenciasFiltradas.map((o) => {
                const aluno = alunos.find((a) => a.id === o.alunoId);
                const turma = turmas.find((t) => t.id === o.turmaId);
                return (
                  <TableRow key={o.id}>
                    <TableCell>
                      {new Date(o.date).toLocaleString("pt-BR")}
                    </TableCell>
                    <TableCell>
                      {aluno?.name}{" "}
                      <span
                        className={
                          (aluno?.notifications || 0) >= 3
                            ? "text-destructive"
                            : "text-muted-foreground"
                        }
                      >
                        ({aluno?.notifications || 0})
                      </span>
                    </TableCell>
                    <TableCell>{turma?.nome}</TableCell>
                    <TableCell>{o.professor}</TableCell>
                    <TableCell className="max-w-[360px] truncate">
                      {o.motivo}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="mt-6 text-xs text-muted-foreground">
        Quando integrado ao Supabase, todos os dados serão salvos e compartilhados entre usuários.
      </p>
    </main>
  );
}
