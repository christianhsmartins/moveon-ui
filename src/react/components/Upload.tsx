import { useEffect, useId, useRef, useState, type DragEvent, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { Icon, type IconName } from './Icon';

export type UploadStatus = 'queued' | 'uploading' | 'done' | 'error';

export interface UploadFile {
  /** Identificador estável: o da API depois de enviado, ou um gerado pela tela enquanto sobe. */
  id: string;
  /** Nome do arquivo, com a extensão. */
  name: string;
  /** Tamanho em bytes. */
  size?: number;
  /** Tipo MIME. Com a extensão, escolhe o ícone. */
  type?: string;
  /** De 0 a 100 enquanto sobe. Sem valor, o envio aparece sem a barra. */
  progress?: number;
  /** `queued` na fila, `uploading` subindo, `done` acabou de subir, `error` falhou. Sem valor: anexo que já existia. */
  status?: UploadStatus;
  /** Por que falhou. Sem valor, "O envio falhou". */
  error?: string;
  /** Endereço para abrir ou baixar. O nome vira link quando não está subindo nem com erro. */
  url?: string;
}

/** Bytes para "2,4 MB", no idioma pedido. */
export function formatFileSize(bytes: number | null | undefined, locale = 'pt-BR'): string {
  if (bytes == null || !Number.isFinite(bytes)) return '';
  const units = ['B', 'kB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toLocaleString(locale, { maximumFractionDigits: unit === 0 || value >= 100 ? 0 : 1 })} ${units[unit]}`;
}

export interface UploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Instrução da área de envio. */
  heading?: string;
  /** Regras visíveis antes do envio. Ex.: "PDF ou PNG, até 10 MB". */
  rules: string;
  /** Texto do botão. */
  buttonLabel?: string;
  /** Igual ao atributo `accept`: ".pdf,.png" ou "image/*". */
  accept?: string;
  /** Tamanho máximo em bytes; 0 não limita. */
  maxSize?: number;
  /** Aceita vários arquivos. */
  multiple?: boolean;
  /** Desabilita a área de envio. */
  disabled?: boolean;
  /** Disposição da área de envio. */
  layout?: 'inline' | 'stacked';
  /** Erro vindo do envio. */
  error?: ReactNode;
  /** Lista de arquivos, controlada pela tela: os que já existem, os da fila e os que estão subindo. */
  files?: readonly UploadFile[];
  /** Quantidade máxima de arquivos na lista; 0 não limita. No limite, o botão desabilita. */
  maxFiles?: number;
  /** Aceita arquivo colado (Ctrl+V) em qualquer lugar da página. Use em um upload por tela. */
  paste?: boolean;
  /** Onde a lista aparece em relação à área de envio. */
  listPosition?: 'below' | 'above';
  /** Nome da lista para o leitor de tela. */
  listLabel?: string;
  /** Arquivos escolhidos, soltos ou colados, já conferidos. O envio fica com a tela. */
  onFilesSelected?: (files: File[]) => void;
  /** A pessoa pediu para remover um arquivo da lista. */
  onFileRemove?: (file: UploadFile) => void;
  /** A pessoa pediu para tentar de novo um envio que falhou. */
  onFileRetry?: (file: UploadFile) => void;
  /** A pessoa cancelou um envio em andamento. */
  onFileCancel?: (file: UploadFile) => void;
}

function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => (rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule));
}

function fileIcon(file: UploadFile): IconName {
  const type = file.type ?? '';
  if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name)) return 'image';
  return 'file';
}

const STATUS_TEXT: Record<UploadStatus, string> = { queued: 'Na fila', uploading: 'Enviando', done: 'Enviado', error: 'O envio falhou' };

/**
 * Seleção de arquivos por botão, arrastando ou colando, com a lista do que está anexado e do que está subindo.
 * Valida formato, tamanho e quantidade e entrega só os aceitos; o envio fica com a tela, que devolve o andamento em `files`.
 */
export function Upload({
  heading,
  rules,
  buttonLabel = 'Selecionar arquivo',
  accept = '',
  maxSize = 0,
  multiple,
  disabled,
  layout = 'inline',
  error,
  files,
  maxFiles = 0,
  paste,
  listPosition = 'below',
  listLabel = 'Arquivos',
  onFilesSelected,
  onFileRemove,
  onFileRetry,
  onFileCancel,
  className,
  ...rest
}: UploadProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [refusal, setRefusal] = useState('');
  const count = files?.length ?? 0;
  const full = maxFiles > 0 && count >= maxFiles;
  const blocked = disabled || full;

  const receive = (incoming: File[]) => {
    if (blocked || !incoming.length) return;
    const wrongType = incoming.filter((file) => !matchesAccept(file, accept));
    const tooBig = incoming.filter((file) => !wrongType.includes(file) && maxSize > 0 && file.size > maxSize);
    let accepted = incoming.filter((file) => !wrongType.includes(file) && !tooBig.includes(file));
    if (!multiple) accepted = accepted.slice(0, 1);
    const room = maxFiles > 0 ? Math.max(maxFiles - count, 0) : accepted.length;
    const overflow = accepted.slice(room);
    accepted = accepted.slice(0, room);
    const names = (list: File[]) => list.map((file) => file.name).join(', ');
    setRefusal(
      [
        wrongType.length ? `Formato não aceito: ${names(wrongType)}. ${rules}.` : '',
        tooBig.length ? `Arquivo grande demais: ${names(tooBig)}. ${rules}.` : '',
        overflow.length ? `Limite de ${maxFiles} arquivos. Não entraram: ${names(overflow)}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
    );
    if (accepted.length) onFilesSelected?.(accepted);
  };
  const receiveRef = useRef(receive);
  receiveRef.current = receive;

  useEffect(() => {
    if (!paste) return;
    const onPaste = (event: ClipboardEvent) => {
      const pasted = [...(event.clipboardData?.files ?? [])];
      if (pasted.length && root.current?.offsetParent) receiveRef.current(pasted);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [paste]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    receive([...event.dataTransfer.files]);
  };

  // Depois de remover ou cancelar, o foco vai para o arquivo que ficou no lugar ou para o botão de selecionar.
  const leave = (index: number, action: ((file: UploadFile) => void) | undefined, file: UploadFile) => {
    action?.(file);
    requestAnimationFrame(() => {
      const rows = root.current?.querySelectorAll<HTMLElement>('.mo-upload__file');
      const next = rows?.[Math.min(index, (rows?.length ?? 1) - 1)]?.querySelector<HTMLElement>('button, a');
      (next ?? root.current?.querySelector<HTMLElement>('.mo-upload__button'))?.focus();
    });
  };

  const message = error || refusal;
  const list = files && files.length > 0 && (
    <ul className="mo-upload__list" aria-label={listLabel}>
      {files.map((file, index) => {
        const busy = file.status === 'queued' || file.status === 'uploading';
        const failed = file.status === 'error';
        const state = failed ? (file.error ?? STATUS_TEXT.error) : file.status === 'uploading' && file.progress != null ? `Enviando ${Math.round(file.progress)}%` : file.status ? STATUS_TEXT[file.status] : '';
        return (
          <li key={file.id} className={cx('mo-upload__file', failed && 'mo-upload__file--error')}>
            <Icon name={failed ? 'error' : fileIcon(file)} className="mo-upload__file-icon" />
            <div className="mo-upload__file-text">
              {file.url && !busy && !failed ? (
                <a className="mo-link mo-upload__file-name" href={file.url}>
                  {file.name}
                </a>
              ) : (
                <span className="mo-upload__file-name">{file.name}</span>
              )}
              <span className="mo-upload__file-meta">{[formatFileSize(file.size), state].filter(Boolean).join(' · ')}</span>
              {file.status === 'uploading' && file.progress != null && (
                <progress className="mo-progress mo-progress--sm" max={100} value={file.progress} aria-label={`Envio de ${file.name}`} />
              )}
            </div>
            <div className="mo-upload__file-actions">
              {failed && onFileRetry && (
                <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Tentar de novo: ${file.name}`} onClick={() => onFileRetry(file)}>
                  <Icon name="refresh" />
                </button>
              )}
              {busy
                ? onFileCancel && (
                    <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Cancelar o envio de ${file.name}`} onClick={() => leave(index, onFileCancel, file)}>
                      <Icon name="close" />
                    </button>
                  )
                : onFileRemove && (
                    <button type="button" className="mo-button mo-button--ghost mo-button--sm mo-button--icon" aria-label={`Remover ${file.name}`} onClick={() => leave(index, onFileRemove, file)}>
                      <Icon name="trash" />
                    </button>
                  )}
            </div>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={root} className={cx('mo-upload', layout === 'stacked' && 'mo-upload--stacked', className)} {...rest}>
      {listPosition === 'above' && list}
      <div
        className={cx('mo-upload__area', dragging && 'mo-upload__area--dragging', Boolean(message) && 'mo-upload__area--error')}
        role="group"
        aria-labelledby={`${id}-heading`}
        aria-disabled={disabled || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (!blocked) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Icon name="upload" size={24} className="mo-upload__icon" />
        <div className="mo-upload__text">
          <p className="mo-upload__heading" id={`${id}-heading`}>
            {heading ?? (paste ? 'Arraste, cole ou selecione o arquivo' : 'Arraste o arquivo ou selecione no computador')}
          </p>
          <p className="mo-upload__rules" id={`${id}-rules`}>
            {rules}
            {maxFiles > 0 && ` · ${count} de ${maxFiles} arquivos`}
          </p>
        </div>
        <button type="button" className="mo-button mo-button--secondary mo-upload__button" aria-describedby={`${id}-rules`} disabled={blocked} onClick={() => input.current?.click()}>
          {buttonLabel}
        </button>
        <input
          ref={input}
          className="mo-sr-only"
          type="file"
          tabIndex={-1}
          aria-hidden="true"
          accept={accept || undefined}
          multiple={multiple}
          disabled={blocked}
          onChange={(event) => {
            receive([...(event.target.files ?? [])]);
            event.target.value = '';
          }}
        />
      </div>
      <p className="mo-upload__error" aria-live="polite">
        {message}
      </p>
      {listPosition === 'below' && list}
      <span className="mo-sr-only" role="status">
        {files
          ?.filter((file) => file.status === 'done' || file.status === 'error')
          .map((file) => `${file.name}: ${file.status === 'done' ? STATUS_TEXT.done : (file.error ?? STATUS_TEXT.error)}`)
          .join('. ')}
      </span>
    </div>
  );
}
