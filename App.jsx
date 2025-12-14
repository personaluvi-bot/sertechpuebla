import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, LogOut, Eye, EyeOff, Edit2, Save, X, FileText, Users, Package, AlertTriangle } from 'lucide-react';

// Componente memoizado para productos en catálogo
const ProductoCard = React.memo(({ producto, onAgregar }) => {
  const fm = useMemo(() => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format, []);
  const precioConIVA = useMemo(() => producto.precio * 1.16, [producto.precio]);

  return (
    <div className="bg-white rounded-xl shadow-lg border-t-4 border-purple-500 overflow-hidden">
      <div className="w-full h-48 bg-gradient-to-br from-purple-200 to-blue-200 flex items-center justify-center">
        <span className="text-5xl">📦</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold mb-2 line-clamp-2">{producto.nombre}</h3>
        <div className="flex justify-between mb-2">
          <span className="text-2xl font-bold text-purple-600">{fm(producto.precio)}</span>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Stock: {producto.stock}</span>
        </div>
        <div className="text-xs bg-blue-50 p-2 rounded mb-3">
          IVA: <span className="font-bold text-blue-700">{fm(precioConIVA)}</span>
        </div>
        <button
          onClick={() => onAgregar(producto)}
          disabled={producto.stock <= 0 || !producto.activo}
          className="w-full bg-purple-600 text-white py-2 rounded font-bold disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-purple-700 transition"
        >
          {producto.stock <= 0 ? 'Sin stock' : 'Agregar'}
        </button>
      </div>
    </div>
  );
});

export default function SERTECH() {
  const [vista, setVista] = useState('inicio');
  const [vistaAdmin, setVistaAdmin] = useState('dashboard');
  const [autenticado, setAutenticado] = useState(false);
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [carrito, setCarrito] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todos');
  const [metodoPago, setMetodoPago] = useState('');
  const [mostrarFormularioPago, setMostrarFormularioPago] = useState(false);
  const [articuloEditar, setArticuloEditar] = useState(null);
  const [datosPago, setDatosPago] = useState({ nombre: '' });
  const [modalCliente, setModalCliente] = useState(false);
  const [modalOrden, setModalOrden] = useState(false);
  const [clienteEditar, setClienteEditar] = useState(null);
  const [ordenEditar, setOrdenEditar] = useState(null);

  const [productos, setProductos] = useState([
    { id: 1, nombre: 'Cable UTP Cat6 305m', precio: 2500, stock: 50, categoria: 'cableado', costo: 1800, minimo: 10, activo: true },
    { id: 2, nombre: 'Cable Fibra Óptica', precio: 4500, stock: 30, categoria: 'cableado', costo: 3200, minimo: 5, activo: true },
    { id: 3, nombre: 'Rack 24U', precio: 8500, stock: 8, categoria: 'cableado', costo: 6000, minimo: 2, activo: true },
    { id: 4, nombre: 'Cámara IP 4MP', precio: 2800, stock: 0, categoria: 'videovigilancia', costo: 2000, minimo: 5, activo: false },
  ]);

  const [clientes, setClientes] = useState([
    { id: 1, nombre: 'Grupo XYZ', contacto: 'Juan Pérez', email: 'juan@xyz.com', telefono: '222-123-4567' }
  ]);

  const [ordenes, setOrdenes] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [ventas, setVentas] = useState([]);

  // Formateador de moneda memoizado
  const fm = useMemo(() => (v) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(v || 0), []);

  // Cálculos memoizados del carrito
  const { totalCarrito, contadorCarrito } = useMemo(() => {
    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
    const count = carrito.reduce((sum, i) => sum + i.cantidad, 0);
    return { totalCarrito: total, contadorCarrito: count };
  }, [carrito]);

  // Productos disponibles y filtrados memoizados
  const { prodDisp, prodFilt, stockBajo, sinStock } = useMemo(() => {
    const disponibles = productos.filter(p => p.stock > 0 && p.activo);
    const filtrados = categoriaSeleccionada === 'todos' 
      ? disponibles 
      : disponibles.filter(p => p.categoria === categoriaSeleccionada);
    const bajo = productos.filter(p => p.stock <= p.minimo && p.stock > 0);
    const sin = productos.filter(p => p.stock === 0);
    return { prodDisp: disponibles, prodFilt: filtrados, stockBajo: bajo, sinStock: sin };
  }, [productos, categoriaSeleccionada]);

  const totalVentas = useMemo(() => 
    ventas.reduce((s, v) => s + v.total, 0), [ventas]
  );

  const login = useCallback(() => {
    if (password === 'sertech2024') {
      setAutenticado(true);
      setPassword('');
    } else {
      alert('Contraseña incorrecta');
    }
  }, [password]);

  const agregarCarrito = useCallback((p) => {
    if (p.stock <= 0 || !p.activo) return;
    setCarrito(prev => {
      const existe = prev.find(i => i.id === p.id);
      if (existe) {
        return prev.map(i => i.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i);
      }
      return [...prev, { ...p, cantidad: 1 }];
    });
  }, []);

  const actualizarCantidad = useCallback((id, cambio) => {
    setCarrito(prev => prev
      .map(i => i.id === id 
        ? { ...i, cantidad: Math.max(0, i.cantidad + cambio) } 
        : i
      )
      .filter(i => i.cantidad > 0)
    );
  }, []);

  const procesarPago = useCallback(() => {
    if (!carrito.length || !metodoPago || !datosPago.nombre.trim()) {
      alert('Completa todos los datos');
      return;
    }

    const nuevaVenta = {
      id: `V-${String(ventas.length + 1).padStart(4, '0')}`,
      fecha: new Date().toLocaleDateString('es-MX'),
      cliente: datosPago.nombre,
      total: totalCarrito * 1.16
    };

    setVentas(prev => [...prev, nuevaVenta]);

    // Actualizar stock
    carrito.forEach(item => {
      setProductos(prev => prev.map(p => 
        p.id === item.id 
          ? { ...p, stock: p.stock - item.cantidad, activo: p.stock - item.cantidad > 0 }
          : p
      ));
    });

    setCarrito([]);
    setMostrarFormularioPago(false);
    setMetodoPago('');
    setDatosPago({ nombre: '' });
    alert(`¡Venta ${nuevaVenta.id} procesada!`);
    setVista('tienda');
  }, [carrito, metodoPago, datosPago, totalCarrito, ventas]);

  // ... (resto de funciones: guardarCliente, guardarOrden, etc. también con useCallback si se usan mucho)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header y navegación igual */}

      <div className="container mx-auto px-4 py-8">
        {vista === 'tienda' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">📦 Catálogo</h2>
            <div className="flex gap-2 flex-wrap">
              {['todos', 'cableado', 'videovigilancia'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoriaSeleccionada(cat)}
                  className={`px-4 py-2 rounded capitalize transition ${
                    categoriaSeleccionada === cat 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-white hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {prodFilt.map(p => (
                <ProductoCard key={p.id} producto={p} onAgregar={agregarCarrito} />
              ))}
            </div>
          </div>
        )}

        {/* Resto de vistas (carrito, admin, etc.) igual, pero usando las variables memoizadas */}
      </div>
    </div>
  );
}
