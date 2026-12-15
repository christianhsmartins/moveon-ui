import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import pkg from '../../package.json';
import { Dialog, Input, NavItem, Section, Select, cx, useTheme } from '../../src/react';
import { href, useRoute } from './lib/router';
import { categories, homeSections } from './pages';
import { section, type Category, type Page, type SectionSpec } from './pages/model';
import { CardGrid, CardLink, Icon } from './ui';

type Theme = 'light' | 'dark' | 'auto';

interface View {
  title: string;
  description: string;
  crumbs: { label: string; path: string }[];
  sections: SectionSpec[];
  toc: boolean;
  category?: Category;
}

const count = (category: Category) => `${category.pages.length} ${category.pages.length === 1 ? category.unit[0] : category.unit[1]}`;

function categorySections(category: Category): SectionSpec[] {
  const cards = category.pages.length
    ? [
        section(
          category.unit[1].replace(/^./, (c) => c.toUpperCase()),
          'Escolha um item para ver a documentação completa.',
          <CardGrid>
            {category.pages.map((page) => (
              <CardLink key={page.slug} to={`${category.slug}/${page.slug}`} icon={page.icon} title={page.title} description={page.description} meta={page.meta} />
            ))}
          </CardGrid>,
        ),
      ]
    : [];
  return [...cards, ...(category.sections ?? [])];
}

function resolve(path: string): View {
  if (!path) {
    return { title: 'Moveon UI', description: 'Design system da plataforma Moveon: tokens, classes CSS e componentes React.', crumbs: [], sections: homeSections(categories, count), toc: false };
  }
  const [categorySlug = '', pageSlug] = path.split('/');
  const category = categories.find((c) => c.slug === categorySlug);
  const page: Page | undefined = pageSlug ? category?.pages.find((p) => p.slug === pageSlug) : undefined;
  if (!category || (pageSlug && !page)) {
    return {
      title: 'Página não encontrada',
      description: 'O endereço não corresponde a nenhuma página da documentação.',
      crumbs: [],
      sections: [section('O que fazer', 'Volte ao início ou use a busca.', <a className="mo-button mo-button--secondary" href={href('')} style={{ alignSelf: 'flex-start' }}>Ir para o início</a>)],
      toc: false,
    };
  }
  if (!page) return { title: category.title, description: category.description, crumbs: [], sections: categorySections(category), toc: false, category };
  return {
    title: page.title,
    description: page.description,
    crumbs: [{ label: category.title, path: category.slug }],
    sections: page.sections,
    toc: page.sections.length > 2,
    category,
  };
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const searchIndex = categories.flatMap((category) => [
  { path: category.slug, title: category.title, description: category.description, group: 'Categoria', text: normalize(`${category.title} ${category.description}`) },
  ...category.pages.map((page) => ({
    path: `${category.slug}/${page.slug}`,
    title: page.title,
    description: page.description,
    group: category.title,
    text: normalize(`${page.title} ${page.description} ${page.keywords ?? ''} ${page.sections.map((s) => s.title).join(' ')}`),
  })),
]);

function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const results = terms.length ? searchIndex.filter((entry) => terms.every((term) => entry.text.includes(term))).slice(0, 8) : [];

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, [open]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && results[0]) {
      location.hash = href(results[0].path);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Buscar na documentação" description="Procure por componente, classe ou assunto. Enter abre o primeiro resultado." className="docs-search">
      <Input
        ref={inputRef}
        // type="text" com role de busca: em type="search" o primeiro Esc só limpa o campo, e aqui ele precisa fechar o diálogo.
        type="text"
        role="searchbox"
        enterKeyHint="search"
        aria-label="Termo de busca"
        placeholder="Ex.: button, mo-tabs, contraste"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
        iconStart={<Icon name="search" />}
      />
      <p className="mo-sr-only" role="status">
        {terms.length ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}` : ''}
      </p>
      {results.length > 0 && (
        <ul className="docs-search__results">
          {results.map((result) => (
            <li key={result.path}>
              <a className="docs-search__result" href={href(result.path)} onClick={onClose}>
                <span className="docs-search__title">{result.title}</span>
                <span className="docs-search__meta">
                  {result.group} · {result.description}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {terms.length > 0 && results.length === 0 && <p className="docs-note">Nada encontrado para "{query}".</p>}
    </Dialog>
  );
}

/** Seção visível no momento, para marcar o item no índice "Nesta página". */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(' ');
  useEffect(() => {
    setActive(key.split(' ')[0]);
    const elements = key.split(' ').flatMap((id) => document.getElementById(id) ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-96px 0px -60% 0px' },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [key]);
  return active;
}

export function App() {
  const route = useRoute();
  // ?theme=dark abre direto no tema escuro (útil para compartilhar e para capturas de tela).
  const { theme, setTheme } = useTheme(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light');
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const view = useMemo(() => resolve(route.path), [route.path]);
  const active = useActiveSection(view.sections.map((s) => s.id));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lastPath = useRef(route.path);

  // Troca de página: título do documento, rolagem e foco no título para quem navega por teclado ou leitor de tela.
  useEffect(() => {
    document.title = route.path ? `${view.title} · Moveon UI` : 'Moveon UI · Design system';
    setMenuOpen(false);
    if (lastPath.current === route.path) return;
    lastPath.current = route.path;
    if (!route.section) {
      window.scrollTo(0, 0);
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [route.path, route.section, view.title]);

  useEffect(() => {
    if (!route.section) return;
    const target = document.getElementById(route.section);
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [route.path, route.section]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Menu do mobile: Esc fecha e devolve o foco ao botão que abriu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const currentCategory = view.category?.slug;

  return (
    <div className={cx('docs', collapsed && 'docs--collapsed')}>
      <a className="mo-skip-link" href="#conteudo" onClick={(event) => { event.preventDefault(); headingRef.current?.focus(); }}>
        Pular para o conteúdo
      </a>

      <div className={cx('docs__sidebar', menuOpen && 'docs__sidebar--open')} id="docs-menu">
        <nav className={cx('mo-navbar', collapsed && 'mo-navbar--rail')} aria-label="Documentação">
          <div className="docs-brand">
            <a className="docs-brand__link" href={href('')}>
              <span className="mo-navbar__logo" aria-hidden="true">
                mo
              </span>
              <span className={collapsed ? 'mo-sr-only' : 'docs-brand__name'}>Moveon UI</span>
              <span className="mo-sr-only">, início</span>
            </a>
            <button
              type="button"
              className="mo-button mo-button--ghost mo-button--sm mo-button--icon docs-brand__toggle"
              aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((value) => !value)}
            >
              <Icon name={collapsed ? 'chevron-right' : 'chevron-left'} />
            </button>
          </div>
          {!collapsed && <span className="mo-navbar__group-title">Documentação</span>}
          <ul className="mo-navbar__items">
            <li>
              <NavItem href={href('')} icon={<Icon name="home" />} current={!route.path} rail={collapsed}>
                Início
              </NavItem>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <NavItem href={href(category.slug)} icon={<Icon name={category.icon} />} current={currentCategory === category.slug} rail={collapsed}>
                  {category.title}
                </NavItem>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="docs__main">
        <header className="docs-topbar">
          <button
            ref={menuButtonRef}
            type="button"
            className="mo-button mo-button--ghost mo-button--sm mo-button--icon docs-topbar__menu"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="docs-menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Icon name="menu" />
          </button>
          <p className="docs-topbar__title">
            Moveon UI <span>v{pkg.version}</span>
          </p>
          <div className="docs-topbar__actions">
            <button type="button" className="docs-search-trigger" onClick={() => setSearchOpen(true)} aria-keyshortcuts="Control+K Meta+K">
              <Icon name="search" />
              <span>Buscar</span>
              <kbd>Ctrl K</kbd>
            </button>
            <label className="docs-theme">
              <span>Tema</span>
              <Select size="sm" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
                <option value="auto">Sistema</option>
              </Select>
            </label>
          </div>
        </header>

        <main id="conteudo">
          <div className="docs-heading">
            {route.path && (
              <nav aria-label="Você está em">
                <ol className="mo-breadcrumb">
                  <li>
                    <a href={href('')} aria-label="Início" className="docs-heading__home">
                      <Icon name="home" />
                    </a>
                  </li>
                  {view.crumbs.map((crumb) => (
                    <li key={crumb.path}>
                      <a href={href(crumb.path)}>{crumb.label}</a>
                    </li>
                  ))}
                  <li>
                    <span aria-current="page">{view.title}</span>
                  </li>
                </ol>
              </nav>
            )}
            <div className="docs-heading__text">
              <h1 ref={headingRef} tabIndex={-1}>
                {view.title}
              </h1>
              <p>{view.description}</p>
            </div>
          </div>

          <div className={cx('docs-content', view.toc && 'docs-content--toc')}>
            <div className="docs-article">
              {view.sections.map((spec) => (
                <Section key={`${route.path}/${spec.id}`} id={spec.id} tabIndex={-1} title={spec.title} description={spec.description} className="docs-section">
                  {spec.content}
                </Section>
              ))}
            </div>
            {view.toc && (
              <nav className="docs-toc" aria-label="Nesta página">
                <p className="docs-toc__title">Nesta página</p>
                <ul>
                  {view.sections.map((spec) => (
                    <li key={spec.id}>
                      <a href={href(route.path, spec.id)} aria-current={active === spec.id ? 'location' : undefined}>
                        {spec.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </main>
      </div>

      <Search open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
