import { Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, Label, Textarea, cn } from '@chirag127/oriz-shell'
import { useCallback, useRef, useState } from 'react'
import { CASES, type CaseId, convertLines } from '../lib/cases'
import { AiPanel } from './AiPanel'

const SAMPLE = 'getUserProfile\nHTTP_response_code\nmy-awesome-project\nParse XML File 2'

type Mode = 'block' | 'lines'

export default function Converter() {
  const [input, setInput] = useState(SAMPLE)
  const [mode, setMode] = useState<Mode>('lines')
  const [copied, setCopied] = useState<CaseId | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const transform = useCallback(
    (fn: (s: string) => string) => (mode === 'lines' ? convertLines(input, fn) : fn(input)),
    [input, mode],
  )

  const copy = useCallback(async (id: CaseId, value: string) => {
    await navigator.clipboard.writeText(value)
    setCopied(id)
    setTimeout(() => setCopied(null), 1200)
  }, [])

  const loadFile = useCallback(async (file: File) => {
    setInput(await file.text())
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const f = e.dataTransfer.files?.[0]
      if (f) loadFile(f)
    },
    [loadFile],
  )

  return (
    <div className="mt-5 grid gap-5" id="converter">
      <Card
        className={cn('relative', dragging && 'outline-2 outline-dashed outline-ring')}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <Label htmlFor="cx-src">Source text</Label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex gap-1" role="group" aria-label="Conversion granularity">
              <Button
                type="button"
                size="sm"
                variant={mode === 'lines' ? 'default' : 'outline'}
                aria-pressed={mode === 'lines'}
                onClick={() => setMode('lines')}
              >
                per line
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === 'block' ? 'default' : 'outline'}
                aria-pressed={mode === 'block'}
                onClick={() => setMode('block')}
              >
                whole block
              </Button>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
              Load file
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setInput('')} disabled={!input}>
              Clear
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,.json,.js,.ts,.py,text/*"
              hidden
              aria-label="Load a text file"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) loadFile(f)
              }}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            id="cx-src"
            className="min-h-28 resize-y font-mono"
            value={input}
            spellCheck={false}
            placeholder="Type, paste, or drop a text file…"
            onChange={(e) => setInput(e.target.value)}
            rows={5}
          />
        </CardContent>
        {dragging && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-xl bg-background/85 font-semibold">
            Drop to load
          </div>
        )}
      </Card>

      <section
        className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]"
        aria-label="Converted output"
      >
        {CASES.map((c) => {
          const value = input ? transform(c.fn) : ''
          return (
            <Card key={c.id} id={`case-${c.id}`} size="sm" className="min-w-0 scroll-mt-4">
              <CardHeader>
                <CardTitle>
                  <h3>{c.label}</h3>
                </CardTitle>
                <CardDescription>{c.hint}</CardDescription>
                <CardAction>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!value}
                    onClick={() => copy(c.id, value)}
                    aria-label={`Copy ${c.label}`}
                  >
                    {copied === c.id ? 'copied' : 'copy'}
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                <output className="block min-h-10 rounded-md bg-muted px-3 py-2 font-mono text-sm break-words whitespace-pre-wrap">
                  {value || <span className="text-muted-foreground">—</span>}
                </output>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <AiPanel />
    </div>
  )
}
