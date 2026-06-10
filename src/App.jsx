

import { useReducer, useRef, useCallback, useState } from 'react';

// 1. EL REDUCER: La lógica centralizada del inventario (Fuera del componente para mayor limpieza)
const inventarioReducer = (estado, accion) => {
  switch (accion.type) {
    case 'AGREGAR_BOTELLA':
      return [...estado, accion.payload];
    case 'ELIMINAR_BOTELLA':
      return estado.filter((botella) => botella.id !== accion.payload);
    case 'VACIAR_CAVA':
      return [];
    default:
      return estado;
  }
};

function App() {
  // --- useReducer ---
  // Reemplaza a useState para manejar estados complejos y predecibles.
  const [inventario, dispatch] = useReducer(inventarioReducer, [
    { id: 1, nombre: 'Cabernet Sauvignon - Casa Madero', cantidad: 12 },
    { id: 2, nombre: 'Chardonnay - Monte Xanic', cantidad: 8 }
  ]);

  // --- useRef ---
  // Mantiene una referencia directa al input de texto en el DOM sin causar re-renders.
  const inputNombreRef = useRef(null);

  // Estados simples para los inputs
  const [nombre, setNombre] = useState('');
  const [cantidad, setCantidad] = useState('');

  // Manejador para agregar (Usa dispatch y useRef)
  const agregarBotella = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !cantidad) return;

    const nuevaBotella = {
      id: Date.now(),
      nombre,
      cantidad: Number(cantidad)
    };

    // Disparamos la acción hacia el reducer
    dispatch({ type: 'AGREGAR_BOTELLA', payload: nuevaBotella });
    
    // Limpiamos los inputs
    setNombre('');
    setCantidad('');
    
    // Aquí brilla useRef: Devolvemos el foco (cursor) al input de texto automáticamente
    // para que el sommelier pueda seguir registrando sin usar el mouse.
    inputNombreRef.current.focus();
  };

  // --- useCallback ---
  // Memoriza esta función para que React no la vuelva a crear en cada render.
  // Es vital cuando pasamos funciones a componentes hijos o listas grandes.
  const eliminarBotella = useCallback((id) => {
    dispatch({ type: 'ELIMINAR_BOTELLA', payload: id });
  }, []); // Dependencias vacías: la función nunca necesita recrearse

  return (
    <div style={styles.contenedor}>
      <header style={styles.header}>
        <h1 style={styles.titulo}>🍷 Gestor de Cava Premium</h1>
        <p style={styles.subtitulo}>Control de Inventario mediante useReducer</p>
      </header>

      <form onSubmit={agregarBotella} style={styles.formulario}>
        <input
          // Enlazamos este input con nuestra referencia
          ref={inputNombreRef} 
          type="text"
          placeholder="Etiqueta y Uva (Ej. Merlot - L.A. Cetto)"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={styles.inputTexto}
        />
        <input
          type="number"
          placeholder="Cant."
          min="1"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          style={styles.inputNumero}
        />
        <button type="submit" style={styles.btnAgregar}>Ingresar</button>
      </form>

      <div style={styles.panelAcciones}>
        <span style={styles.totalBadge}>Total de Etiquetas: {inventario.length}</span>
        <button 
          onClick={() => dispatch({ type: 'VACIAR_CAVA' })} 
          style={styles.btnVaciar}
          disabled={inventario.length === 0}
        >
          Vaciar Inventario
        </button>
      </div>

      <ul style={styles.lista}>
        {inventario.length === 0 ? (
          <p style={styles.vacio}>La cava está vacía. Es hora de contactar a los proveedores.</p>
        ) : (
          inventario.map((botella) => (
            <li key={botella.id} style={styles.item}>
              <div>
                <strong style={styles.etiqueta}>{botella.nombre}</strong>
                <span style={styles.cantidadBadge}>{botella.cantidad} en stock</span>
              </div>
              <button 
                onClick={() => eliminarBotella(botella.id)} 
                style={styles.btnEliminar}
              >
                Retirar
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

// Estilos modernos e interfaz limpia
const styles = {
  contenedor: { maxWidth: '700px', margin: '40px auto', padding: '20px', fontFamily: 'system-ui, sans-serif', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  header: { textAlign: 'center', marginBottom: '30px', borderBottom: '2px solid #f0f0f0', paddingBottom: '20px' },
  titulo: { color: '#4a154b', margin: '0 0 8px 0', fontSize: '2.2rem' },
  subtitulo: { color: '#6b7280', margin: 0 },
  formulario: { display: 'flex', gap: '10px', marginBottom: '20px' },
  inputTexto: { flex: 3, padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' },
  inputNumero: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' },
  btnAgregar: { padding: '12px 24px', backgroundColor: '#4a154b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  panelAcciones: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '10px 0' },
  totalBadge: { backgroundColor: '#f3f4f6', padding: '6px 12px', borderRadius: '20px', color: '#374151', fontWeight: '600' },
  btnVaciar: { padding: '8px 16px', backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #f87171', borderRadius: '6px', cursor: 'pointer' },
  lista: { listStyle: 'none', padding: 0, margin: 0 },
  item: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', marginBottom: '10px' },
  etiqueta: { fontSize: '1.1rem', color: '#111827', display: 'block', marginBottom: '4px' },
  cantidadBadge: { backgroundColor: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' },
  btnEliminar: { padding: '8px 16px', backgroundColor: '#fff', color: '#dc2626', border: '1px solid #dc2626', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' },
  vacio: { textAlign: 'center', color: '#9ca3af', fontStyle: 'italic', padding: '40px 0' }
};

export default App;