import { Alert, AlertDescription, Badge, Button, Card, CardContent, CardHeader, Input, Tabs, TabsList, TabsTrigger } from '@chirag127/oriz-shell'
import { useCallback, useState } from 'react'

type Tab = 'name' | 'slug'

export function AiPanel() {
  const [tab, setTab] = useState<Tab>('name')
  const [desc, setDesc] = useState('')
  const [style, setStyle] = useState<'camel' | 'snake'>('camel')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [names, setNames] = useState<string[]>([])
  const [slug, setSlug] = useState('')
  const [copied, setCopied] = useState('')

  const copy = useCallback(async (v: string) => {
    await navigator.clipboard.writeText(v)
    setCopied(v)
    setTimeout(() => setCopied(''), 1200)
  }, [])

  const run = useCallback(async () => {
    if (!desc.trim()) return
    setBusy(true)
    setErr('')
    setNames([])
    setSlug('')
    try {
      if (tab === 'name') {
        const { suggestName } = await import('../lib/ai')
        setNames(await suggestName(desc, style))
      } else {
        const { suggestSlug } = await import('../lib/ai')
        setSlug(await suggestSlug(desc))
      }
    } catch {
      setErr('AI providers all unreachable. Core converter above still works offline.')
    } finally {
      setBusy(false)
    }
  }, [desc, style, tab])

  return (
    <Card id="ai" className="scroll-mt-4" aria-label="AI naming assistant">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="secondary">optional AI</Badge>
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList aria-label="AI mode">
            <TabsTrigger value="name">name a variable</TabsTrigger>
            <TabsTrigger value="slug">prose to slug</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="min-w-64 flex-1"
            aria-label={tab === 'name' ? 'Describe the variable' : 'Text to slugify'}
            value={desc}
            placeholder={
              tab === 'name'
                ? 'describe what it holds, e.g. "list of overdue invoices for a user"'
                : 'paste a title/sentence to slugify'
            }
            onChange={(e) => setDesc(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
          />
          {tab === 'name' && (
            <div className="inline-flex gap-1" role="group" aria-label="Identifier style">
              <Button
                type="button"
                size="sm"
                variant={style === 'camel' ? 'default' : 'outline'}
                aria-pressed={style === 'camel'}
                onClick={() => setStyle('camel')}
              >
                camel
              </Button>
              <Button
                type="button"
                size="sm"
                variant={style === 'snake' ? 'default' : 'outline'}
                aria-pressed={style === 'snake'}
                onClick={() => setStyle('snake')}
              >
                snake
              </Button>
            </div>
          )}
          <Button type="button" onClick={run} disabled={busy || !desc.trim()}>
            {busy ? 'thinking…' : 'suggest'}
          </Button>
        </div>

        {err && (
          <Alert variant="destructive" role="status">
            <AlertDescription>{err}</AlertDescription>
          </Alert>
        )}

        {names.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {names.map((n) => (
              <li key={n}>
                <Button type="button" variant="outline" size="sm" onClick={() => copy(n)}>
                  <code>{n}</code>
                  <span className="text-xs text-muted-foreground">{copied === n ? 'copied' : 'copy'}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}

        {slug && (
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => copy(slug)}>
              <code>{slug}</code>
              <span className="text-xs text-muted-foreground">{copied === slug ? 'copied' : 'copy'}</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
