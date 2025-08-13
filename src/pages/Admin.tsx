import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExcelUploader, ParsedAluno } from "@/components/admin/ExcelUploader";
import { Aluno, Evento, Ocorrencia, Turma, alunosMock, eventosMock, ocorrenciasMock, turmasMock } from "@/data/mock";
import { Trash2, Download } from "lucide-react";

const key = {
  authed: "adminAuthed",
  password: "adminPassword",
  turmas: "turmas",
  alunos: "alunos",
  eventos: "eventos",
  ocorrencias: "ocorrencias",
};

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");

  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);

  // Solicitar senha sempre ao acessar Admin
  useEffect(() => {
    setAuthed(false);
  }, []);

  const handleLogin = () => {
    const stored = localStorage.getItem(key.password) || "123456";
    if (password === stored) {
      setAuthed(true);
      toast.success("Acesso liberado");
    } else {
      toast.error("Senha inválida");
    }
  };

  return (
    <>
      {!authed ? (
        <main className="container mx-auto max-w-xl py-10">
          <Helmet>
            <title>Admin | Teacher Sync</title>
            <meta name="description" content="Área administrativa para cadastros, eventos e relatórios." />
            <link rel="canonical" href={window.location.href} />
          </Helmet>
          <Card>
            <CardHeader>
              <CardTitle>Acesso da Administração</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button variant="hero" onClick={handleLogin}>Entrar</Button>
              
            </CardContent>
          </Card>
        </main>
      ) : (
        <AdminDashboard />
      )}
    </>
  );
}

function AdminDashboard() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);

  // Load from localStorage
  useEffect(() => {
    setTurmas(JSON.parse(localStorage.getItem(key.turmas) || "null") || turmasMock);
    setAlunos(JSON.parse(localStorage.getItem(key.alunos) || "null") || alunosMock);
    setEventos(JSON.parse(localStorage.getItem(key.eventos) || "null") || eventosMock);
    setOcorrencias(JSON.parse(localStorage.getItem(key.ocorrencias) || "null") || ocorrenciasMock);
  }, []);

  // Persist
  useEffect(() => {
    localStorage.setItem(key.turmas, JSON.stringify(turmas));
  }, [turmas]);
  useEffect(() => {
    localStorage.setItem(key.alunos, JSON.stringify(alunos));
  }, [alunos]);
  useEffect(() => {
    localStorage.setItem(key.eventos, JSON.stringify(eventos));
  }, [eventos]);
  useEffect(() => {
    localStorage.setItem(key.ocorrencias, JSON.stringify(ocorrencias));
  }, [ocorrencias]);

  // Admin dashboard state
  const [newEventDate, setNewEventDate] = useState<string>("");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");

  const [novaTurma, setNovaTurma] = useState("");
  const [novoAlunoNome, setNovoAlunoNome] = useState("");
  const [novoAlunoRoll, setNovoAlunoRoll] = useState("");
  const [novoAlunoTurma, setNovoAlunoTurma] = useState<string>("");

  // Edição/remoção de turma e aluno
  const [editingTurmaId, setEditingTurmaId] = useState<string | null>(null);
  const [editingTurmaNome, setEditingTurmaNome] = useState("");
  const salvarTurmaEditada = () => {
    if (!editingTurmaId) return;
    setTurmas((prev) => prev.map((t) => t.id === editingTurmaId ? { ...t, nome: editingTurmaNome.trim() || t.nome } : t));
    setEditingTurmaId(null);
    setEditingTurmaNome("");
    toast.success("Turma atualizada");
  };
  const apagarTurma = (id: string) => {
    setTurmas((prev) => prev.filter((t) => t.id !== id));
    setAlunos((prev) => prev.filter((a) => a.turmaId !== id));
    toast.success("Turma e alunos associados removidos");
  };
  const apagarAluno = (id: string) => {
    setAlunos((prev) => prev.filter((a) => a.id !== id));
    setOcorrencias((prev) => prev.filter((o) => o.alunoId !== id));
    toast.success("Aluno removido");
  };

  const apagarOcorrencia = (id: string) => {
    setOcorrencias((prev) => prev.filter((o) => o.id !== id));
    toast.success("Ocorrência removida");
  };

  const gerarRelatorioAluno = (alunoId: string) => {
    const aluno = alunos.find(a => a.id === alunoId);
    const ocorrenciasAluno = ocorrencias.filter(o => o.alunoId === alunoId);
    const turma = turmas.find(t => t.id === aluno?.turmaId);
    
    if (!aluno) return;

    const conteudoRelatorio = `
RELATÓRIO DO ALUNO
==================
Nome: ${aluno.name}
Matrícula: ${aluno.rollno}
Turma: ${turma?.nome || 'N/A'}
Total de Ocorrências: ${ocorrenciasAluno.length}

HISTÓRICO DE OCORRÊNCIAS
========================
${ocorrenciasAluno.map(occ => `
Data: ${new Date(occ.date).toLocaleDateString('pt-BR')}
Professor: ${occ.professor}
Motivo: ${occ.motivo}
-------------------`).join('\n')}
    `;

    const blob = new Blob([conteudoRelatorio], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${aluno.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success("Relatório gerado com sucesso!");
  };

  // Senha do admin
  const [novaSenha, setNovaSenha] = useState("");
  const salvarNovaSenha = () => {
    if (!novaSenha.trim()) {
      toast.error("Informe a nova senha");
      return;
    }
    localStorage.setItem(key.password, novaSenha.trim());
    setNovaSenha("");
    toast.success("Senha atualizada");
  };
  const restaurarSenhaPadrao = () => {
    localStorage.setItem(key.password, "123456");
    toast.success("Senha restaurada para o padrão");
  };

  const addEvento = () => {
    if (!newEventDate || !newEventTitle) {
      toast.error("Preencha data e título do evento");
      return;
    }
    const e: Evento = {
      id: crypto.randomUUID(),
      date: newEventDate,
      title: newEventTitle,
      description: newEventDesc,
    };
    setEventos((prev) => [...prev, e]);
    setNewEventDate(""); setNewEventTitle(""); setNewEventDesc("");
    toast.success("Evento adicionado");
  };

  const onParsedExcel = (rows: ParsedAluno[]) => {
    const existingByNome = new Map(turmas.map((t) => [t.nome, t.id]));
    const newTurmasMap = new Map<string, Turma>();
    rows.forEach((r) => {
      if (!existingByNome.has(r.CLASS) && !newTurmasMap.has(r.CLASS)) {
        newTurmasMap.set(r.CLASS, { id: crypto.randomUUID(), nome: r.CLASS });
      }
    });
    const novasTurmas = Array.from(newTurmasMap.values());
    const turmaIdByNome = new Map<string, string>([
      ...turmas.map((t) => [t.nome, t.id] as const),
      ...novasTurmas.map((t) => [t.nome, t.id] as const),
    ]);

    const novosAlunos: Aluno[] = rows.map((r) => ({
      id: crypto.randomUUID(),
      rollno: r.ROLLNO,
      name: r.NAME,
      turmaId: turmaIdByNome.get(r.CLASS)!,
      notifications: 0,
    }));

    setTurmas((prev) => [...prev, ...novasTurmas]);
    setAlunos((prev) => [...prev, ...novosAlunos]);
    toast.success(`Importados ${rows.length} alunos e ${novasTurmas.length} turmas`);
  };

  const addTurma = () => {
    if (!novaTurma.trim()) return;
    setTurmas((prev) => [...prev, { id: crypto.randomUUID(), nome: novaTurma.trim() }]);
    setNovaTurma("");
  };

  const addAluno = () => {
    if (!novoAlunoNome || !novoAlunoRoll || !novoAlunoTurma) return;
    setAlunos((prev) => [...prev, {
      id: crypto.randomUUID(), name: novoAlunoNome, rollno: novoAlunoRoll, turmaId: novoAlunoTurma, notifications: 0,
    }]);
    setNovoAlunoNome(""); setNovoAlunoRoll(""); setNovoAlunoTurma("");
  };

  const alunosByTurma = useMemo(() =>
    turmas.map((t) => ({
      turma: t,
      alunos: alunos.filter((a) => a.turmaId === t.id),
    })), [turmas, alunos]
  );

  const alunosNotificados = useMemo(() =>
    alunos.filter((a) => a.notifications > 0).sort((a, b) => b.notifications - a.notifications), [alunos]
  );

  return (
    <main className="container mx-auto px-4 md:px-6 py-4 md:py-6">
      <Helmet>
        <title>Admin | Teacher Sync</title>
        <meta name="description" content="Administração: eventos, importação Excel, turmas e relatórios." />
        <link rel="canonical" href={window.location.href} />
      </Helmet>


      <Tabs defaultValue="eventos" className="space-y-4 md:space-y-6">
        <TabsList className="bg-muted p-1 rounded-md grid grid-cols-2 md:grid-cols-5 w-full">
          <TabsTrigger value="eventos" className="text-xs md:text-sm">Eventos</TabsTrigger>
          <TabsTrigger value="upload" className="text-xs md:text-sm">Upload</TabsTrigger>
          <TabsTrigger value="cadastros" className="text-xs md:text-sm">Cadastros</TabsTrigger>
          <TabsTrigger value="ocorrencias" className="text-xs md:text-sm">Ocorrências</TabsTrigger>
          <TabsTrigger value="relatorios" className="text-xs md:text-sm">Relatórios</TabsTrigger>
        </TabsList>

        <TabsContent value="eventos" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Novo Evento</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              <Input type="date" value={newEventDate} onChange={(e) => setNewEventDate(e.target.value)} />
              <Input placeholder="Título" value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="hero" onClick={addEvento}>Adicionar</Button>
              </div>
              <div className="md:col-span-3">
                <Textarea placeholder="Descrição (opcional)" value={newEventDesc} onChange={(e) => setNewEventDesc(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Eventos cadastrados</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eventos.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell>{e.date}</TableCell>
                      <TableCell>{e.title}</TableCell>
                      <TableCell className="max-w-[400px] truncate">{e.description}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" onClick={() => setEventos((prev) => prev.filter((x) => x.id !== e.id))}>Remover</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Upload de planilha (MODELO1.xlsx)</CardTitle></CardHeader>
            <CardContent>
              <ExcelUploader onParsed={onParsedExcel} />
              <p className="mt-3 text-xs text-muted-foreground">Dica: colunas esperadas são ROLLNO, CLASS e NAME.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cadastros" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Nova Turma</CardTitle></CardHeader>
            <CardContent className="flex gap-2">
              <Input placeholder="Ex.: 8º A" value={novaTurma} onChange={(e) => setNovaTurma(e.target.value)} />
              <Button onClick={addTurma}>Adicionar</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Novo Aluno</CardTitle></CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-4">
              <Input placeholder="Nome" value={novoAlunoNome} onChange={(e) => setNovoAlunoNome(e.target.value)} />
              <Input placeholder="ROLLNO" value={novoAlunoRoll} onChange={(e) => setNovoAlunoRoll(e.target.value)} />
              <Select value={novoAlunoTurma} onValueChange={setNovoAlunoTurma}>
                <SelectTrigger><SelectValue placeholder="Turma" /></SelectTrigger>
                <SelectContent>
                  {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                </SelectContent>
              </Select>
              <Button onClick={addAluno}>Adicionar</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Turmas e Alunos</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {alunosByTurma.map(({ turma, alunos }) => (
                <div key={turma.id} className="rounded-md border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="font-medium">
                      {editingTurmaId === turma.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={editingTurmaNome}
                            onChange={(e) => setEditingTurmaNome(e.target.value)}
                            placeholder="Nome da turma"
                          />
                          <Button size="sm" onClick={salvarTurmaEditada}>Salvar</Button>
                          <Button size="sm" variant="secondary" onClick={() => { setEditingTurmaId(null); setEditingTurmaNome(""); }}>Cancelar</Button>
                        </div>
                      ) : (
                        <>
                          {turma.nome} <span className="ml-2 text-xs text-muted-foreground">({alunos.length} alunos)</span>
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {editingTurmaId !== turma.id && (
                        <>
                          <Button size="sm" variant="subtle" onClick={() => { setEditingTurmaId(turma.id); setEditingTurmaNome(turma.nome); }}>Editar</Button>
                          <Button size="sm" variant="destructive" onClick={() => apagarTurma(turma.id)}>Apagar turma</Button>
                        </>
                      )}
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                     {alunos.map((a) => (
                       <div key={a.id} className="rounded bg-primary/20 border border-primary/30 p-2 text-sm flex items-center justify-between">
                         <span className="truncate text-primary-foreground">{a.name}</span>
                         <div className="flex items-center gap-2">
                           <span className={a.notifications >= 3 ? "text-destructive" : "text-muted-foreground"}>
                             {a.notifications} notif.
                           </span>
                           <Button size="sm" variant="ghost" onClick={() => apagarAluno(a.id)} className="text-xs">Apagar</Button>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Segurança</CardTitle></CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
              <Input type="password" placeholder="Nova senha do admin" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
              <Button onClick={salvarNovaSenha}>Salvar nova senha</Button>
              <Button variant="outline" onClick={restaurarSenhaPadrao}>Restaurar senha padrão</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ocorrencias" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Todas as Ocorrências</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                   <TableRow>
                     <TableHead>Data</TableHead>
                     <TableHead>Aluno</TableHead>
                     <TableHead>Turma</TableHead>
                     <TableHead>Professor</TableHead>
                     <TableHead>Motivo</TableHead>
                     <TableHead>Ações</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                  {ocorrencias.map((o) => {
                    const aluno = alunos.find((a) => a.id === o.alunoId);
                    const turma = turmas.find((t) => t.id === o.turmaId);
                    return (
                      <TableRow key={o.id}>
                        <TableCell>{new Date(o.date).toLocaleString()}</TableCell>
                        <TableCell>{aluno?.name}</TableCell>
                        <TableCell>{turma?.nome}</TableCell>
                        <TableCell>{o.professor}</TableCell>
                       <TableCell className="max-w-[560px]">
                           <div className="flex items-center gap-2">
                             <span className="truncate">{o.motivo}</span>
                             <Dialog>
                               <DialogTrigger asChild>
                                 <Button size="sm" variant="subtle">Ver</Button>
                               </DialogTrigger>
                               <DialogContent>
                                 <DialogHeader>
                                   <DialogTitle>Motivo da ocorrência</DialogTitle>
                                   <DialogDescription>Detalhes completos do motivo registrado.</DialogDescription>
                                 </DialogHeader>
                                 <div className="whitespace-pre-wrap text-sm leading-relaxed">{o.motivo}</div>
                               </DialogContent>
                             </Dialog>
                           </div>
                         </TableCell>
                         <TableCell>
                           <Button 
                             size="sm" 
                             variant="ghost" 
                             onClick={() => apagarOcorrencia(o.id)}
                             className="text-destructive hover:text-destructive"
                           >
                             <Trash2 className="h-4 w-4" />
                           </Button>
                         </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="relatorios" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Alunos com Notificações</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                   <TableRow>
                     <TableHead>Aluno</TableHead>
                     <TableHead>Turma</TableHead>
                     <TableHead className="text-right">Notificações</TableHead>
                     <TableHead>Ações</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                   {alunosNotificados.map((a) => (
                     <TableRow key={a.id}>
                       <TableCell>{a.name}</TableCell>
                       <TableCell>{turmas.find((t) => t.id === a.turmaId)?.nome}</TableCell>
                       <TableCell className={"text-right " + (a.notifications >= 3 ? "text-destructive font-semibold" : "")}>{a.notifications}</TableCell>
                       <TableCell>
                         <Button 
                           size="sm" 
                           variant="outline" 
                           onClick={() => gerarRelatorioAluno(a.id)}
                         >
                           <Download className="h-4 w-4 mr-1" />
                           PDF
                         </Button>
                       </TableCell>
                     </TableRow>
                   ))}
                </TableBody>
              </Table>
              <p className="mt-2 text-xs text-muted-foreground">Alunos com 3 notificações estão em suspensão automática.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <p className="mt-6 text-xs text-muted-foreground">
        Observação: Persistência definitiva e multiusuário serão ativadas ao conectar o Supabase.
      </p>
    </main>
  );
}

