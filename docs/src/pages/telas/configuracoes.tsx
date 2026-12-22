import { useState } from 'react';
import { Button, Field, HeaderContent, Input, PasswordInput, PasswordStrength, Section, SectionGroup, Segmented, Switch, Tab, TabList, TabPanel, Tabs, toast } from '../../../../src/react';

export default function Configuracoes() {
  const [senha, setSenha] = useState('');
  const salvar = () => toast.show({ tone: 'success', title: 'Preferências salvas' });
  return (
    <>
      <HeaderContent heading="Configurações" description="Preferências da sua conta." />
      <Tabs defaultValue="perfil" orientation="vertical">
        <SectionGroup columns="14rem 1fr">
          <TabList variant="block" vertical aria-label="Grupos de configuração">
            <Tab value="perfil">Perfil</Tab>
            <Tab value="avisos">Avisos</Tab>
            <Tab value="seguranca">Segurança</Tab>
          </TabList>
          <div>
            <TabPanel value="perfil">
              <Section title="Perfil" description="Como o time vê você.">
                <Field label="Nome">
                  <Input defaultValue="Ana Lima" autoComplete="name" />
                </Field>
                <Field label="Cargo">
                  <Input defaultValue="Coordenadora" />
                </Field>
                <div>
                  <span className="mo-field__label" id="tema-rotulo">
                    Tema
                  </span>
                  <Segmented aria-labelledby="tema-rotulo" defaultValue="sistema" options={[{ id: 'claro', label: 'Claro' }, { id: 'escuro', label: 'Escuro' }, { id: 'sistema', label: 'Sistema' }]} />
                </div>
                <div className="mo-cluster mo-cluster--end">
                  <Button onClick={salvar}>Salvar perfil</Button>
                </div>
              </Section>
            </TabPanel>
            <TabPanel value="avisos">
              <Section title="Avisos" description="O que chega por e-mail.">
                <Switch label="Lembrete de encontro" defaultChecked />
                <Switch label="Resumo semanal da turma" defaultChecked />
                <Switch label="Novidades do produto" />
                <div className="mo-cluster mo-cluster--end">
                  <Button onClick={salvar}>Salvar avisos</Button>
                </div>
              </Section>
            </TabPanel>
            <TabPanel value="seguranca">
              <Section title="Segurança" description="Troque a senha de acesso.">
                <Field label="Senha atual">
                  <PasswordInput autoComplete="current-password" />
                </Field>
                <Field label="Nova senha">
                  <PasswordInput value={senha} onChange={(event) => setSenha(event.target.value)} autoComplete="new-password" />
                </Field>
                <PasswordStrength value={senha} />
                <div className="mo-cluster mo-cluster--end">
                  <Button onClick={salvar}>Trocar senha</Button>
                </div>
              </Section>
            </TabPanel>
          </div>
        </SectionGroup>
      </Tabs>
    </>
  );
}
