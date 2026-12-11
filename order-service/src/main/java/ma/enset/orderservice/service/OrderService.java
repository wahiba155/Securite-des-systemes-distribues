package ma.enset.orderservice.service;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import ma.enset.orderservice.entities.Order;
import ma.enset.orderservice.model.OrderResponse;
import ma.enset.orderservice.model.OrderResponse.ItemResponse;
import ma.enset.orderservice.model.Product;
import ma.enset.orderservice.repository.OrderRepository;
import ma.enset.orderservice.restclients.InventoryRestClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {
    private final OrderRepository orders;
    private final InventoryRestClient inventory;

    public List<OrderResponse> findAll() {
        Map<String, Product> products = new HashMap<>();
        return orders.findAll().stream().map(order -> toResponse(order, products)).toList();
    }

    public OrderResponse findById(String id) {
        return toResponse(orders.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable")), new HashMap<>());
    }

    private OrderResponse toResponse(Order order, Map<String, Product> products) {
        var items = order.getProductItems().stream().map(item -> new ItemResponse(
                item.getId(), item.getProductId(), item.getPrice(), item.getQuantity(),
                products.computeIfAbsent(item.getProductId(), inventory::findProductById))).toList();
        return new OrderResponse(order.getId(), order.getDate(), order.getState(), items);
    }
}
