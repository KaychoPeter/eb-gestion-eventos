/* ===== EB Eventos — capa de datos (IndexedDB) ===== */
const DB_NOMBRE = 'eb-gestion';
const DB_VERSION = 2;

let _db = null;

function dbAbrir() {
  return new Promise((resolver, rechazar) => {
    if (_db) return resolver(_db);
    const pet = indexedDB.open(DB_NOMBRE, DB_VERSION);
    pet.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('eventos')) {
        db.createObjectStore('eventos', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('ventas')) {
        const s = db.createObjectStore('ventas', { keyPath: 'id' });
        s.createIndex('porEvento', 'eventoId');
      }
      if (!db.objectStoreNames.contains('gastos')) {
        const s = db.createObjectStore('gastos', { keyPath: 'id' });
        s.createIndex('porEvento', 'eventoId');
      }
      if (!db.objectStoreNames.contains('inventario')) {
        const s = db.createObjectStore('inventario', { keyPath: 'id' });
        s.createIndex('porEvento', 'eventoId');
      }
      if (!db.objectStoreNames.contains('catalogo')) {
        db.createObjectStore('catalogo', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('config')) {
        db.createObjectStore('config', { keyPath: 'clave' });
      }
      if (!db.objectStoreNames.contains('recordatorios')) {
        const s = db.createObjectStore('recordatorios', { keyPath: 'id' });
        s.createIndex('porEvento', 'eventoId');
      }
    };
    pet.onsuccess = () => { _db = pet.result; resolver(_db); };
    pet.onerror = () => rechazar(pet.error);
  });
}

function _tx(almacen, modo, fn) {
  return dbAbrir().then(db => new Promise((resolver, rechazar) => {
    const tx = db.transaction(almacen, modo);
    const st = tx.objectStore(almacen);
    const res = fn(st);
    tx.oncomplete = () => resolver(res && res._resultado !== undefined ? res._resultado : res);
    tx.onerror = () => rechazar(tx.error);
  }));
}

function dbGuardar(almacen, objeto) {
  return _tx(almacen, 'readwrite', st => { st.put(objeto); return objeto; });
}

function dbGuardarVarios(almacen, objetos) {
  return _tx(almacen, 'readwrite', st => { objetos.forEach(o => st.put(o)); return objetos.length; });
}

function dbBorrar(almacen, id) {
  return _tx(almacen, 'readwrite', st => { st.delete(id); });
}

function dbObtener(almacen, id) {
  return dbAbrir().then(db => new Promise((resolver, rechazar) => {
    const pet = db.transaction(almacen).objectStore(almacen).get(id);
    pet.onsuccess = () => resolver(pet.result || null);
    pet.onerror = () => rechazar(pet.error);
  }));
}

function dbTodos(almacen, indice, valor) {
  return dbAbrir().then(db => new Promise((resolver, rechazar) => {
    const st = db.transaction(almacen).objectStore(almacen);
    const fuente = indice ? st.index(indice) : st;
    const pet = valor !== undefined ? fuente.getAll(valor) : fuente.getAll();
    pet.onsuccess = () => resolver(pet.result || []);
    pet.onerror = () => rechazar(pet.error);
  }));
}

function dbVaciar(almacen) {
  return _tx(almacen, 'readwrite', st => { st.clear(); });
}

/* Config: pares clave/valor (evento activo, handle de carpeta, etc.) */
function cfgGuardar(clave, valor) { return dbGuardar('config', { clave, valor }); }
function cfgLeer(clave) { return dbObtener('config', clave).then(r => r ? r.valor : null); }
