import { useState, type FormEvent } from 'react';
import { Alert, Button, Card, Checkbox, Field, Input, Link, PasswordInput, Section, SectionGroup } from '../../../../src/react';

export default function Login() {
  const [tela, setTela] = useState<'entrar' | 'recuperar'>('entrar');
  const [erro, setErro] = useState(false);
  const [entrando, setEntrando] = useState(false);

  const entrar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const senha = new FormData(event.currentTarget).get('senha');
    setEntrando(true);
    setTimeout(() => {
      setEntrando(false);
      setErro(!senha);
    }, 800);
  };

  return (
    <SectionGroup>
      <Card variant="accent" className="mo-stack">
        <strong className="mo-text-h2">Guia de bordo</strong>
        <p>A jornada de quem lidera pela primeira vez, do primeiro dia aos 90.</p>
      </Card>
      <Section>
        {tela === 'entrar' ? (
          <form className="mo-stack" onSubmit={entrar} noValidate>
            <h1 className="mo-text-h2" style={{ margin: 0 }}>Entrar</h1>
            {erro && <Alert tone="danger" title="E-mail ou senha não conferem" />}
            <Field label="E-mail">
              <Input type="email" name="email" autoComplete="username" />
            </Field>
            <Field label="Senha">
              <PasswordInput name="senha" autoComplete="current-password" />
            </Field>
            <div className="mo-cluster mo-cluster--between">
              <Checkbox label="Manter conectado" />
              <Link href="#" onClick={(event) => (event.preventDefault(), setTela('recuperar'))}>
                Esqueci a senha
              </Link>
            </div>
            <Button type="submit" block loading={entrando}>
              Entrar
            </Button>
          </form>
        ) : (
          <form className="mo-stack" onSubmit={(event) => event.preventDefault()}>
            <h1 className="mo-text-h2" style={{ margin: 0 }}>Recuperar o acesso</h1>
            <p className="mo-text-secondary">Enviamos um link para você criar uma senha nova.</p>
            <Field label="E-mail">
              <Input type="email" autoComplete="username" />
            </Field>
            <Button type="submit" block>
              Enviar link
            </Button>
            <Link href="#" onClick={(event) => (event.preventDefault(), setTela('entrar'))}>
              Voltar para entrar
            </Link>
          </form>
        )}
      </Section>
    </SectionGroup>
  );
}
