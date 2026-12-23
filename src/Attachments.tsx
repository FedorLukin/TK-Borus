import { useRef, useState, type DragEvent } from 'react'
import { Check, FileImage, FileText, CloudUpload, Pencil, RefreshCw, Trash2, X } from 'lucide-react'

type Attachment = { file: File; name: string }

const maxFiles = 10
const maxBytes = 100 * 1024 * 1024

function size(bytes: number) {
  const scale = bytes < 1024 ? 1 : bytes < 1024 * 1024 ? 1024 : 1024 * 1024
  const unit = scale === 1 ? 'Б' : scale === 1024 ? 'КБ' : 'МБ'
  return (bytes / scale).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' ' + unit
}

function total(list: Attachment[]) {
  return list.reduce((sum, item) => sum + item.file.size, 0)
}

function validate(list: Attachment[]) {
  if (list.length > maxFiles)
    return 'Можно прикрепить до 10 файлов. Удалите лишние или выберите меньше файлов.'
  if (total(list) > maxBytes) return 'Общий размер файлов превышает 100 МБ. Уменьшите объём вложений.'
  const names = new Set<string>()
  for (const { file, name } of list) {
    if (!file.size) return 'Файл «' + name + '» пуст. Выберите другой файл.'
    const key = name.normalize().toLowerCase()
    if (names.has(key)) return 'Имя «' + name + '» уже используется. Переименуйте файл или замените его.'
    names.add(key)
  }
}

function splitName(name: string) {
  const index = name.lastIndexOf('.')
  return index > 0 ? [name.slice(0, index), name.slice(index)] : [name, '']
}

export function useAttachments() {
  const [files, setFiles] = useState<Attachment[]>([])
  const [editing, setEditing] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function reset() {
    setFiles([])
    setEditing(null)
    setName('')
    setError('')
  }

  return { files, setFiles, editing, setEditing, name, setName, error, setError, reset }
}

type Props = { state: ReturnType<typeof useAttachments>; onEdit: () => void }

export function Attachments({ state, onEdit }: Props) {
  const { files, setFiles, editing, setEditing, name, setName, error, setError } = state
  const list = useRef<HTMLUListElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const replacement = useRef<HTMLInputElement>(null)
  const replaceAt = useRef(0)
  const addButton = useRef<HTMLButtonElement>(null)
  const [dragging, setDragging] = useState(false)

  function focusRow(index: number, selector = 'button') {
    requestAnimationFrame(() => list.current?.children[index]?.querySelector<HTMLElement>(selector)?.focus())
  }

  function cancel(index: number) {
    setEditing(null)
    setError('')
    onEdit()
    focusRow(index)
  }

  function update(next: Attachment[]) {
    onEdit()
    const problem = validate(next)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    setEditing(null)
    setFiles(next)
    return true
  }

  function choose(selected: FileList | null, index?: number) {
    if (!selected?.length) return
    const entries = Array.from(selected, (file) => ({ file, name: file.name }))
    const next = [...files]
    if (index === undefined) next.push(...entries)
    else next[index] = entries[0]
    if (update(next) && index !== undefined) focusRow(index)
  }

  function drop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    choose(event.dataTransfer.files)
  }

  function saveName(index: number, ext: string) {
    const value = name.trim()
    if (!value || /^[. ]+$/.test(value) || /[\\/:*?"<>|]/.test(value)) {
      setError('Введите имя без специальных символов и разделителей пути.')
      return
    }
    if (update(files.map((item, i) => (i === index ? { ...item, name: value + ext } : item)))) focusRow(index)
  }

  return (
    <div className="attachments">
      <input
        type="file"
        multiple
        hidden
        ref={picker}
        onChange={(e) => {
          choose(e.target.files)
          e.target.value = ''
        }}
      />
      <input
        type="file"
        hidden
        ref={replacement}
        onChange={(e) => {
          choose(e.target.files, replaceAt.current)
          e.target.value = ''
        }}
      />
      <button
        type="button"
        ref={addButton}
        className={'drop-zone' + (dragging ? ' dragging' : '')}
        onClick={() => picker.current?.click()}
        onDrop={drop}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
      >
        <CloudUpload size={23} />
        <span>
          <strong>{files.length ? 'Добавить ещё' : 'Прикрепить файлы'}</strong>
          <span className="drop-tip"> или перетащить их сюда</span>
          <small>До 10 файлов общим размером до 100 МБ</small>
        </span>
      </button>
      {files.length > 0 && (
        <>
          <div className="file-summary" role="status">
            <span>Вложения ({files.length})</span>
            <span>{size(total(files))}</span>
          </div>
          <ul className="file-list" ref={list}>
            {files.map(({ file, name: filename }, i) => {
              const [base, ext] = splitName(filename)
              const Icon = file.type.startsWith('image/') ? FileImage : FileText
              return (
                <li key={filename}>
                  <Icon size={22} />
                  {editing === i ? (
                    <>
                      <div className="rename">
                        <input
                          name="rename"
                          aria-label="Новое имя файла"
                          value={name}
                          maxLength={200}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            setName(e.target.value)
                            setError('')
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              saveName(i, ext)
                            }
                            if (e.key === 'Escape') {
                              e.preventDefault()
                              cancel(i)
                            }
                          }}
                        />
                        <span>{ext}</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Сохранить имя"
                        title="Сохранить имя"
                        onClick={() => saveName(i, ext)}
                      >
                        <Check />
                      </button>
                      <button
                        type="button"
                        aria-label="Отменить переименование"
                        title="Отменить"
                        onClick={() => cancel(i)}
                      >
                        <X />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="file-info">
                        <span title={filename}>{filename}</span>
                        <small>{size(file.size)}</small>
                      </div>
                      <button
                        type="button"
                        aria-label={'Переименовать ' + filename}
                        title="Переименовать"
                        onClick={() => {
                          onEdit()
                          setName(base)
                          setEditing(i)
                          focusRow(i, 'input')
                          setError('')
                        }}
                      >
                        <Pencil />
                      </button>
                      <button
                        type="button"
                        aria-label={'Заменить ' + filename}
                        title="Заменить"
                        onClick={() => {
                          replaceAt.current = i
                          replacement.current?.click()
                        }}
                      >
                        <RefreshCw />
                      </button>
                      <button
                        type="button"
                        className="remove"
                        aria-label={'Удалить ' + filename}
                        title="Удалить"
                        onClick={() => {
                          update(files.filter((_, idx) => idx !== i))
                          addButton.current?.focus({ preventScroll: true })
                        }}
                      >
                        <Trash2 />
                      </button>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      {error && (
        <p role="alert" className="field-error">
          {error} Список вложений не изменился.
        </p>
      )}
    </div>
  )
}
