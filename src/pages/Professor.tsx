import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ScheduleCalendar, CalendarEvent } from "@/components/calendar/ScheduleCalendar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { turmasMock, alunosMock, eventosMock, Evento, Aluno, Turma } from "@/data/mock";

const Professor = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState("calendario");

  // Form states
  const [selectedTurma, setSelectedTurma] = useState<string>("");
  const [selectedAluno, setSelectedAluno] = useState<string>("");
  const [motivo, setMotivo] = useState("");

  // Mock data organized
  const alunosByTurma = useMemo(() => {
    return turmasMock.reduce((acc, turma) => {
      acc[turma.id] = alunosMock.filter(aluno => aluno.turmaId === turma.id);
      return acc;
    }, {} as Record<string, Aluno[]>);
  }, []);

  const eventsByDateFormatted = useMemo(() => {
    return eventosMock.reduce((acc, evento) => {
      const dateKey = evento.date;
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push({
        id: evento.id,
        date: evento.date,
        title: evento.title,
        description: evento.description,
      } as CalendarEvent);
      return acc;
    }, {} as Record<string, CalendarEvent[]>);
  }, []);

  const handleRegistrarOcorrencia = () => {
    if (!selectedTurma || !selectedAluno || !motivo.trim()) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    
    toast.success("Ocorrência registrada com sucesso!");
    setSelectedTurma("");
    setSelectedAluno("");
    setMotivo("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface via-surface-2 to-background">
      <SiteHeader />
      <main className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        <Helmet>
          <title>Professor | Teacher Sync</title>
          <meta name="description" content="Área do professor: calendário de eventos e registro de ocorrências por aluno e turma." />
          <link rel="canonical" href={window.location.href} />
        </Helmet>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-muted p-1 rounded-md grid grid-cols-2 w-full">
            <TabsTrigger value="calendario" className="text-sm md:text-base">Calendário de Eventos</TabsTrigger>
            <TabsTrigger value="ocorrencias" className="text-sm md:text-base">Registrar Ocorrência</TabsTrigger>
          </TabsList>

          <TabsContent value="calendario" className="mt-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-8">
              <div className="space-y-4 md:space-y-6">
                <Card className="p-4 md:p-6 h-96 md:h-[500px]">
                  <h2 className="text-xl md:text-2xl font-bold mb-4 text-brand">Calendário de Eventos</h2>
                  <div className="h-full">
                    <ScheduleCalendar
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      eventsByDate={eventsByDateFormatted}
                    />
                  </div>
                </Card>
              </div>

              <div className="space-y-4 md:space-y-6">
                <Card className="p-4 md:p-6">
                  <h2 className="text-xl md:text-2xl font-bold mb-4 text-brand">Turmas e Alunos</h2>
                  <div className="space-y-4">
                    {turmasMock.map((turma) => (
                      <div key={turma.id} className="border rounded-lg p-3 md:p-4">
                        <h3 className="font-semibold mb-2 text-sm md:text-base">{turma.nome}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {alunosByTurma[turma.id]?.map((aluno) => (
                            <div
                              key={aluno.id}
                              className="p-2 bg-primary/20 border border-primary/30 rounded flex justify-between items-center text-xs md:text-sm"
                            >
                              <span className="text-primary-foreground">{aluno.name}</span>
                              {aluno.notifications > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  {aluno.notifications}
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 md:p-6">
                  <h2 className="text-xl md:text-2xl font-bold mb-4 text-brand">Eventos de Hoje</h2>
                  <div className="space-y-2">
                    {selectedDate && eventsByDateFormatted[selectedDate.toISOString().slice(0, 10)]?.map((evento) => (
                      <div key={evento.id} className="p-3 border rounded-lg">
                        <h3 className="font-medium text-sm md:text-base">{evento.title}</h3>
                        {evento.description && (
                          <p className="text-xs md:text-sm text-muted-foreground mt-1">{evento.description}</p>
                        )}
                      </div>
                    )) || (
                      <p className="text-muted-foreground text-sm">Nenhum evento programado para hoje.</p>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ocorrencias" className="mt-6">
            <Card className="p-4 md:p-6 max-w-2xl mx-auto">
              <h2 className="text-xl md:text-2xl font-bold mb-6 text-brand">Registrar Ocorrência</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Turma</label>
                  <Select value={selectedTurma} onValueChange={setSelectedTurma}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione uma turma" />
                    </SelectTrigger>
                    <SelectContent>
                      {turmasMock.map((turma) => (
                        <SelectItem key={turma.id} value={turma.id}>
                          {turma.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Aluno</label>
                  <Select 
                    value={selectedAluno} 
                    onValueChange={setSelectedAluno}
                    disabled={!selectedTurma}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione um aluno" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedTurma && alunosByTurma[selectedTurma]?.map((aluno) => (
                        <SelectItem key={aluno.id} value={aluno.id}>
                          {aluno.name} - {aluno.rollno}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Motivo da Ocorrência</label>
                  <Textarea
                    className="mt-1"
                    placeholder="Descreva detalhadamente o motivo da ocorrência..."
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    rows={4}
                  />
                </div>

                <Button 
                  onClick={handleRegistrarOcorrencia}
                  className="w-full"
                  size="lg"
                >
                  Registrar Ocorrência
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Professor;