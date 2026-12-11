package ma.enset.orderservice.web;

import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class InventoryExceptionHandler {
    @ExceptionHandler(FeignException.class)
    ResponseEntity<ProblemDetail> inventoryFailure(FeignException exception) {
        HttpStatus status = switch (exception.status()) {
            case 401 -> HttpStatus.UNAUTHORIZED;
            case 403 -> HttpStatus.FORBIDDEN;
            case 404 -> HttpStatus.BAD_GATEWAY;
            default -> HttpStatus.SERVICE_UNAVAILABLE;
        };
        String detail = switch (exception.status()) {
            case 401, 403 -> "Accès à Inventory refusé";
            case 404 -> "Un produit de la commande n'existe plus dans Inventory";
            default -> "Inventory est indisponible. Réessayez plus tard.";
        };
        return ResponseEntity.status(status).body(ProblemDetail.forStatusAndDetail(status, detail));
    }
}
