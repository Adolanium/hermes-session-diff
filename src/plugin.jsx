import React, { useEffect, useRef, useState } from 'react';
import * as sdk from '@hermes/plugin-sdk';
import { diffRows } from './diff-rows.js';

const css = `
.hsd{height:100%;min-height:0;display:flex;flex-direction:column;color:var(--ui-text-primary,#242424);font:13px/1.5 var(--font-sans,system-ui);container-type:inline-size}
.hsd *{box-sizing:border-box}.hsd button,.hsd select,.hsd input{font:inherit;color:inherit}
.hsd button,.hsd select{border:1px solid var(--ui-stroke-secondary,#d0d0d0);background:var(--ui-surface-background,#fff);border-radius:4px;padding:5px 9px}
.hsd{--hsd-hover:var(--ui-row-hover-background,color-mix(in srgb,currentColor 7%,transparent));--hsd-active:var(--ui-row-active-background,color-mix(in srgb,currentColor 12%,transparent));scrollbar-color:var(--ui-stroke-secondary,#888) transparent;caret-color:currentColor}
.hsd button{cursor:pointer}.hsd button:hover:not(:disabled){background:var(--ui-control-hover-background,color-mix(in srgb,currentColor 7%,transparent))}.hsd button:active:not(:disabled){background:var(--ui-control-active-background,color-mix(in srgb,currentColor 12%,transparent))}.hsd button:disabled{opacity:.5;cursor:default}
.hsd :focus-visible{outline:2px solid var(--ui-text-primary,#242424);outline-offset:2px}.hsd ::selection{background:var(--ui-selection-background,#b9d9fc)}
.hsd header{padding:16px 16px 12px;border-bottom:1px solid var(--ui-stroke-secondary,#ddd)}.hsd h2{font-size:16px;font-weight:600;margin:0}.hsd h3{font-size:14px;margin:0 0 6px}
.hsd .title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.hsd .controls{display:flex;gap:8px;flex-wrap:wrap}.hsd label{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.hsd label span{font-size:11px;color:var(--ui-text-secondary,#555)}
.hsd select{width:100%;min-width:0;text-overflow:ellipsis}.hsd .summary{padding:9px 16px;color:var(--ui-text-secondary,#555);border-bottom:1px solid var(--ui-stroke-secondary,#ddd);font-variant-numeric:tabular-nums}
.hsd .body{min-height:0;flex:1;display:grid;grid-template-columns:minmax(180px,32%) minmax(0,1fr)}.hsd .files{overflow:auto;border-right:1px solid var(--ui-stroke-secondary,#ddd);min-height:0}
.hsd .search{padding:10px}.hsd input{width:100%;padding:6px 8px;background:var(--ui-surface-background,#fff);border:1px solid var(--ui-stroke-secondary,#ccc);border-radius:4px}.hsd input::placeholder{color:var(--ui-text-secondary,#555)}
.hsd .file{display:block;width:100%;text-align:left;border:0;border-radius:0;padding:10px 12px;background:transparent}.hsd .file:hover:not(:disabled),.hsd .history button:hover:not(:disabled){background:var(--hsd-hover)}.hsd .file[aria-pressed=true],.hsd .file[aria-pressed=true]:hover,.hsd .history button[aria-pressed=true],.hsd .history button[aria-pressed=true]:hover{background:var(--hsd-active);color:var(--ui-text-primary,#242424)}
.hsd .file:focus-visible{outline-offset:-2px}.hsd .file[aria-pressed=true] .filename{font-weight:600}.hsd .filemeta .status{text-transform:capitalize}.hsd .filepath{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ui-text-secondary,#555);font-size:11px;margin-top:3px}.hsd .filemeta{justify-content:space-between}
.hsd .filename{font-family:var(--font-mono,monospace);overflow-wrap:anywhere;font-size:12px}.hsd .filemeta{display:flex;gap:7px;flex-wrap:wrap;color:var(--ui-text-secondary,#555);font-size:11px;margin-top:3px}
.hsd .detail{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden}.hsd .detailhead{padding:12px 14px;border-bottom:1px solid var(--ui-stroke-secondary,#ddd)}.hsd .actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:9px}
.hsd .diff{overflow:auto;flex:1;min-height:0;margin:0;padding:0 0 12px;tab-size:4;font:12px/1.8 var(--font-mono,monospace);background:var(--ui-surface-background,#fff)}.hsd .line{display:flex;min-width:max-content;white-space:pre;padding-right:16px}.hsd .lineno{display:inline-block;flex:0 0 4ch;width:4ch;text-align:right;padding-right:1ch;color:var(--ui-text-secondary,#555);user-select:none;font-variant-numeric:tabular-nums}.hsd .linecode{padding-left:10px}.hsd .line.hunk .linecode,.hsd .line.meta .linecode{padding:0 12px}.hsd .line.meta{color:var(--ui-text-secondary,#555)}
.hsd .line.add{background:var(--ui-diff-add-background,color-mix(in srgb,#278344 14%,transparent))}.hsd .line.remove{background:var(--ui-diff-remove-background,color-mix(in srgb,#cc3434 12%,transparent))}.hsd .line.hunk{color:var(--ui-text-secondary,#555);background:var(--hsd-hover);padding:5px 0;margin:0 0 4px}.hsd .line.hunk:not(:first-child){margin-top:12px}
.hsd .empty{padding:28px 20px;max-width:58ch;color:var(--ui-text-secondary,#555)}.hsd .empty p{margin:6px 0 12px}.hsd .notice{padding:9px 16px;font-size:12px;border-bottom:1px solid var(--ui-stroke-secondary,#ddd)}.hsd details p{margin:7px 0;max-width:75ch}.hsd summary{cursor:pointer}
.hsd .history{overflow:auto;max-height:180px;border-bottom:1px solid var(--ui-stroke-secondary,#ddd);padding:10px 12px}.hsd .history p{font-size:11px;margin:0 0 7px}.hsd .history button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;margin-bottom:3px;border-color:transparent;background:transparent;padding:6px 8px}.hsd .history button[aria-pressed=true]{border-color:var(--ui-stroke-secondary,#d0d0d0)}.hsd .historytool{font-weight:500}.hsd .historysource,.hsd .history time{font-size:11px;color:var(--ui-text-secondary,#555)}.hsd .history time{white-space:nowrap;font-variant-numeric:tabular-nums}.hsd .historysource{display:block}.hsd .muted{color:var(--ui-text-secondary,#555)}.hsd .counts{font-family:var(--font-mono,monospace);font-variant-numeric:tabular-nums;display:flex;gap:8px;margin-right:auto}.hsd .detailhead>.filename{font-weight:600}.hsd .comparison{padding:6px 14px;border-bottom:1px solid var(--ui-stroke-secondary,#ddd);font-size:11px;color:var(--ui-text-secondary,#555)}.hsd .history button[aria-pressed=true] .historytool{font-weight:600}
@container(max-width:560px){.hsd .body{grid-template-columns:1fr;grid-template-rows:minmax(100px,32%) minmax(0,1fr)}.hsd .files{border-right:0;border-bottom:1px solid var(--ui-stroke-secondary,#ddd)}.hsd header{padding:12px}.hsd .detailhead{padding:10px}.hsd .controls{gap:6px}}
`;

const PLUGIN_ID = 'hermes-session-diff';
const { host, useValue, usePluginI18n } = sdk;

// Desktop UI text, looked up by dotted key. The redesigned shell says chat for
// session and agent for a profile's backend; REDESIGN holds only those strings.
const EN = {
  name: 'Session changes',
  open: 'Open session changes',
  openFallback: 'Open the Session changes pane from the right sidebar.',
  refresh: 'Refresh',
  sessionLabel: 'Session on this backend',
  sessionSelect: 'Session',
  follow: 'Follow focused chat',
  compare: 'Compare',
  latest: 'Latest run',
  whole: 'Whole session',
  run: (n, when) => `Run ${n} · ${when}`,
  recorderUnavailable: 'The recorder is unavailable on this backend. Turn on Session changes in Capabilities → Plugins, then restart the gateway and retry.',
  changesFailed: 'Could not load recorded changes. Check the gateway connection and retry.',
  otherBackend: 'The focused chat belongs to another backend. Switch to that backend to follow it, or choose a recorded session on this backend.',
  coverage: 'Capture coverage',
  filesChanged: n => `${n} ${n === 1 ? 'file' : 'files'} changed`,
  includesRestored: ' · includes restored files',
  connecting: 'Connecting to the recorder…',
  noCapture: 'No capture for this chat yet',
  noCaptureHint: 'File changes appear here after a run uses a file or terminal tool. Recording starts when the Agent component is enabled.',
  pickRecorded: 'You can also select a recorded session above.',
  retryHint: 'Use Refresh to try again.',
  loadingChanges: 'Loading recorded changes…',
  noScope: 'No recorded changes in this scope',
  noScopeHint: 'Choose Whole session to see earlier runs. Files created before recording started cannot be reconstructed.',
  filter: 'Filter files',
  noMatch: 'No matching files.',
  edits: n => `${n} ${n === 1 ? 'edit' : 'edits'}`,
  observed: 'Observed',
  status: { added: 'added', modified: 'modified', deleted: 'deleted', restored: 'restored' },
  snapshotFailed: 'Could not load this snapshot. It may have expired. Refresh the file list or retry.',
  historyFailed: 'Could not load edit history.',
  copyFailed: 'Could not copy the patch. Select the diff text to copy it manually.',
  loading: 'Loading…',
  copied: 'Copied',
  copy: 'Copy patch',
  hideHistory: 'Hide history',
  history: 'Edit history',
  netDiff: 'Show net diff',
  gap: 'The file changed between recorded edits. This net diff includes intervening changes; use edit history to inspect each captured operation.',
  retryCopy: 'Retry copy',
  retryHistory: 'Retry history',
  latestOps: n => `Latest ${n} captured operations`,
  recordedEdit: 'Recorded edit',
  netLabel: 'Net diff · before first edit → after last edit',
  retry: 'Retry',
  loadingDiff: 'Loading diff…',
  fileDiff: 'File diff',
  matches: 'The file matches its original contents. Edit history still contains the intermediate changes.'
};
const REDESIGN = {
  en: {
    name: 'Chat changes',
    open: 'Open chat changes',
    openFallback: 'Open the Chat changes pane from the right sidebar.',
    sessionLabel: 'Chat on this agent',
    sessionSelect: 'Chat',
    whole: 'Whole chat',
    recorderUnavailable: 'The recorder is unavailable for this agent. Turn on Session changes in Hermes Market → Plugins, then restart Hermes and retry.',
    changesFailed: 'Could not load recorded changes. Check the connection and retry.',
    otherBackend: 'The focused chat belongs to another agent. Switch to that agent to follow it, or choose a recorded chat for this one.',
    pickRecorded: 'You can also select a recorded chat above.',
    noScopeHint: 'Choose Whole chat to see earlier runs. Files created before recording started cannot be reconstructed.'
  }
};

let i18n = null;
function english(key, args) {
  const value = String(key).split('.').reduce((node, part) => node && typeof node === 'object' ? node[part] : undefined, EN);
  if (typeof value === 'function') return value(...args);
  return typeof value === 'string' ? value : key;
}
function tr(key, ...args) { return i18n ? i18n.t(key, ...args) : english(key, args); }
function useTr() {
  const t = typeof usePluginI18n === 'function' ? usePluginI18n(PLUGIN_ID) : null;
  return t && i18n ? t : tr;
}

const date = seconds => new Date(seconds * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const basename = path => path.split(/[\\/]/).pop();
const emptyAtom = { get: () => null, subscribe: () => () => {}, listen: () => () => {} };

export function SessionChanges({ ctx }) {
  const t = useTr();
  const focused = useValue(host.state.focusedStoredSessionId || host.state.activeSessionId);
  const runtime = useValue(host.state.focusedSessionId || host.state.activeSessionId);
  const profile = useValue(host.state.profile);
  const gateway = useValue(host.state.gateway);
  const connection = useValue(host.state.connectionId || emptyAtom);
  const owner = useValue(host.state.focusedSessionOwner || emptyAtom);
  const [sessions, setSessions] = useState([]);
  const [chosen, setChosen] = useState('');
  const [scope, setScope] = useState('latest');
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState('');
  const [filter, setFilter] = useState('');
  const [sessionError, setSessionError] = useState('');
  const [changesError, setChangesError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const generation = useRef(0);
  const otherBackend = owner && (owner.profile !== profile || (connection && owner.connectionId !== connection));
  const session = chosen || (!otherBackend && sessions.find(s => s.session === focused || s.session === runtime)?.session) || '';

  useEffect(() => { setChosen(''); setScope('latest'); setData(null); setSelected(''); setSessions([]); }, [profile, connection, focused, runtime]);
  useEffect(() => {
    let gone = false;
    let timer;
    async function refresh() {
      try {
        const response = await ctx.rest('/sessions', { timeoutMs: 10000 });
        if (!gone) { setSessions(response.sessions); setSessionError(''); }
      } catch { if (!gone) setSessionError(tr('recorderUnavailable')); }
      finally { if (!gone) { setLoading(false); timer = setTimeout(refresh, 4000); } }
    }
    setLoading(true); refresh();
    return () => { gone = true; clearTimeout(timer); };
  }, [ctx, profile, connection, gateway, focused, runtime, tick]);

  useEffect(() => {
    const current = ++generation.current;
    let timer;
    let gone = false;
    setData(null);
    setChangesError('');
    if (!session) return;
    async function refresh() {
      try {
        const response = await ctx.rest(`/changes?session=${encodeURIComponent(session)}&run=${encodeURIComponent(scope)}`, { timeoutMs: 10000 });
        if (!gone && current === generation.current) {
          setData(response);
          setSelected(previous => response.files.some(f => f.path === previous) ? previous : response.files[0]?.path || '');
          setChangesError('');
        }
      } catch { if (!gone) setChangesError(tr('changesFailed')); }
      finally { if (!gone) timer = setTimeout(refresh, 2500); }
    }
    refresh();
    return () => { gone = true; clearTimeout(timer); };
  }, [ctx, session, scope, profile, connection, gateway, tick]);

  const file = data?.files.find(f => f.path === selected);
  const files = data?.files.filter(f => f.path.toLowerCase().includes(filter.toLowerCase())) || [];
  return <section className="hsd" aria-label={t('name')}>
    <style>{css}</style>
    <header><div className="title"><h2>{t('name')}</h2><button onClick={() => setTick(n => n + 1)}>{t('refresh')}</button></div>
      <div className="controls"><label><span>{t('sessionLabel')}</span><select aria-label={t('sessionSelect')} value={chosen} onChange={e => { setChosen(e.target.value); setScope('latest'); }}>
        <option value="">{t('follow')}</option>{sessions.map(s => <option key={s.session} value={s.session}>{date(s.updated)} · {s.session.slice(0, 12)}</option>)}
      </select></label><label><span>{t('compare')}</span><select aria-label={t('compare')} value={scope} onChange={e => setScope(e.target.value)}>
        <option value="latest">{t('latest')}</option><option value="all">{t('whole')}</option>
        {data?.runs.map((r, i) => <option key={r.run} value={r.run}>{t('run', data.runs.length - i, date(r.started))}</option>)}
      </select></label></div>
    </header>
    {sessionError && <div className="notice" role="alert">{sessionError}</div>}
    {changesError && <div className="notice" role="alert">{changesError}</div>}
    {otherBackend && !chosen && <div className="notice">{t('otherBackend')}</div>}
    {data?.notes.length > 0 && <details className="notice"><summary>{t('coverage')}</summary>{data.notes.map(n => <p key={n}>{n}</p>)}</details>}
    {data && <div className="summary" role="status">{t('filesChanged', data.files.length)}{data.files.some(f => f.status === 'restored') ? t('includesRestored') : ''}</div>}
    {!session ? <div className="empty"><h3>{loading ? t('connecting') : t('noCapture')}</h3><p>{t('noCaptureHint')}</p>{sessions.length > 0 && <p>{t('pickRecorded')}</p>}</div>
      : !data ? <div className="empty" role="status">{changesError ? t('retryHint') : t('loadingChanges')}</div>
      : !data.files.length ? <div className="empty"><h3>{t('noScope')}</h3><p>{t('noScopeHint')}</p></div>
      : <div className="body"><div className="files"><div className="search"><input aria-label={t('filter')} placeholder={t('filter')} value={filter} onChange={e => setFilter(e.target.value)} /></div>
          {files.map(f => <button className="file" key={f.path} aria-pressed={f.path === selected} onClick={() => setSelected(f.path)} title={f.path}>
            <div className="filename">{basename(f.path)}</div><div className="filemeta"><span className="status">{t(`status.${f.status}`)}</span><span>{t('edits', f.edits)}</span>{f.observed && <span>{t('observed')}</span>}</div>
            <div className="filepath">{f.path.slice(0, -basename(f.path).length)}</div>
          </button>)}{!files.length && <p className="empty">{t('noMatch')}</p>}
        </div>{file && <FileDetail key={`${connection}:${profile}:${session}:${scope}:${file.path}`} ctx={ctx} session={session} file={file} />}</div>}
  </section>;
}

function FileDetail({ ctx, session, file }) {
  const t = useTr();
  const [diff, setDiff] = useState(null);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [copyError, setCopyError] = useState('');
  const [history, setHistory] = useState(null);
  const [event, setEvent] = useState(null);
  const [copied, setCopied] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let gone = false;
    setDiff(null); setError(''); setCopyError(''); setCopied(false);
    ctx.rest(`/diff?session=${encodeURIComponent(session)}&first=${event || file.first_id}&last=${event || file.last_id}`, { timeoutMs: 10000 })
      .then(value => { if (!gone) setDiff(value); })
      .catch(() => { if (!gone) setError(tr('snapshotFailed')); });
    return () => { gone = true; };
  }, [ctx, session, file.first_id, file.last_id, event, retry]);
  useEffect(() => { setHistory(null); }, [file.last_id]);
  async function loadHistory() {
    if (history) { setHistory(null); return; }
    try {
      const response = await ctx.rest(`/history?session=${encodeURIComponent(session)}&first=${file.first_id}&last=${file.last_id}`);
      setHistory(response.history);
      setHistoryError('');
    } catch { setHistoryError(tr('historyFailed')); }
  }
  async function copy() {
    try {
      if (!await ctx.os.writeClipboard(diff.patch)) throw new Error('Clipboard unavailable');
      setCopied(true);
      setCopyError('');
    } catch { setCopyError(tr('copyFailed')); }
  }
  const operation = history?.find(item => item.id === event);
  return <div className="detail"><div className="detailhead"><div className="filename">{basename(file.path)}</div><div className="filepath" title={file.path}>{file.path}</div>
    <div className="actions"><span className="counts">{diff ? <><span>+{diff.added}</span><span>−{diff.removed}</span></> : t('loading')}</span>
      <button onClick={copy} disabled={!diff?.patch}>{copied ? t('copied') : t('copy')}</button><button onClick={loadHistory}>{history ? t('hideHistory') : t('history')}</button>
      {event && <button onClick={() => setEvent(null)}>{t('netDiff')}</button>}
    </div></div>
    {file.gap && <div className="notice">{t('gap')}</div>}
    {copyError && <div className="notice" role="alert">{copyError} <button onClick={copy}>{t('retryCopy')}</button></div>}
    {historyError && <div className="notice" role="alert">{historyError} <button onClick={loadHistory}>{t('retryHistory')}</button></div>}
    {history && <div className="history" aria-label={t('history')}><p className="muted">{t('latestOps', history.length)}</p>{history.map(item => <button key={item.id} aria-label={`${date(item.created)} · ${item.tool} · ${item.source}`} aria-pressed={event === item.id} onClick={() => setEvent(item.id)}><span><span className="historytool">{item.tool}</span><span className="historysource">{item.source}</span></span><time dateTime={new Date(item.created * 1000).toISOString()}>{date(item.created)}</time></button>)}</div>}
    <div className="comparison">{event ? `${t('recordedEdit')}${operation ? ` · ${date(operation.created)}` : ''}` : t('netLabel')}</div>
    {error ? <div className="empty" role="alert"><p>{error}</p><button onClick={() => setRetry(n => n + 1)}>{t('retry')}</button></div>
      : !diff ? <div className="empty" role="status">{t('loadingDiff')}</div>
      : diff.patch ? <pre className="diff" tabIndex="0" aria-label={t('fileDiff')}>{diffRows(diff.patch).map((row, i) => <span key={i} className={`line ${row.kind}`}>
        {row.kind !== 'hunk' && row.kind !== 'meta' && <><span className="lineno" aria-hidden="true">{row.before ?? ''}</span><span className="lineno" aria-hidden="true">{row.after ?? ''}</span></>}<span className="linecode">{row.text || ' '}</span>
      </span>)}</pre>
      : <div className="empty">{diff.note || t('matches')}</div>}
  </div>;
}

export default {
  id: PLUGIN_ID, name: 'Session changes', defaultEnabled: false,
  register(ctx) {
    i18n = ctx.i18n && typeof ctx.i18n.register === 'function' && typeof ctx.i18n.t === 'function' ? ctx.i18n : null;
    if (i18n) {
      const dispose = i18n.register({ en: EN }, { redesign: REDESIGN });
      if (typeof dispose === 'function' && typeof ctx.onDispose === 'function') ctx.onDispose(dispose);
    }
    if (typeof ctx.onDispose === 'function') ctx.onDispose(() => { i18n = null; });
    ctx.register({ id: 'pane', area: 'panes', title: tr('name'), data: { placement: 'right', width: '680px' }, render: () => <SessionChanges ctx={ctx} /> });
    ctx.register({ id: 'open', area: 'palette', data: { id: 'hermes-session-diff.open', label: tr('open'), keywords: ['diff', 'files', 'changes', 'session', 'chat'], run: () => {
      if (typeof host.openWorkspace === 'function') host.openWorkspace('hermes-session-diff:viewer', { title: tr('name'), render: () => <SessionChanges ctx={ctx} /> });
      else host.notify({ kind: 'info', message: tr('openFallback') });
    } } });
  }
};
