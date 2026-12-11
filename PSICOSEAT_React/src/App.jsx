import React, { useMemo, useState } from 'react';
import {
  Activity, ArrowDownToLine, Bell, BookOpen, Building2, CalendarDays,
  ChartNoAxesCombined, Check, ChevronDown, ClipboardList, Clock3, FileText,
  Filter, HeartHandshake, Home, LayoutDashboard, LockKeyhole, LogOut,
  Menu, Plus, Search, Settings, ShieldCheck, Users, X, BriefcaseBusiness,
  Mail, CircleAlert, Eye, UserRound, ChevronRight
} from 'lucide-react';

const initialProspects = [
  { id: 1, name: 'Organización de ejemplo Norte', type: 'Empresa', country: 'Colombia', scope: 'Nacional', mesa: 'Gestión empresarial', relevance: 'Alta', status: 'Contactada', contact: 'contacto@ejemplo.org', channel: 'Correo' },
  { id: 2, name: 'Fundación de ejemplo Andina', type: 'Fundación', country: 'Colombia', scope: 'Nacional', mesa: 'Servicios sociales', relevance: 'Media', status: 'Identificada', contact: '601 000 0000', channel: 'Teléfono' },
  { id: 3, name: 'Instituto de ejemplo Global', type: 'Institución', country: 'México', scope: 'Internacional', mesa: 'Tecnologías', relevance: 'Alta', status: 'Con respuesta', contact: 'info@instituto.test', channel: 'Correo' },
  { id: 4, name: 'Red de ejemplo Técnica', type: 'Asociación', country: 'Colombia', scope: 'Nacional', mesa: 'Tecnologías', relevance: 'Baja', status: 'Vinculada', contact: 'red.test', channel: 'Sitio web' },
];
const initialTasks = [
  { id: 1, org: 'Organización de ejemplo Norte', date: '2026-12-09', owner: 'Administrador', status: 'Pendiente', result: '' },
  { id: 2, org: 'Fundación de ejemplo Andina', date: '2026-12-15', owner: 'Administrador', status: 'Pendiente', result: '' },
  { id: 3, org: 'Instituto de ejemplo Global', date: '2026-12-10', owner: 'Administrador', status: 'Realizada', result: 'Se recibió respuesta inicial.' },
];
const roles = ['Administrador', 'Profesional psicosocial', 'Coordinador', 'Metodólogo'];
const navGroups = [
  { title: 'GENERAL', items: [{ id: 'home', label: 'Panel principal', icon: LayoutDashboard }] },
  { title: 'MÓDULO A · PSICOSOCIAL', items: [
    { id: 'attention', label: 'Nueva atención', icon: Plus, roles: ['Profesional psicosocial'] },
    { id: 'learners', label: 'Aprendices e historial', icon: Users, roles: ['Profesional psicosocial'] },
    { id: 'statsA', label: 'Estadísticas psicosociales', icon: ChartNoAxesCombined, roles: ['Coordinador'] },
  ]},
  { title: 'MÓDULO B · MESAS SECTORIALES', items: [
    { id: 'prospects', label: 'Organizaciones', icon: Building2, roles: ['Administrador', 'Metodólogo'] },
    { id: 'communications', label: 'Comunicaciones', icon: Mail, roles: ['Administrador'] },
    { id: 'tasks', label: 'Próximos contactos', icon: CalendarDays, roles: ['Administrador'] },
    { id: 'statsB', label: 'Indicadores de vinculación', icon: ChartNoAxesCombined, roles: ['Coordinador'] },
  ]},
  { title: 'ADMINISTRACIÓN', items: [
    { id: 'security', label: 'Perfiles y permisos', icon: ShieldCheck, roles: ['Administrador'] },
    { id: 'audit', label: 'Auditoría', icon: ClipboardList, roles: ['Administrador'] },
  ]}
];
const statusClass = s => s.toLowerCase().replaceAll(' ', '-');

function App() {
  const [page, setPage] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [sessionUser, setSessionUser] = useState(() => { try { return JSON.parse(localStorage.getItem('psicoseat_session') || 'null'); } catch { return null; } });
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [loginForm, setLoginForm] = useState({ documento: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ nombres: '', apellidos: '', tipoDocumento: 'CC', documento: '', correo: '', role: 'Profesional psicosocial', password: '', confirmPassword: '' });
  const [role, setRole] = useState(() => { try { return JSON.parse(localStorage.getItem('psicoseat_session') || 'null')?.role || 'Profesional psicosocial'; } catch { return 'Profesional psicosocial'; } });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prospects, setProspects] = useState(initialProspects);
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState('');
  const [filterMesa, setFilterMesa] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [modal, setModal] = useState('');
  const [selectedOrg, setSelectedOrg] = useState(initialProspects[0]);
  const [toast, setToast] = useState('');
  const [attentionSaved, setAttentionSaved] = useState(false);
  const [attentionForm, setAttentionForm] = useState({ document: '', learner: '', date: '2026-12-11', reason: '', notes: '' });
  const [learnerQuery, setLearnerQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [newOrg, setNewOrg] = useState({ name: '', type: 'Empresa', country: 'Colombia', contact: '', channel: 'Correo' });
  const [newTask, setNewTask] = useState({ org: initialProspects[0].name, date: '2026-12-18', owner: 'Administrador' });

  const visibleNav = navGroups.map(g => ({...g, items: g.items.filter(i => !i.roles || i.roles.includes(role))})).filter(g => g.items.length);
  const filteredProspects = useMemo(() => prospects.filter(p =>
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.country.toLowerCase().includes(search.toLowerCase())) &&
    (filterMesa === 'Todas' || p.mesa === filterMesa) &&
    (filterStatus === 'Todos' || p.status === filterStatus)
  ), [prospects, search, filterMesa, filterStatus]);

  const notify = msg => { setToast(msg); window.setTimeout(() => setToast(''), 2800); };
  const hashPassword = async password => {
    const bytes = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
  };
  const readAccounts = () => { try { return JSON.parse(localStorage.getItem('psicoseat_accounts') || '[]'); } catch { return []; } };
  const submitRegistration = async e => {
    e.preventDefault(); setAuthError('');
    if (registerForm.password.length < 8) return setAuthError('La contraseña debe tener mínimo 8 caracteres.');
    if (registerForm.password !== registerForm.confirmPassword) return setAuthError('Las contraseñas no coinciden.');
    if (!registerForm.nombres.trim() || !registerForm.apellidos.trim() || !registerForm.documento.trim() || !registerForm.correo.trim()) return setAuthError('Completa todos los datos solicitados.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.correo.trim())) return setAuthError('Escribe un correo electrónico válido.');
    setAuthBusy(true);
    try {
      const accounts = readAccounts();
      const documento = registerForm.documento.trim();
      if (accounts.some(a => String(a.documento || '') === documento)) { setAuthError('Ya existe una cuenta registrada con ese número de documento.'); return; }
      if (accounts.some(a => String(a.correo || '').toLowerCase() === registerForm.correo.trim().toLowerCase())) { setAuthError('Ya existe una cuenta registrada con ese correo electrónico.'); return; }
      const account = { nombres: registerForm.nombres.trim(), apellidos: registerForm.apellidos.trim(), tipoDocumento: registerForm.tipoDocumento, documento, correo: registerForm.correo.trim().toLowerCase(), passwordHash: await hashPassword(registerForm.password), role: roles.includes(registerForm.role) ? registerForm.role : 'Profesional psicosocial' };
      localStorage.setItem('psicoseat_accounts', JSON.stringify([...accounts, account]));
      setLoginForm({ documento, password: '' }); setRegisterForm({ nombres: '', apellidos: '', tipoDocumento: 'CC', documento: '', correo: '', role: 'Profesional psicosocial', password: '', confirmPassword: '' });
      setAuthMode('login'); setAuthError(''); setAuthNotice('Cuenta creada correctamente. Ahora puedes iniciar sesión.');
    } catch { setAuthError('No fue posible crear la cuenta en este navegador.'); }
    finally { setAuthBusy(false); }
  };
  const submitLogin = async e => {
    e.preventDefault(); setAuthError(''); setAuthNotice(''); setAuthBusy(true);
    try {
      const documento = loginForm.documento.trim();
      const account = readAccounts().find(a => String(a.documento || '') === documento);
      if (!account || account.passwordHash !== await hashPassword(loginForm.password)) { setAuthError('Cédula o contraseña incorrectas.'); return; }
      const user = { nombres: account.nombres, apellidos: account.apellidos, documento: account.documento, role: account.role || 'Profesional psicosocial' };
      localStorage.setItem('psicoseat_session', JSON.stringify(user)); setSessionUser(user); setRole(user.role); setPage('home');
    } catch { setAuthError('No fue posible iniciar sesión en este navegador.'); }
    finally { setAuthBusy(false); }
  };
  const logout = () => { localStorage.removeItem('psicoseat_session'); setSessionUser(null); setLoginForm({ documento: '', password: '' }); setAuthMode('login'); setPage('home'); };
  const go = id => { setPage(id); setMobileOpen(false); setSearch(''); };
  const pageTitles = {
    home: ['Panel principal', 'Resumen general de la plataforma'],
    attention: ['Nueva atención psicosocial', 'Registro inicial · Módulo A'],
    learners: ['Aprendices e historial', 'Búsqueda y consulta de antecedentes · Módulo A'],
    statsA: ['Estadísticas psicosociales', 'Indicadores filtrables de atención · Módulo A'],
    prospects: ['Organizaciones prospecto', 'Registro, clasificación y seguimiento · Módulo B'],
    communications: ['Comunicaciones', 'Preparación de borradores de acercamiento · Módulo B'],
    tasks: ['Próximos contactos', 'Agenda y seguimiento de gestiones · Módulo B'],
    statsB: ['Indicadores de vinculación', 'Resumen por Mesa Sectorial y período · Módulo B'],
    security: ['Perfiles y permisos', 'Administración de acceso por roles'],
    audit: ['Bitácora de auditoría', 'Trazabilidad de eventos del sistema'],
  };

  const addProspect = e => {
    e.preventDefault();
    if (!newOrg.name.trim() || !newOrg.contact.trim()) return notify('Completa el nombre y al menos un medio de contacto.');
    const duplicate = prospects.some(p => p.name.toLowerCase() === newOrg.name.trim().toLowerCase() && p.country === newOrg.country);
    if (duplicate && !window.confirm('Ya existe una organización con el mismo nombre y país. ¿Deseas continuar?')) return;
    const p = { id: Date.now(), name: newOrg.name.trim(), type: newOrg.type, country: newOrg.country, scope: 'Nacional', mesa: 'Sin asignar', relevance: 'Pendiente', status: 'Identificada', contact: newOrg.contact, channel: newOrg.channel };
    setProspects(prev => [p, ...prev]); setNewOrg({ name: '', type: 'Empresa', country: 'Colombia', contact: '', channel: 'Correo' }); setModal(''); notify('Organización registrada en el listado.');
  };
  const updateProspect = (id, patch) => setProspects(prev => prev.map(p => p.id === id ? {...p, ...patch} : p));
  const exportCsv = () => {
    const rows = [['Organización','Tipo','País','Ámbito','Mesa sectorial','Pertinencia','Estado','Contacto'], ...filteredProspects.map(p => [p.name,p.type,p.country,p.scope,p.mesa,p.relevance,p.status,p.contact])];
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8;'})); a.download = 'PSICOSEAT_organizaciones.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  const addTask = e => { e.preventDefault(); setTasks(prev => [{id:Date.now(), ...newTask, status:'Pendiente', result:''}, ...prev]); setModal(''); notify('Próximo contacto programado.'); };
  const completeTask = id => { const result = window.prompt('Escribe el resultado del seguimiento:'); if (!result?.trim()) return; setTasks(prev => prev.map(t => t.id === id ? {...t,status:'Realizada',result:result.trim()} : t)); notify('Tarea cerrada y resultado conservado.'); };
  const openDraft = org => { setSelectedOrg(org); setDraft(`Buen día,\\n\\nNos comunicamos en representación de la Mesa Sectorial ${org.mesa} para presentar una invitación de acercamiento a ${org.name}.\\n\\nQuedamos atentos a su respuesta.\\n\\nCordialmente,\\nEquipo PSICOSEAT`); setModal('draft'); };
  const saveAttention = e => { e.preventDefault(); if (!attentionForm.document || !attentionForm.learner || !attentionForm.reason || !attentionForm.notes) return notify('Completa todos los campos obligatorios.'); if (attentionForm.date > '2026-12-11') return notify('La fecha no puede ser futura.'); setAttentionSaved(true); notify('Atención guardada en la demostración.'); };

  const Header = () => <header className="topbar">
    <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={20}/></button>
    <div className="crumb"><span>PSICOSEAT</span><ChevronRight size={14}/><b>{pageTitles[page]?.[0]}</b></div>
    <div className="top-actions"><button className="icon-btn notification" onClick={() => go('tasks')} aria-label="Notificaciones"><Bell size={18}/><i/></button><div className="user-chip"><div className="avatar">{role[0]}</div><div><b>{sessionUser?.nombres || role}</b><small>{role}</small></div><ChevronDown size={15}/></div></div>
  </header>;

  const Sidebar = () => <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
    <div className="brand"><div className="brand-mark"><HeartHandshake size={23}/></div><div><strong>PSICOSEAT</strong><small>GESTIÓN INSTITUCIONAL</small></div><button className="close-sidebar" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
    <div className="workspace"><span className="workspace-dot"/><div><b>Plataforma principal</b><small>Entorno de trabajo</small></div></div>
    <nav>{visibleNav.map(group => <section className="nav-group" key={group.title}><p>{group.title}</p>{group.items.map(item => { const Icon=item.icon; return <button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>go(item.id)}><Icon size={18}/><span>{item.label}</span>{page===item.id && <i/>}</button>})}</section>)}</nav>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><BookOpen size={17}/></div><b>Centro de ayuda</b><small>Consulta la guía de uso de la plataforma.</small></div><button className="logout" onClick={logout}><LogOut size={17}/> Cerrar sesión</button><small className="version">PSICOSEAT · Prototipo UI 1.0</small></div>
  </aside>;

  const Stat = ({label,value,detail,icon:Icon,tone='blue'}) => <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>;
  const SectionHead = ({title,sub,action}) => <div className="section-head"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>;
  const Badge = ({children}) => <span className={`badge ${statusClass(String(children))}`}>{children}</span>;

  const Home = () => <><div className="welcome"><div><div className="eyebrow"><span/> SISTEMA INTEGRAL DE CONTROL Y SEGUIMIENTO</div><h1>Bienvenido a <em>PSICOSEAT</em></h1><p>Gestiona la información institucional desde un solo lugar, con módulos separados y acceso según tu perfil.</p><div className="welcome-actions"><button className="btn btn-primary" onClick={()=>go(role==='Profesional psicosocial'?'attention':role==='Metodólogo'?'prospects':role==='Coordinador'?'statsA':'prospects')}>Ir a mi módulo <ChevronRight size={16}/></button><span><ShieldCheck size={15}/> Acceso protegido por roles</span></div></div><div className="welcome-art"><div className="art-circle c1"/><div className="art-circle c2"/><div className="art-card"><HeartHandshake size={34}/><b>Gestión conectada</b><span>Personas · Organizaciones · Seguimiento</span></div></div></div>
    <SectionHead title="Resumen general" sub="Vista de demostración con registros ilustrativos."/>
    <div className="stats-grid"><Stat label="Atenciones registradas" value="128" detail="Módulo A · ejemplo" icon={HeartHandshake}/><Stat label="Aprendices consultados" value="86" detail="Módulo A · ejemplo" icon={Users} tone="teal"/><Stat label="Organizaciones prospecto" value={prospects.length} detail="Módulo B · datos de muestra" icon={Building2} tone="violet"/><Stat label="Contactos pendientes" value={tasks.filter(t=>t.status==='Pendiente').length} detail="Agenda de seguimiento" icon={CalendarDays} tone="amber"/></div>
    <div className="module-grid"><div className="module-card module-a"><div className="module-top"><div className="module-icon"><HeartHandshake size={21}/></div><Badge>MÓDULO A</Badge></div><h3>Atenciones Psicosociales</h3><p>Registro de atención inicial, consulta de antecedentes, seguimientos cronológicos e indicadores estadísticos.</p><div className="module-footer"><span>Profesional psicosocial · Coordinador</span><button onClick={()=>role==='Profesional psicosocial'?go('attention'):role==='Coordinador'?go('statsA'):notify('Tu perfil no tiene acceso a las funciones de este módulo.')}>Abrir módulo <ChevronRight size={16}/></button></div></div><div className="module-card module-b"><div className="module-top"><div className="module-icon"><Building2 size={21}/></div><Badge>MÓDULO B</Badge></div><h3>Mesas Sectoriales</h3><p>Gestión de organizaciones, categorización, comunicaciones, vinculación, próximos contactos e indicadores.</p><div className="module-footer"><span>Administrador · Metodólogo · Coordinador</span><button onClick={()=>role==='Coordinador'?go('statsB'):['Administrador','Metodólogo'].includes(role)?go('prospects'):notify('Tu perfil no tiene acceso a las funciones de este módulo.')}>Abrir módulo <ChevronRight size={16}/></button></div></div></div>
    <div className="bottom-grid"><div className="panel"><SectionHead title="Próximos contactos" sub="Tareas de seguimiento más recientes" action={<button className="text-btn" onClick={()=>go('tasks')}>Ver agenda <ChevronRight size={14}/></button>}/><div className="compact-list">{tasks.slice(0,3).map(t=><div className="compact-row" key={t.id}><div className="date-tile"><b>{t.date.slice(8,10)}</b><small>{new Date(t.date+'T12:00:00').toLocaleDateString('es-CO',{month:'short'})}</small></div><div className="grow"><b>{t.org}</b><small>Responsable: {t.owner}</small></div><Badge>{t.status}</Badge></div>)}</div></div><div className="panel note-panel"><div className="note-icon"><LockKeyhole size={20}/></div><h3>Confidencialidad primero</h3><p>Los antecedentes psicosociales deben permanecer aislados del módulo de organizaciones y de los perfiles no autorizados.</p><span>Principio de acceso por roles · RBAC</span></div></div>
  </>;

  const Attention = () => <><div className="privacy-banner"><LockKeyhole size={18}/><div><b>Información confidencial</b><span>Los datos de atención solo deben ser consultados por perfiles autorizados del Módulo A.</span></div></div><div className="panel form-panel"><SectionHead title="Datos de la atención" sub="Los campos marcados con * son obligatorios."/><form onSubmit={saveAttention}><div className="form-grid"><label>Documento del aprendiz *<input value={attentionForm.document} onChange={e=>setAttentionForm({...attentionForm,document:e.target.value})} placeholder="Número de documento" required/></label><label>Nombre del aprendiz *<input value={attentionForm.learner} onChange={e=>setAttentionForm({...attentionForm,learner:e.target.value})} placeholder="Nombre completo" required/></label><label>Fecha de atención *<input type="date" value={attentionForm.date} max="2026-12-11" onChange={e=>setAttentionForm({...attentionForm,date:e.target.value})} required/></label><label>Profesional responsable<input value="Usuario autenticado" disabled/><small>La autoría se asigna automáticamente.</small></label><label className="full">Motivo de consulta *<textarea rows="3" value={attentionForm.reason} onChange={e=>setAttentionForm({...attentionForm,reason:e.target.value})} placeholder="Registra el motivo de consulta..." required/></label><label className="full">Observaciones *<textarea rows="5" value={attentionForm.notes} onChange={e=>setAttentionForm({...attentionForm,notes:e.target.value})} placeholder="Registra las observaciones de la atención..." required/></label></div><div className="form-actions"><span><ShieldCheck size={15}/> Registro con trazabilidad de autoría.</span><button className="btn btn-primary" type="submit"><Check size={16}/> Guardar atención</button></div></form>{attentionSaved&&<div className="success-inline"><Check size={17}/> Atención registrada en el estado local de esta demostración.</div>}</div></>;

  const Learners = () => <><div className="search-large"><Search size={19}/><input value={learnerQuery} onChange={e=>setLearnerQuery(e.target.value)} placeholder="Buscar por número de documento o nombre del aprendiz..."/><button className="btn btn-primary" onClick={()=>notify(learnerQuery?'Búsqueda de demostración ejecutada.':'Escribe un documento o nombre para buscar.')}>Buscar</button></div><div className="empty-state panel"><div className="empty-icon"><Users size={28}/></div><h3>Consulta de aprendices</h3><p>Conecta este buscador al padrón institucional para consultar coincidencias y visualizar la historia consolidada de atenciones y seguimientos en orden cronológico.</p><div className="empty-hint"><LockKeyhole size={15}/> La información de esta sección requiere autorización del Módulo A.</div></div></>;

  const Prospects = () => <><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar organización o país..."/></div><div className="filter-control"><Filter size={16}/><select value={filterMesa} onChange={e=>setFilterMesa(e.target.value)}><option>Todas</option>{[...new Set(prospects.map(p=>p.mesa))].map(x=><option key={x}>{x}</option>)}</select></div><div className="filter-control"><select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}><option>Todos</option>{['Identificada','Contactada','Con respuesta','Pendiente de respuesta','Vinculada'].map(x=><option key={x}>{x}</option>)}</select></div><button className="btn btn-primary" onClick={()=>setModal('org')}><Plus size={16}/> Nueva organización</button></div><div className="table-panel panel"><div className="table-heading"><div><b>Listado de organizaciones</b><small>{filteredProspects.length} registros encontrados · muestra ilustrativa</small></div><button className="btn btn-outline" onClick={exportCsv}><ArrowDownToLine size={16}/> Exportar CSV</button></div><div className="table-wrap"><table><thead><tr><th>ORGANIZACIÓN</th><th>TIPO / PAÍS</th><th>MESA SECTORIAL</th><th>PERTINENCIA</th><th>ESTADO</th><th></th></tr></thead><tbody>{filteredProspects.map(p=><tr key={p.id}><td><b>{p.name}</b><small>{p.contact}</small></td><td>{p.type}<small>{p.country} · {p.scope}</small></td><td>{p.mesa}</td><td><Badge>{p.relevance}</Badge></td><td><Badge>{p.status}</Badge></td><td><button className="row-action" onClick={()=>{setSelectedOrg(p);setModal('edit')}}><Eye size={16}/></button></td></tr>)}</tbody></table>{filteredProspects.length===0&&<div className="no-results">No se encontraron organizaciones con esos filtros.</div>}</div></div><div className="helper-line"><CircleAlert size={15}/> Se valida posible duplicado por nombre y país antes de guardar.</div></>;

  const Communications = () => <div className="panel"><SectionHead title="Preparar acercamiento" sub="Selecciona una organización para generar un borrador editable. No se envían mensajes automáticamente."/><div className="org-pick-list">{prospects.map(p=><div className="org-pick" key={p.id}><div className="org-symbol"><Building2 size={18}/></div><div className="grow"><b>{p.name}</b><small>{p.mesa} · {p.country}</small></div><button className="btn btn-outline" onClick={()=>openDraft(p)}>Crear borrador <ChevronRight size={15}/></button></div>)}</div></div>;

  const Tasks = () => <><div className="toolbar"><div className="toolbar-info"><CalendarDays size={18}/> Agenda de próximos contactos</div><button className="btn btn-primary" onClick={()=>setModal('task')}><Plus size={16}/> Programar contacto</button></div><div className="task-list">{tasks.map(t=>{const overdue=t.status==='Pendiente' && t.date<'2026-12-11';return <div className={`task-card panel ${overdue?'overdue':''}`} key={t.id}><div className="task-date"><CalendarDays size={18}/><b>{t.date}</b></div><div className="grow"><b>{t.org}</b><small>Responsable: {t.owner}</small>{t.result&&<p className="task-result">Resultado: {t.result}</p>}</div><div className="task-right">{overdue&&<span className="overdue-label"><CircleAlert size={14}/> Vencida</span>}<Badge>{t.status}</Badge>{t.status==='Pendiente'&&<button className="btn btn-outline" onClick={()=>completeTask(t.id)}>Cerrar tarea</button>}</div></div>})}</div></>;

  const StatsA = () => <><div className="filter-strip"><label>Profesional<select><option>Todos los profesionales</option><option>Profesional de ejemplo</option></select></label><label>Coordinación<select><option>Todas las coordinaciones</option><option>Coordinación de ejemplo</option></select></label><label>Período<select><option>Últimos 30 días</option><option>Este mes</option><option>Este año</option></select></label><button className="btn btn-primary" onClick={()=>notify('Filtros de demostración aplicados.')}>Aplicar filtros</button></div><div className="stats-grid"><Stat label="Total de atenciones" value="128" detail="Período seleccionado" icon={HeartHandshake}/><Stat label="Profesionales" value="6" detail="Con registros" icon={Users} tone="teal"/><Stat label="Coordinaciones" value="3" detail="Con registros" icon={BriefcaseBusiness} tone="violet"/></div><div className="panel chart-panel"><SectionHead title="Atenciones por período" sub="Representación ilustrativa; requiere datos conectados."/><div className="bar-chart">{[42,64,51,78,58,88,70,96,62,76,54,83].map((v,i)=><div className="bar-col" key={i}><div className="bar" style={{height:v+'%'}}/><small>{['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][i]}</small></div>)}</div><div className="chart-legend"><span/> Atenciones registradas</div></div></>;

  const StatsB = () => {const counts=['Identificada','Contactada','Con respuesta','Pendiente de respuesta','Vinculada'].map(s=>({s,n:prospects.filter(p=>p.status===s).length}));return <><div className="filter-strip"><label>Mesa Sectorial<select><option>Todas las mesas</option>{[...new Set(prospects.map(p=>p.mesa))].map(x=><option key={x}>{x}</option>)}</select></label><label>Período<select><option>Todos los períodos</option><option>Este mes</option><option>Este año</option></select></label><button className="btn btn-primary" onClick={()=>notify('Filtros de demostración aplicados.')}>Aplicar filtros</button></div><div className="stats-grid">{counts.map((x,i)=><Stat key={x.s} label={x.s} value={x.n} detail="Organizaciones de muestra" icon={i===4?Check:Building2} tone={['blue','teal','violet','amber','green'][i]}/>)}</div><div className="panel"><SectionHead title="Resumen de vinculación" sub="Los totales deben coincidir con el listado filtrado."/><div className="progress-list">{counts.map(x=><div className="progress-row" key={x.s}><span>{x.s}</span><div className="progress-track"><i style={{width:(prospects.length?x.n/prospects.length*100:0)+'%'}}/></div><b>{x.n}</b></div>)}</div><button className="btn btn-outline" onClick={exportCsv}><ArrowDownToLine size={16}/> Descargar listado filtrado CSV</button></div></>};

  const Security = () => <div className="panel"><SectionHead title="Roles del sistema" sub="Perfiles definidos en la documentación funcional de PSICOSEAT."/><div className="role-list">{roles.map((r,i)=><div className="role-row" key={r}><div className="role-avatar">{i===0?<ShieldCheck/>:i===1?<HeartHandshake/>:i===2?<ChartNoAxesCombined/>:<Users/>}</div><div className="grow"><b>{r}</b><small>{['Seguridad transversal y gestión del Módulo B','Atenciones Psicosociales · Módulo A','Indicadores de los módulos A y B','Categorización de organizaciones · Módulo B'][i]}</small></div><Badge>Rol definido</Badge></div>)}</div><div className="helper-line"><LockKeyhole size={15}/> La autorización real debe validarse en el servidor, no solo ocultando opciones de la interfaz.</div></div>;
  const Audit = () => <div className="panel"><SectionHead title="Bitácora de auditoría" sub="Eventos críticos, accesos y cambios con registro inmutable."/><div className="empty-state compact"><div className="empty-icon"><ClipboardList size={26}/></div><h3>Auditoría lista para conectar</h3><p>La bitácora debe registrar fecha y hora, usuario, rol, acción, entidad y resultado. Los registros no deben poder editarse ni eliminarse.</p></div></div>;

  const renderPage = () => {
    switch(page) {
      case 'attention': return <Attention/>; case 'learners': return <Learners/>; case 'statsA': return <StatsA/>; case 'prospects': return <Prospects/>; case 'communications': return <Communications/>; case 'tasks': return <Tasks/>; case 'statsB': return <StatsB/>; case 'security': return <Security/>; case 'audit': return <Audit/>; default: return <Home/>;
    }
  };

  if (!sessionUser) return <div className="auth-shell">
    <section className="auth-brand-panel"><div className="auth-brand"><div className="brand-mark"><HeartHandshake size={25}/></div><div><strong>PSICOSEAT</strong><small>GESTIÓN INSTITUCIONAL</small></div></div><div className="auth-brand-copy"><span className="auth-kicker">PLATAFORMA INTEGRAL</span><h1>Organiza, conecta y haz seguimiento.</h1><p>Un espacio para gestionar las atenciones psicosociales y los procesos de las Mesas Sectoriales.</p><div className="auth-feature"><HeartHandshake size={18}/><span>Atenciones Psicosociales · Módulo A</span></div><div className="auth-feature"><Building2 size={18}/><span>Mesas Sectoriales · Módulo B</span></div></div><small className="auth-copy">© 2026 PSICOSEAT · Plataforma de gestión institucional</small></section>
    <section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><div className="brand-mark"><HeartHandshake size={22}/></div><b>PSICOSEAT</b></div>
      {authMode === 'login' ? <><span className="eyebrow muted">ACCESO A LA PLATAFORMA</span><h2>Bienvenido de nuevo</h2><p className="auth-subtitle">Ingresa con tu número de Documento y contraseña para continuar.</p><form className="auth-form" onSubmit={submitLogin}><label>Número de Documento<input inputMode="numeric" autoComplete="username" placeholder="Escribe tu número de Documento" value={loginForm.documento} onChange={e=>setLoginForm({...loginForm,documento:e.target.value})} required/></label><label>Contraseña<input type="password" autoComplete="current-password" placeholder="Ingresa tu contraseña" value={loginForm.password} onChange={e=>setLoginForm({...loginForm,password:e.target.value})} required/></label>{authNotice&&<div className="auth-notice">{authNotice}</div>}{authError&&<div className="auth-error">{authError}</div>}<button className="btn btn-primary auth-submit" disabled={authBusy}>{authBusy?'Validando...':'Iniciar sesión'}</button></form><p className="auth-switch">¿No tienes una cuenta? <button onClick={()=>{setAuthMode('register');setAuthError('');setAuthNotice('')}}>Crear cuenta</button></p></> : <><span className="eyebrow muted">REGISTRO DE USUARIO</span><h2>Crear una cuenta</h2><p className="auth-subtitle">Completa tus datos para registrarte en PSICOSEAT.</p><form className="auth-form" onSubmit={submitRegistration}><div className="auth-two"><label>Nombres<input autoComplete="given-name" value={registerForm.nombres} onChange={e=>setRegisterForm({...registerForm,nombres:e.target.value})} required/></label><label>Apellidos<input autoComplete="family-name" value={registerForm.apellidos} onChange={e=>setRegisterForm({...registerForm,apellidos:e.target.value})} required/></label></div><div className="auth-two"><label>Tipo de documento<select value={registerForm.tipoDocumento} onChange={e=>setRegisterForm({...registerForm,tipoDocumento:e.target.value})}><option value="CC">Cédula de ciudadanía</option><option value="CE">Cédula de extranjería</option><option value="Pasaporte">Pasaporte</option></select></label><label>Número de documento<input inputMode="numeric" autoComplete="username" placeholder="Número de identificación" value={registerForm.documento} onChange={e=>setRegisterForm({...registerForm,documento:e.target.value})} required/></label></div><label>Correo electrónico<input type="email" autoComplete="email" placeholder="usuario@correo.com" value={registerForm.correo} onChange={e=>setRegisterForm({...registerForm,correo:e.target.value})} required/></label><label>Rol del usuario<select value={registerForm.role} onChange={e=>setRegisterForm({...registerForm,role:e.target.value})} required>{roles.map(r=><option key={r} value={r}>{r}</option>)}</select></label><div className="auth-two"><label>Contraseña<input type="password" autoComplete="new-password" minLength="8" value={registerForm.password} onChange={e=>setRegisterForm({...registerForm,password:e.target.value})} required/></label><label>Confirmar contraseña<input type="password" autoComplete="new-password" minLength="8" value={registerForm.confirmPassword} onChange={e=>setRegisterForm({...registerForm,confirmPassword:e.target.value})} required/></label></div><p className="auth-role-note"><LockKeyhole size={14}/> El rol seleccionado quedará asociado a este documento. En producción, la asignación de roles debe validarse desde el backend para impedir que una persona se otorgue permisos que no le corresponden.</p>{authError&&<div className="auth-error">{authError}</div>}<button className="btn btn-primary auth-submit" disabled={authBusy}>{authBusy?'Creando cuenta...':'Crear cuenta'}</button></form><p className="auth-switch">¿Ya tienes una cuenta? <button onClick={()=>{setAuthMode('login');setAuthError('');setAuthNotice('')}}>Iniciar sesión</button></p></>}
      <p className="auth-demo-note">Prototipo: las cuentas se guardan únicamente en este navegador. Para uso real se requiere conectar el backend y PostgreSQL.</p></div></section>
  </div>;

  return <div className="app-shell"><Sidebar/><main className="main-area"><Header/><div className="content"><div className="page-heading"><div><div className="eyebrow muted">PLATAFORMA DE GESTIÓN</div><h1>{pageTitles[page]?.[0]}</h1><p>{pageTitles[page]?.[1]}</p></div><div className="role-switch"><span>Mi rol</span><strong>{role}</strong></div></div>{renderPage()}<footer>© 2026 PSICOSEAT <span>·</span> Plataforma de gestión institucional <span>·</span> Prototipo visual</footer></div></main>{toast&&<div className="toast"><Check size={17}/>{toast}</div>}
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="modal"><div className="modal-head"><div><span className="eyebrow muted">PSICOSEAT</span><h2>{modal==='org'?'Registrar organización':modal==='task'?'Programar próximo contacto':modal==='draft'?'Borrador de comunicación':'Detalle y categorización'}</h2></div><button className="icon-btn" onClick={()=>setModal('')}><X size={19}/></button></div>
      {modal==='org'&&<form onSubmit={addProspect} className="modal-form"><label>Nombre de organización *<input value={newOrg.name} onChange={e=>setNewOrg({...newOrg,name:e.target.value})} required placeholder="Nombre completo"/></label><div className="form-grid two"><label>Tipo de entidad<select value={newOrg.type} onChange={e=>setNewOrg({...newOrg,type:e.target.value})}><option>Empresa</option><option>Fundación</option><option>Institución</option><option>Asociación</option><option>Entidad pública</option></select></label><label>País<select value={newOrg.country} onChange={e=>setNewOrg({...newOrg,country:e.target.value})}><option>Colombia</option><option>México</option><option>Perú</option><option>Otro</option></select></label></div><label>Medio de contacto *<select value={newOrg.channel} onChange={e=>setNewOrg({...newOrg,channel:e.target.value})}><option>Correo</option><option>Teléfono</option><option>Celular</option><option>Sitio web</option><option>Otro</option></select></label><label>Dato de contacto *<input value={newOrg.contact} onChange={e=>setNewOrg({...newOrg,contact:e.target.value})} required placeholder="Correo, teléfono o sitio web"/></label><div className="modal-actions"><button type="button" className="btn btn-outline" onClick={()=>setModal('')}>Cancelar</button><button className="btn btn-primary">Guardar organización</button></div></form>}
      {modal==='edit'&&<div className="modal-form"><div className="detail-title"><div className="org-symbol"><Building2/></div><div><b>{selectedOrg.name}</b><small>{selectedOrg.country} · {selectedOrg.type}</small></div></div><label>Ámbito<select value={selectedOrg.scope} onChange={e=>updateProspect(selectedOrg.id,{scope:e.target.value})}><option>Nacional</option><option>Internacional</option></select></label><label>Mesa Sectorial<input value={selectedOrg.mesa} onChange={e=>updateProspect(selectedOrg.id,{mesa:e.target.value})} placeholder="Nombre de la mesa"/></label><label>Pertinencia<select value={selectedOrg.relevance} onChange={e=>updateProspect(selectedOrg.id,{relevance:e.target.value})}><option>Pendiente</option><option>Alta</option><option>Media</option><option>Baja</option></select></label><label>Estado de vinculación<select value={selectedOrg.status} onChange={e=>updateProspect(selectedOrg.id,{status:e.target.value})}>{['Identificada','Contactada','Con respuesta','Pendiente de respuesta','Vinculada'].map(s=><option key={s}>{s}</option>)}</select></label><div className="modal-actions"><button className="btn btn-primary" onClick={()=>{setModal('');notify('Clasificación actualizada en la demostración.')}}>Guardar cambios</button></div></div>}
      {modal==='task'&&<form className="modal-form" onSubmit={addTask}><label>Organización<select value={newTask.org} onChange={e=>setNewTask({...newTask,org:e.target.value})}>{prospects.map(p=><option key={p.id}>{p.name}</option>)}</select></label><label>Fecha programada<input type="date" value={newTask.date} onChange={e=>setNewTask({...newTask,date:e.target.value})} required/></label><label>Responsable<input value={newTask.owner} onChange={e=>setNewTask({...newTask,owner:e.target.value})} required/></label><div className="modal-actions"><button type="button" className="btn btn-outline" onClick={()=>setModal('')}>Cancelar</button><button className="btn btn-primary">Programar</button></div></form>}
      {modal==='draft'&&<div className="modal-form"><div className="draft-warning"><CircleAlert size={16}/> Este es un borrador editable. PSICOSEAT no envía el mensaje automáticamente.</div><label>Organización<input disabled value={selectedOrg.name}/></label><label>Texto del borrador<textarea rows="10" value={draft} onChange={e=>setDraft(e.target.value)}/></label><div className="modal-actions"><button className="btn btn-outline" onClick={()=>{navigator.clipboard?.writeText(draft);notify('Borrador copiado.')}}>Copiar texto</button><button className="btn btn-primary" onClick={()=>{setModal('');notify('Borrador guardado en la demostración.')}}>Guardar borrador</button></div></div>}
    </div></div>}
  </div>;
}

export default App;
