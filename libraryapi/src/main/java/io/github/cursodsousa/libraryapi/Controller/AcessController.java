package io.github.cursodsousa.libraryapi.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AcessController {
    @GetMapping("/public")
    public String publicPage() {
        return "Public route ok";
    }
    @GetMapping("/private")
    public String privatePage() {
        return "Private route ok";
    }
}
