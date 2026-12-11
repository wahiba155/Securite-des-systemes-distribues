package ma.enset.inventoryservice;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import ma.enset.inventoryservice.entities.Product;
import ma.enset.inventoryservice.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InventoryServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner initializeProducts(ProductRepository products) {
        return args -> {
            var names = List.of("Computer", "Printer", "Smart Phone");
            double[] prices = {2300, 1200, 4200};
            int[] quantities = {5, 10, 34};
            for (int i = 0; i < names.size(); i++) {
                String id = UUID.nameUUIDFromBytes(("product:" + names.get(i))
                        .getBytes(StandardCharsets.UTF_8)).toString();
                products.save(new Product(id, names.get(i), prices[i], quantities[i]));
            }
        };
    }
}
