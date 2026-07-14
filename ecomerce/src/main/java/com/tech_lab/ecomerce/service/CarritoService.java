package com.tech_lab.ecomerce.service;

import com.tech_lab.ecomerce.exception.CarritoNoEncontradoException;
import com.tech_lab.ecomerce.exception.StockInsuficienteException;
import com.tech_lab.ecomerce.model.Carrito;
import com.tech_lab.ecomerce.model.CarritoProducto;
import com.tech_lab.ecomerce.model.Producto;
import com.tech_lab.ecomerce.repository.CarritoProductoRepository;
import com.tech_lab.ecomerce.repository.CarritoRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CarritoService {

    private final CarritoRepository carritoRepository;
    private final ProductoService productoService;
    private final CarritoProductoRepository carritoProductoRepository;

    public CarritoService(CarritoRepository carritoRepository,
            CarritoProductoRepository carritoProductoRepository, @Lazy ProductoService productoService) {
        this.carritoRepository = carritoRepository;
        this.productoService = productoService;
        // el error!!!
        this.carritoProductoRepository = carritoProductoRepository;
    }

    public Carrito crear() {
        return carritoRepository.save(new Carrito());
    }

    public Carrito obtenerPorId(Integer id) {
        return carritoRepository.findById(id)
                .orElseThrow(() -> new CarritoNoEncontradoException(
                        "No se encontró un carrito con id " + id));
    }

    public List<Carrito> listarTodos() {
        return carritoRepository.findAll();
    }

    public Carrito agregarProducto(Integer carritoId, Integer productoId) {
        Carrito carrito = obtenerPorId(carritoId);
        Producto producto = productoService.obtenerPorId(productoId);

        if (producto.getStock() <= 0) {
            throw new StockInsuficienteException(
                    "El producto \"" + producto.getNombre() + "\" no tiene stock disponible.");
        }

        Optional<CarritoProducto> existente = carritoProductoRepository.findByCarritoAndProducto(carrito, producto);

        if (existente.isPresent()) {
            // El producto ya esta en el carrito incrementamos
            CarritoProducto cp = existente.get();
            cp.setCantidad(cp.getCantidad() + 1);
            carritoProductoRepository.save(cp);

        } else {
            CarritoProducto nuevo = new CarritoProducto(null, carrito, producto, 1);
            carritoProductoRepository.save(nuevo);
        }

        producto.setStock(producto.getStock() - 1);
        productoService.guardar(producto);

        return carritoRepository.save(carrito);
    }

    public Carrito vaciar(Integer id) {
        Carrito carrito = obtenerPorId(id);
        carrito.getProductos().clear();
        return carritoRepository.save(carrito);
    }

    public void eliminar(Integer id) {
        if (!carritoRepository.existsById(id)) {
            throw new CarritoNoEncontradoException("No se encontró un carrito con id " + id);
        }
        carritoRepository.deleteById(id);
    }


}