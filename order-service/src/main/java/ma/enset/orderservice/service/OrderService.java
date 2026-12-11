package ma.enset.orderservice.service;

import java.util.List;
import lombok.RequiredArgsConstructor;
import ma.enset.orderservice.entities.Order;
import ma.enset.orderservice.model.OrderResponse;
import ma.enset.orderservice.model.OrderResponse.ItemResponse;
import ma.enset.orderservice.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {
    private final OrderRepository orders;

    public List<OrderResponse> findAll() {
        return orders.findAll().stream().map(this::toResponse).toList();
    }

    public OrderResponse findById(String id) {
        return toResponse(orders.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable")));
    }

    private OrderResponse toResponse(Order order) {
        var items = order.getProductItems().stream().map(item -> new ItemResponse(
                item.getId(), item.getProductId(), item.getPrice(), item.getQuantity())).toList();
        return new OrderResponse(order.getId(), order.getDate(), order.getState(), items);
    }
}
