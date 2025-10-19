//Agregamos los datos de los productos de perro al carrito de compras

const productos = [
  {
    id:7,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },
   
  {
    id:8,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },

   {
    id:9,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },
  
  {
    id:10,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },

  {
    id:11,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },

  {
    id:12,
    nombre: "Comida",
    img:"../Imagenes/perro/PetFamily15kg.png",
    precio: 100000

  },
]

async function cargarProductos() {
    const res = await fetch('http://localhost:3000/api/productos');
    const productos = await res.json();
    const productosPerros = productos.filter(p => p.categoria === 'perro');
    crearTarjetasProductos(productosPerros);
}


