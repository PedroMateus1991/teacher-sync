import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NavLink } from "react-router-dom";
import { Shield, Users } from "lucide-react";

const Index = () => {
  return (
    <main className="relative min-h-[calc(100vh-56px)] flex items-center bg-background">
      <Helmet>
        <title>Teacher Sync: Agenda e Ocorrências</title>
        <meta name="description" content="Sistema escolar com calendário, agendamentos e controle de ocorrências por turma e aluno." />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">

        <section className="text-center max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">Organize a escola com um calendário inteligente</h1>
          <p className="mt-3 text-base md:text-lg text-muted-foreground">Agendamentos visíveis para todos os professores e controle de ocorrências com alertas automáticos.</p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <NavLink to="/professor"><Button variant="hero" size="lg" className="w-full sm:w-auto">Entrar como Professor</Button></NavLink>
            <NavLink to="/admin"><Button variant="outline" size="lg" className="w-full sm:w-auto">Área do Admin</Button></NavLink>
          </div>
        </section>

        <section className="mt-8 md:mt-12 grid gap-4 md:grid-cols-2">
          <Card className="shadow-[var(--shadow-elevated)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Área do Professor</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Visualize o calendário semanal/mensal, consulte eventos do dia e registre ocorrências por aluno com filtros por turma.
            </CardContent>
          </Card>

          <Card className="shadow-[var(--shadow-elevated)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Administração</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Faça upload do modelo Excel (MODELO1.xlsx), gerencie turmas e alunos, cadastre eventos e acompanhe relatórios de notificações.
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
};

export default Index;
