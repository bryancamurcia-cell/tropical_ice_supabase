// Tropical Ice – vistas estáticas (Live Server + Bootstrap 5). Datos guardados en localStorage.
// Autenticación con Supabase: ver app/models y app/controllers. `usuarioActual` lo define guardController.js
const DB = {
  get(t){ try{ return JSON.parse(localStorage.getItem('ti_'+t)) || [] }catch{ return [] } },
  set(t,d){ localStorage.setItem('ti_'+t, JSON.stringify(d)) }
};

// Datos de ejemplo la primera vez
if(!localStorage.getItem('ti_seed')){
  DB.set('rol',[{idrol:1,nombrerol:'Administrador'},{idrol:2,nombrerol:'Vendedor'}]);
  DB.set('usuario',[{idusuario:1,nombreusuario:'Laura Gómez',usuario:'laura',password:'1234',direccion:'Cra 7 #45-10',idrol:1},
                    {idusuario:2,nombreusuario:'Andrés Ruiz',usuario:'andres',password:'1234',direccion:'Cl 80 #20-15',idrol:2}]);
  DB.set('productos',[{id:1,nombre:'Paleta de mango',precio:3500,stock:40},{id:2,nombre:'Helado de coco',precio:6000,stock:25},{id:3,nombre:'Granizado de maracuyá',precio:5000,stock:18}]);
  DB.set('venta',[{idventa:1,idusuario:2,fecha_venta:'2026-12-01'}]);
  localStorage.setItem('ti_seed','1');
}

const nombreRol = id => (DB.get('rol').find(r=>r.idrol==id)||{}).nombrerol || '—';
const nombreUsuario = id => (DB.get('usuario').find(u=>u.idusuario==id)||{}).nombreusuario || '—';
const peso = n => '$' + Number(n).toLocaleString('es-CO');

// Configuración de cada módulo (mismos campos que los modelos PHP)
const MODULOS = {
  productos:{titulo:'Productos',tabla:'productos',pk:'id',singular:'producto',campos:[
    {n:'nombre',l:'Nombre',t:'text'},
    {n:'precio',l:'Precio',t:'number',min:0,step:'50',fmt:peso},
    {n:'stock',l:'Stock',t:'number',min:0,step:'1'}]},
  roles:{titulo:'Roles',tabla:'rol',pk:'idrol',singular:'rol',campos:[
    {n:'nombrerol',l:'Nombre del rol',t:'text'}]},
  usuarios:{titulo:'Usuarios',tabla:'usuario',pk:'idusuario',singular:'usuario',campos:[
    {n:'nombreusuario',l:'Nombre',t:'text'},
    {n:'usuario',l:'Usuario',t:'text'},
    {n:'password',l:'Contraseña',t:'password',fmt:()=>'••••'},
    {n:'direccion',l:'Dirección',t:'text'},
    {n:'idrol',l:'Rol',t:'select',opts:()=>DB.get('rol').map(r=>[r.idrol,r.nombrerol]),fmt:nombreRol}]},
  ventas:{titulo:'Ventas',tabla:'venta',pk:'idventa',singular:'venta',campos:[
    {n:'fecha_venta',l:'Fecha de venta',t:'date'},
    {n:'idusuario',l:'Vendedor',t:'select',opts:()=>DB.get('usuario').map(u=>[u.idusuario,u.nombreusuario]),fmt:nombreUsuario}]}
};

const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function layout(activo){
  const links=[['index.html','Inicio','inicio','house'],['productos.html','Productos','productos','box-seam'],['ventas.html','Ventas','ventas','receipt'],['usuarios.html','Usuarios','usuarios','people'],['roles.html','Roles','roles','shield-lock']];
  document.querySelector('header').innerHTML = `
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
    <div class="container">
      <a class="navbar-brand fw-bold" href="index.html">🍧 Tropical <span class="text-warning">Ice</span></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">${
        links.map(([h,t,k,i])=>`<li class="nav-item"><a class="nav-link ${k===activo?'active':''}" href="${h}"><i class="bi bi-${i} me-1"></i>${t}</a></li>`).join('')}
      </ul>
      <div class="dropdown ms-lg-3 mt-2 mt-lg-0">
        <button class="btn btn-outline-light btn-sm dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-person-circle me-1"></i>${esc(usuarioActual.nombre)}</button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><span class="dropdown-item-text small text-body-secondary">${esc(usuarioActual.email)}</span></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item text-danger" id="btn-logout"><i class="bi bi-box-arrow-right me-1"></i>Cerrar sesión</button></li>
        </ul>
      </div></div>
    </div>
  </nav>`;
}

function toast(msg,color='success'){
  let zona=document.querySelector('#toasts');
  if(!zona){ zona=document.createElement('div'); zona.id='toasts'; zona.className='toast-container position-fixed bottom-0 end-0 p-3'; document.body.appendChild(zona); }
  const el=document.createElement('div');
  el.className=`toast align-items-center text-bg-${color} border-0`;
  el.innerHTML=`<div class="d-flex"><div class="toast-body">${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
  zona.appendChild(el);
  new bootstrap.Toast(el,{delay:2000}).show();
  el.addEventListener('hidden.bs.toast',()=>el.remove());
}

function crud(key){
  const M=MODULOS[key]; layout(key);
  const main=document.querySelector('main');
  main.innerHTML=`
  <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
    <div><h1 class="h2 mb-0">${M.titulo}</h1><small class="text-body-secondary" id="count"></small></div>
    <div class="d-flex gap-2">
      <div class="input-group"><span class="input-group-text"><i class="bi bi-search"></i></span><input class="form-control" id="q" placeholder="Buscar…"></div>
      <button class="btn btn-primary text-nowrap" id="nuevo"><i class="bi bi-plus-lg"></i> Nuevo ${M.singular}</button>
    </div>
  </div>
  <div class="card shadow-sm"><div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light"><tr><th>ID</th>${M.campos.map(c=>`<th>${c.l}</th>`).join('')}<th class="text-end">Acciones</th></tr></thead>
      <tbody></tbody>
    </table>
  </div></div>

  <div class="modal fade" id="mForm" tabindex="-1"><div class="modal-dialog"><form class="modal-content needs-validation" id="f" novalidate>
    <div class="modal-header"><h5 class="modal-title"></h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body" id="campos"></div>
    <div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button><button class="btn btn-primary" type="submit">Guardar</button></div>
  </form></div></div>

  <div class="modal fade" id="mDel" tabindex="-1"><div class="modal-dialog modal-sm modal-dialog-centered"><div class="modal-content">
    <div class="modal-body text-center p-4"><i class="bi bi-exclamation-triangle text-danger fs-1"></i><p class="mt-2 mb-0">¿Eliminar este ${M.singular}?</p></div>
    <div class="modal-footer justify-content-center"><button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button><button class="btn btn-danger" id="okDel">Eliminar</button></div>
  </div></div></div>`;

  const form=main.querySelector('#f'), q=main.querySelector('#q');
  const mForm=new bootstrap.Modal('#mForm'), mDel=new bootstrap.Modal('#mDel');
  let editId=null, delId=null;

  function render(){
    const term=q.value.toLowerCase(), todos=DB.get(M.tabla);
    const rows=todos.filter(r=>!term||M.campos.some(c=>String(c.fmt?c.fmt(r[c.n]):r[c.n]).toLowerCase().includes(term)));
    main.querySelector('#count').textContent=`${todos.length} registro(s)`;
    main.querySelector('tbody').innerHTML = rows.length ? rows.map(r=>`<tr><td><span class="badge text-bg-secondary">${r[M.pk]}</span></td>${
      M.campos.map(c=>`<td>${esc(c.fmt?c.fmt(r[c.n]):r[c.n])}</td>`).join('')}
      <td class="text-end text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-ed="${r[M.pk]}"><i class="bi bi-pencil"></i> Editar</button>
        <button class="btn btn-sm btn-outline-danger" data-del="${r[M.pk]}"><i class="bi bi-trash"></i> Eliminar</button>
      </td></tr>`).join('')
      : `<tr><td colspan="${M.campos.length+2}" class="text-center text-body-secondary py-5">No hay registros</td></tr>`;
  }

  function abrir(reg){
    editId = reg ? reg[M.pk] : null;
    form.classList.remove('was-validated');
    form.querySelector('.modal-title').textContent = (reg?'Editar ':'Nuevo ') + M.singular;
    form.querySelector('#campos').innerHTML = M.campos.map(c=>{
      const v=reg?reg[c.n]:'';
      const inp = c.t==='select'
        ? `<select class="form-select" id="c_${c.n}" name="${c.n}" required><option value="">Selecciona…</option>${c.opts().map(([k,t])=>`<option value="${k}" ${k==v?'selected':''}>${esc(t)}</option>`).join('')}</select>`
        : `<input class="form-control" id="c_${c.n}" name="${c.n}" type="${c.t}" value="${esc(v)}" required ${c.min!=null?`min="${c.min}"`:''} ${c.step?`step="${c.step}"`:''}>`;
      return `<div class="mb-3"><label class="form-label" for="c_${c.n}">${c.l}</label>${inp}<div class="invalid-feedback">Campo obligatorio o inválido</div></div>`;
    }).join('');
    mForm.show();
  }

  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.checkValidity()){ form.classList.add('was-validated'); return; }
    const datos=DB.get(M.tabla), fd=new FormData(form), reg={};
    M.campos.forEach(c=>{ const v=fd.get(c.n); reg[c.n]=(c.t==='number'||c.t==='select')?Number(v):v.trim(); });
    if(editId!=null){ Object.assign(datos.find(r=>r[M.pk]==editId),reg); toast('Registro actualizado'); }
    else { reg[M.pk]=datos.reduce((m,r)=>Math.max(m,r[M.pk]),0)+1; datos.push(reg); toast('Registro guardado'); }
    DB.set(M.tabla,datos); mForm.hide(); render();
  });
  main.querySelector('#nuevo').onclick=()=>abrir(null);
  main.querySelector('#okDel').onclick=()=>{ DB.set(M.tabla,DB.get(M.tabla).filter(r=>r[M.pk]!=delId)); mDel.hide(); render(); toast('Registro eliminado','danger'); };
  q.oninput=render;
  main.querySelector('tbody').onclick=e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.ed) abrir(DB.get(M.tabla).find(r=>r[M.pk]==b.dataset.ed));
    if(b.dataset.del){ delId=b.dataset.del; mDel.show(); }
  };
  render();
}

function inicio(){
  layout('inicio');
  const tarjetas=[['productos.html','Productos','productos','warning','box-seam'],['ventas.html','Ventas','venta','danger','receipt'],['usuarios.html','Usuarios','usuario','success','people'],['roles.html','Roles','rol','primary','shield-lock']];
  document.querySelector('main').innerHTML=`
  <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
    <div><h1 class="h2 mb-0">Hola, ${esc(usuarioActual.nombre)} 👋</h1><small class="text-body-secondary">Panel de Tropical Ice · sesión activa con Supabase</small></div>
    <button class="btn btn-outline-secondary" id="reset"><i class="bi bi-arrow-counterclockwise"></i> Restaurar datos de ejemplo</button>
  </div>
  <div class="row g-3">${tarjetas.map(([h,t,tb,c,i])=>`
    <div class="col-6 col-lg-3"><a href="${h}" class="card text-decoration-none border-0 border-top border-4 border-${c} shadow-sm h-100">
      <div class="card-body"><i class="bi bi-${i} fs-3 text-${c}"></i><div class="display-6 fw-bold">${DB.get(tb).length}</div><div class="text-body-secondary">${t}</div></div>
    </a></div>`).join('')}
  </div>`;
  document.querySelector('#reset').onclick=()=>{ if(confirm('¿Borrar todo y volver a los datos de ejemplo?')){ localStorage.removeItem('ti_seed'); location.reload(); } };
}
